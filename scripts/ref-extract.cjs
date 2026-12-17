#!/usr/bin/env node
/**
 * Đo một trang mẫu (link hoặc file HTML) bằng trình duyệt thật, để làm theo mẫu dựa trên số đo thay vì đoán:
 * chữ, màu, hình khối, bố cục từng section, chuyển động, và những chỗ mẫu phạm chuẩn chất lượng (TASTE.md)
 * cần sửa khi dựng lại. Không tải ảnh, chữ hay mã của trang mẫu; chỉ ghi số đo và ảnh chụp để so.
 *
 * Dùng:
 *   node scripts/ref-extract.cjs <link | trang.html> [--out qa/ref] [--width 1440 --width 390] [--root <thư mục>]
 *
 * File cục bộ được phục vụ qua http từ thư mục chứa nó (lùi lên theo các đường dẫn ../ của trang). Trang dùng
 * đường dẫn tuyệt đối kiểu /assets/site.css thì chỉ gốc website bằng --root.
 *
 * Ghi vào thư mục --out (mặc định qa/ref):
 *   ref.json        mọi số đo theo từng cỡ màn
 *   ref.md          bảng dán vào DESIGN-NOTES.md (mọi dòng là "đo", lấy từ computed style)
 *   ref-<cỡ>.png    ảnh chụp cả trang, dùng với ref-palette.py --compare
 *
 * Đo gì:
 *   chữ         họ chữ theo tỉ lệ ký tự, thang cỡ chữ (cỡ, độ đậm, line-height, tracking, thẻ, ví dụ)
 *   màu         nền theo diện tích, chữ theo số ký tự, màu nút và liên kết, gradient
 *   hình khối   bo góc, bóng, độ dày viền theo tần suất
 *   bố cục      lề trang, bề rộng nội dung, từng section: vị trí, chiều cao, số cột, nền, tiêu đề
 *   chuyển động transition và animation (thời lượng, easing, thuộc tính), @keyframes, phần tử hiện dần khi
 *               cuộn, phần tử dính (sticky, fixed), :hover đổi gì, thư viện (GSAP, Lenis, Swiper...)
 *   chuẩn       chữ dưới 12 px, vùng chạm dưới 44 px ở màn điện thoại, href="#", tương phản thấp (ước lượng
 *               trên nền màu phẳng), tràn ngang, thiếu bản tĩnh cho giảm chuyển động
 *
 * Kết quả là số đo, không phải thiết kế: làm theo tới mức nào và sửa gì theo workflows/from-reference.md.
 * Thoát 0 khi đo xong, 2 khi không có Playwright hoặc không mở được trang.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { moduleRoots, findModule } = require('./doctor.cjs');

function parseArgs(argv) {
  const opts = { target: '', out: 'qa/ref', widths: [], root: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--width') opts.widths.push(Number(argv[++i]));
    else if (arg === '--out') opts.out = argv[++i] || '';
    else if (arg === '--root') opts.root = argv[++i] || '';
    else if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg.startsWith('--')) throw new Error(`không hiểu tuỳ chọn ${arg}`);
    else if (opts.target) throw new Error('chỉ nhận một trang mẫu mỗi lần chạy');
    else opts.target = arg;
  }
  if (!opts.widths.length) opts.widths = [1440, 390];
  if (opts.widths.some((w) => !Number.isFinite(w) || w < 200)) throw new Error('--width phải là số px');
  if (!opts.out) throw new Error('thiếu giá trị cho --out');
  return opts;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
function serve(root) {
  const server = http.createServer((req, res) => {
    const file = path.resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`);
    if ((file !== root && !file.startsWith(root + path.sep)) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

function loadPlaywright() {
  const entry = findModule('playwright', moduleRoots()) || findModule('playwright-core', moduleRoots());
  if (!entry) return null;
  try { const mod = require(entry); return mod && mod.chromium ? mod : null; } catch { return null; }
}

/** Chạy trong trang, trước khi cuộn: trạng thái ban đầu của từng phần tử để so sau khi cuộn. */
function markInitial() {
  let n = 0;
  for (const el of document.querySelectorAll('body *')) {
    if (n >= 6000) break;
    const st = getComputedStyle(el);
    el.__ref0 = { opacity: st.opacity, transform: st.transform, clip: st.clipPath };
    n += 1;
  }
}

/** Chạy trong trang, sau khi đã cuộn hết: gom mọi số đo. */
function measure() {
  const round = (x, step = 1) => Math.round(x / step) * step;
  const bump = (map, key, by = 1, extra) => {
    const item = map.get(key) || { n: 0, ...extra };
    item.n += by;
    map.set(key, item);
  };
  const top = (map, limit, total) => [...map.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, limit)
    .map(([value, item]) => ({ value, ...item, share: total ? Math.round((item.n / total) * 1000) / 10 : undefined }));
  const rgb = (text) => {
    let m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?/.exec(text || '');
    if (!m) {
      // color-mix() và màu P3 ra dạng color(srgb r g b / a), kênh 0–1.
      const c = /color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?/.exec(text || '');
      if (!c) return null;
      m = [c[0], c[1] * 255, c[2] * 255, c[3] * 255, c[4]];
    }
    const a = m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : Number(m[4]));
    return { r: +m[1], g: +m[2], b: +m[3], a };
  };
  const hex = (c) => `#${[c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const lum = (c) => {
    const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const name = (el) => {
    const cls = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : '';
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls}`;
  };
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  /** Nền thật phía sau một phần tử: màu phẳng gần nhất; gặp ảnh hoặc gradient thì trả null (không ước được). */
  const backdrop = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const st = getComputedStyle(node);
      if (st.backgroundImage && st.backgroundImage !== 'none') return null;
      const c = rgb(st.backgroundColor);
      if (c && c.a > 0.95) return c;
      if (c && c.a > 0.05) return null;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };

  const vw = innerWidth;
  const pageBg = [document.body, document.documentElement].map((x) => getComputedStyle(x).backgroundColor).map(rgb).find((c) => c && c.a > 0.5) || { r: 255, g: 255, b: 255, a: 1 };
  const families = new Map(); const scale = new Map(); const textColors = new Map(); const bgColors = new Map();
  const actions = new Map(); const gradients = new Map(); const radii = new Map(); const shadows = new Map(); const borders = new Map();
  const transitions = new Map(); const animations = new Map(); const reveals = new Map(); const pinned = [];
  const issues = { small: [], tap: [], contrast: [], hash: [] };
  let chars = 0; let area = vw * Math.min(document.documentElement.scrollHeight, 30000);
  bgColors.set(hex(pageBg), { n: area }); let minLeft = vw; let maxRight = 0; let count = 0;

  for (const el of document.querySelectorAll('body *')) {
    if (count >= 6000) break;
    count += 1;
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|META|LINK|BR)$/.test(el.tagName)) continue;
    const st = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const shown = box.width > 0 && box.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';

    // Chuyển động đo cả phần tử đang ẩn (menu, sheet), vì chúng vẫn thuộc ngôn ngữ chuyển động của mẫu.
    st.transitionDuration.split(',').forEach((raw, i) => {
      const ms = raw.trim().endsWith('ms') ? parseFloat(raw) : parseFloat(raw) * 1000;
      if (!(ms > 0)) return;
      const prop = (st.transitionProperty.split(',')[i] || st.transitionProperty.split(',')[0] || 'all').trim();
      const ease = (st.transitionTimingFunction.split(/,(?![^(]*\))/)[i] || st.transitionTimingFunction.split(/,(?![^(]*\))/)[0] || '').trim();
      bump(transitions, `${prop} ${round(ms, 10)}ms ${ease}`, 1, { sample: name(el) });
    });
    if (st.animationName && st.animationName !== 'none') {
      const ms = st.animationDuration.trim().endsWith('ms') ? parseFloat(st.animationDuration) : parseFloat(st.animationDuration) * 1000;
      bump(animations, `${st.animationName} ${round(ms, 10)}ms ${st.animationTimingFunction} ×${st.animationIterationCount}`, 1, { sample: name(el) });
    }
    const was = el.__ref0;
    if (was && shown && (was.opacity !== st.opacity || was.transform !== st.transform || was.clip !== st.clipPath)) {
      const kind = [was.opacity !== st.opacity ? 'opacity' : '', was.transform !== st.transform ? 'transform' : '', was.clip !== st.clipPath ? 'clip-path' : ''].filter(Boolean).join(' + ');
      bump(reveals, kind, 1, { sample: name(el), from: [was.opacity !== st.opacity ? `opacity ${was.opacity}` : '', was.transform !== st.transform ? was.transform : '', was.clip !== st.clipPath ? was.clip : ''].filter(Boolean).join('; ').slice(0, 120) });
    }
    if (!shown) continue;
    if ((st.position === 'sticky' || st.position === 'fixed') && box.width > vw * 0.3 && pinned.length < 6) pinned.push({ el: name(el), position: st.position, height: round(box.height) });

    const text = ownText(el);
    if (text) {
      chars += text.length;
      const family = st.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
      bump(families, family, text.length, { stack: st.fontFamily });
      const size = parseFloat(st.fontSize);
      const lh = st.lineHeight === 'normal' ? 'normal' : Math.round((parseFloat(st.lineHeight) / size) * 100) / 100;
      const track = st.letterSpacing === 'normal' ? 0 : Math.round((parseFloat(st.letterSpacing) / size) * 1000) / 1000;
      bump(scale, `${round(size, 0.5)}|${st.fontWeight}|${family}`, text.length,
        { size: round(size, 0.5), weight: st.fontWeight, family, lineHeight: lh, tracking: track, transform: st.textTransform, tag: el.tagName.toLowerCase(), sample: text.slice(0, 48) });
      const color = rgb(st.color);
      if (color) bump(textColors, hex(color), text.length);
      if (size < 12 && issues.small.length < 8) issues.small.push(`${name(el)} ${size}px "${text.slice(0, 30)}"`);
      const back = backdrop(el);
      if (color && back && Number(st.opacity) > 0.9) {
        const r = ratio(color, back);
        const large = size >= 24 || (size >= 18.66 && Number(st.fontWeight) >= 700);
        if (r < (large ? 3 : 4.5) && issues.contrast.length < 8) issues.contrast.push(`${name(el)} ${hex(color)} trên ${hex(back)} = ${r.toFixed(2)}:1 "${text.slice(0, 30)}"`);
      }
    }
    const bg = rgb(st.backgroundColor);
    if ((text || el.tagName === 'IMG' || (bg && bg.a > 0.05)) && box.width < vw * 0.98 && box.left >= 0 && box.right <= vw + 1 && st.position !== 'fixed') {
      minLeft = Math.min(minLeft, Math.max(0, box.left)); maxRight = Math.max(maxRight, Math.min(vw, box.right));
    }
    const size2 = box.width * Math.min(box.height, 4000);
    if (bg && bg.a > 0.5) { bump(bgColors, hex(bg), size2); area += size2; }
    if (/gradient\(/.test(st.backgroundImage) && box.width * box.height > 20000) bump(gradients, st.backgroundImage.slice(0, 160), 1, { sample: name(el) });
    const painted = (bg && bg.a > 0.05) || st.backgroundImage !== 'none' || parseFloat(st.borderTopWidth) > 0 || st.boxShadow !== 'none' || el.tagName === 'IMG';
    if (painted && box.width >= 24) {
      const radius = st.borderTopLeftRadius;
      bump(radii, parseFloat(radius) >= Math.min(box.width, box.height) / 2 - 1 && parseFloat(radius) > 0 ? 'viên tròn' : radius, 1, { sample: name(el) });
    }
    if (st.boxShadow !== 'none') bump(shadows, st.boxShadow.slice(0, 120), 1, { sample: name(el) });
    if (parseFloat(st.borderTopWidth) > 0 && st.borderTopStyle !== 'none') bump(borders, `${st.borderTopWidth} ${hex(rgb(st.borderTopColor) || { r: 0, g: 0, b: 0 })}`, 1);
    const action = el.matches('button, [role="button"], input[type="submit"], a[class*="btn"], a[class*="button"], a[class*="cta"]');
    if (action) {
      const fg = rgb(st.color);
      bump(actions, `${bg && bg.a > 0.05 ? hex(bg) : 'trong suốt'} / chữ ${fg ? hex(fg) : '?'} / bo ${st.borderTopLeftRadius} / cao ${round(box.height)}px`, 1, { sample: `${name(el)} "${(el.textContent || '').trim().slice(0, 24)}"` });
    }
    if (el.matches('a[href], button, [role="button"], input:not([type="hidden"]), select, textarea')) {
      if (vw <= 480 && (box.height < 44 || box.width < 44) && st.display !== 'inline' && issues.tap.length < 8) issues.tap.push(`${name(el)} ${round(box.width)}×${round(box.height)}px`);
      if (el.getAttribute('href') === '#' && issues.hash.length < 8) issues.hash.push(`${name(el)} "${(el.textContent || '').trim().slice(0, 30)}"`);
    }
  }

  // Bố cục: các khối lớn theo thứ tự đọc. Lấy con trực tiếp của <main>, không có thì của <body>; khối bọc ngoài
  // duy nhất thì đi sâu vào trong.
  let root = document.querySelector('main') || document.body;
  for (let depth = 0; depth < 4; depth += 1) {
    const big = [...root.children].filter((c) => c.getBoundingClientRect().height > 120);
    if (big.length === 1 && big[0].children.length > 1) root = big[0]; else break;
  }
  const columns = (el) => {
    // Số cột: số con đứng cạnh nhau nhiều nhất trong ba tầng đầu của khối.
    let best = 1;
    const walk = (node, depth) => {
      const kids = [...node.children].filter((c) => { const b = c.getBoundingClientRect(); return b.width > 40 && b.height > 20 && !/^inline$/.test(getComputedStyle(c).display); });
      // Cùng hàng = chồng nhau theo chiều dọc và lệch nhau theo chiều ngang (kể cả khi căn đáy, đỉnh lệch nhau).
      const boxes = kids.map((kid) => kid.getBoundingClientRect());
      for (const one of boxes) {
        const lefts = new Set(boxes.filter((other) => other.top < one.bottom - 8 && other.bottom > one.top + 8).map((other) => Math.round(other.left / 8)));
        best = Math.max(best, lefts.size);
      }
      if (depth < 2) kids.slice(0, 12).forEach((kid) => walk(kid, depth + 1));
    };
    walk(el, 0);
    return best;
  };
  const sections = [];
  const scrollTop = scrollY;
  for (const el of [...(document.querySelector('main') ? [document.querySelector('header')] : []), ...root.children, ...(document.querySelector('main') ? [document.querySelector('footer')] : [])]) {
    if (!el || sections.length >= 24) continue;
    const box = el.getBoundingClientRect();
    if (box.height < 40 || box.width < vw * 0.4) continue;
    const st = getComputedStyle(el);
    const heading = el.querySelector('h1, h2, h3');
    const bg = rgb(st.backgroundColor);
    sections.push({
      el: name(el), top: round(box.top + scrollTop), height: round(box.height), columns: columns(el),
      background: /gradient\(/.test(st.backgroundImage) ? 'gradient' : st.backgroundImage !== 'none' ? 'ảnh' : (bg && bg.a > 0.05 ? hex(bg) : ''),
      padding: `${st.paddingTop} ${st.paddingRight} ${st.paddingBottom} ${st.paddingLeft}`,
      heading: heading ? `${heading.tagName.toLowerCase()} ${Math.round(parseFloat(getComputedStyle(heading).fontSize))}px` : '',
      images: el.querySelectorAll('img, picture, video, svg[width], [style*="background-image"]').length,
    });
  }

  const inline = [...document.querySelectorAll('style')].map((x) => x.textContent).join('\n');

  const libs = [['GSAP', () => window.gsap], ['ScrollTrigger', () => window.ScrollTrigger], ['Lenis', () => window.Lenis || document.documentElement.classList.contains('lenis')],
    ['Locomotive Scroll', () => window.LocomotiveScroll || document.querySelector('[data-scroll-container]')], ['Swiper', () => window.Swiper || document.querySelector('.swiper')],
    ['AOS', () => window.AOS || document.querySelector('[data-aos]')], ['Framer Motion', () => document.querySelector('[data-framer-name], [data-projection-id]')],
    ['Lottie', () => window.lottie || document.querySelector('lottie-player, dotlottie-player')], ['Three.js', () => window.THREE], ['Barba', () => window.barba]]
    .filter(([, test]) => { try { return !!test(); } catch { return false; } }).map(([label]) => label);

  const overflow = document.documentElement.scrollWidth - vw;
  return {
    width: vw, page: { height: document.documentElement.scrollHeight, background: hex(pageBg), overflow: overflow > 1 ? overflow : 0, elements: count },
    type: { families: top(families, 5, chars), scale: top(scale, 12, chars).sort((a, b) => b.size - a.size) },
    color: { backgrounds: top(bgColors, 8, area), text: top(textColors, 6, chars), actions: top(actions, 5), gradients: top(gradients, 4) },
    shape: { radii: top(radii, 6), shadows: top(shadows, 4), borders: top(borders, 4) },
    layout: { gutterLeft: round(minLeft), gutterRight: round(vw - maxRight), content: round(maxRight - minLeft), sections: sections.sort((a, b) => a.top - b.top) },
    motion: { transitions: top(transitions, 10), animations: top(animations, 8), reveals: top(reveals, 5), pinned, libraries: libs,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior },
    issues, inline,
  };
}

/** @keyframes, :hover và bản giảm chuyển động, đọc từ chữ CSS đã tải (kể cả stylesheet khác nguồn). */
function readCss(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const keyframes = [];
  for (const m of text.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g)) {
    if (keyframes.length < 20 && !keyframes.some((k) => k.name === m[1])) keyframes.push({ name: m[1], steps: m[2].replace(/\s+/g, ' ').trim().slice(0, 200) });
  }
  const hover = new Map();
  for (const m of text.matchAll(/([^{}]*:hover[^{}]*)\{([^{}]*)\}/g)) {
    for (const decl of m[2].split(';')) {
      const prop = decl.split(':')[0].trim();
      if (!/^[a-z-]+$/.test(prop)) continue;
      const item = hover.get(prop) || { n: 0, sample: m[1].replace(/\s+/g, ' ').trim().slice(-60) };
      item.n += 1;
      hover.set(prop, item);
    }
  }
  return { keyframes, hover: [...hover.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([value, item]) => ({ value, ...item })),
    reducedMotionRule: /prefers-reduced-motion/.test(text) };
}

async function extractAt(browser, url, width, shot) {
  const tab = await browser.newPage({ viewport: { width, height: 900 } });
  const sheets = [];
  tab.on('response', (res) => {
    if (res.request().resourceType() === 'stylesheet') sheets.push(res.text().catch(() => ''));
  });
  try {
    // Ghi trạng thái ban đầu ngay khi có DOM, trước khi chuyển động vào trang kịp chạy.
    const response = await tab.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    // Trang lỗi hoặc trang chặn bot (403, 404, 5xx) không phải trang mẫu: không đo, không báo MEASURED.
    if (response && response.status() >= 400) throw new Error(`trang mẫu trả về HTTP ${response.status()}; không đo trang lỗi. Xin chủ repo ảnh chụp và làm theo cột "Chỉ có ảnh"`);
    await tab.evaluate(markInitial);
    await tab.waitForLoadState('load', { timeout: 45000 }).catch(() => {});
    await tab.waitForTimeout(600);
    const height = await tab.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(height, 30000); y += 600) { await tab.evaluate((top) => scrollTo(0, top), y); await tab.waitForTimeout(120); }
    await tab.waitForTimeout(500);
    await tab.evaluate(() => scrollTo(0, 0));
    await tab.waitForTimeout(300);
    const data = await tab.evaluate(measure);
    if (shot) await tab.screenshot({ path: shot, fullPage: true });
    Object.assign(data.motion, readCss([data.inline, ...(await Promise.all(sheets))].join('\n')));
    delete data.inline;
    return data;
  } finally {
    await tab.close();
  }
}

/** Chỗ mẫu phạm chuẩn chất lượng: dựng lại thì sửa, không chép theo. */
function fixes(views) {
  const out = [];
  const phone = views.find((v) => v.width <= 480);
  const any = (key) => views.flatMap((v) => v.issues[key].map((x) => `${x} (${v.width}px)`));
  if (any('small').length) out.push({ rule: 'TASTE 3: chữ ≥ 12 px', found: any('small').slice(0, 4), fix: 'nâng lên 12 px trở lên, giữ tỉ lệ với các cỡ còn lại' });
  if (any('contrast').length) out.push({ rule: 'TASTE 3: tương phản AA', found: any('contrast').slice(0, 4), fix: 'đậm màu chữ hoặc nền cùng sắc độ; ước lượng trên nền phẳng, đo lại trên bản dựng' });
  if (phone && phone.issues.tap.length) out.push({ rule: 'TASTE 4: vùng chạm ≥ 44 px', found: phone.issues.tap.slice(0, 4), fix: 'nới vùng chạm bằng padding hoặc min-height, giữ kích thước nhìn thấy' });
  if (any('hash').length) out.push({ rule: 'TASTE 2: không href="#"', found: any('hash').slice(0, 4), fix: 'dẫn tới section hoặc trang thật' });
  for (const v of views) if (v.page.overflow) out.push({ rule: 'TASTE 4: không tràn ngang', found: [`tràn ${v.page.overflow}px ở ${v.width}px`], fix: 'sắp lại bố cục ở cỡ màn đó' });
  const moving = views.some((v) => v.motion.reveals.length || v.motion.animations.length);
  if (moving && !views.some((v) => v.motion.reducedMotionRule)) out.push({ rule: 'TASTE 4: bản tĩnh khi giảm chuyển động', found: ['không thấy @media (prefers-reduced-motion) trong stylesheet đọc được'], fix: 'dựng chuyển động kèm bản tĩnh' });
  if (!phone) out.push({ rule: 'Bản điện thoại', found: ['chưa đo ở cỡ điện thoại'], fix: 'chạy lại với --width 390' });
  return out;
}

function markdown(report) {
  const lines = [`## Số đo trang mẫu`, '', `Nguồn: ${report.source}. Mọi dòng dưới đây là **đo** (computed style lúc ${report.measured_at.slice(0, 10)}); font trả phí`,
    'và ảnh của mẫu không được chép, xem workflows/from-reference.md.', ''];
  for (const v of report.views) {
    const pct = (x) => (x.share === undefined ? `${x.n} chỗ` : `${x.share}%`);
    lines.push(`### ${v.width} px (trang cao ${v.page.height} px)`, '', '| Đặc điểm | Số đo |', '|---|---|');
    lines.push(`| Họ chữ | ${v.type.families.map((f) => `${f.value} (${pct(f)})`).join('; ') || 'không có chữ'} |`);
    lines.push(`| Thang chữ | ${v.type.scale.slice(0, 8).map((s) => `${s.size}px/${s.weight} lh ${s.lineHeight}${s.tracking ? ` tr ${s.tracking}em` : ''}${s.transform !== 'none' ? ` ${s.transform}` : ''} (${s.tag})`).join('; ')} |`);
    lines.push(`| Màu nền | ${v.color.backgrounds.slice(0, 5).map((c) => `${c.value} (${pct(c)})`).join('; ') || v.page.background} |`);
    lines.push(`| Màu chữ | ${v.color.text.slice(0, 4).map((c) => `${c.value} (${pct(c)})`).join('; ')} |`);
    lines.push(`| Nút | ${v.color.actions.slice(0, 3).map((a) => a.value).join('; ') || 'không thấy'} |`);
    if (v.color.gradients.length) lines.push(`| Gradient | ${v.color.gradients.map((g) => `\`${g.value}\``).join('; ')} |`);
    lines.push(`| Bo góc | ${v.shape.radii.slice(0, 4).map((r) => `${r.value} (${r.n} chỗ)`).join('; ') || 'không'} |`);
    lines.push(`| Bóng, viền | ${[...v.shape.shadows.slice(0, 2).map((s) => `bóng \`${s.value}\``), ...v.shape.borders.slice(0, 2).map((b) => `viền ${b.value}`)].join('; ') || 'không'} |`);
    lines.push(`| Lề và bề rộng | lề trái ${v.layout.gutterLeft}px, phải ${v.layout.gutterRight}px; nội dung ${v.layout.content}px |`);
    lines.push(`| Chuyển động thao tác | ${v.motion.transitions.slice(0, 4).map((t) => `${t.value} (${t.n} chỗ)`).join('; ') || 'không'} |`);
    lines.push(`| Chuyển động khi cuộn | ${v.motion.reveals.map((r) => `${r.value}: ${r.n} phần tử, từ ${r.from}`).join('; ') || 'không thấy'} |`);
    lines.push(`| Animation | ${[...v.motion.animations.slice(0, 4).map((a) => a.value), ...(v.motion.keyframes.length ? [`@keyframes: ${v.motion.keyframes.map((k) => k.name).slice(0, 8).join(', ')}`] : []), ...(v.motion.libraries.length ? [`thư viện: ${v.motion.libraries.join(', ')}`] : [])].join('; ') || 'không'} |`);
    lines.push(`| Phần tử dính | ${v.motion.pinned.map((p) => `${p.el} ${p.position} ${p.height}px`).join('; ') || 'không'} |`);
    lines.push(`| Hover đổi | ${v.motion.hover.slice(0, 5).map((h) => h.value).join(', ') || 'không đọc được'} |`, '');
    lines.push('| Section | Từ (px) | Cao (px) | Cột | Nền | Tiêu đề | Ảnh |', '|---|---|---|---|---|---|---|');
    for (const s of v.layout.sections) lines.push(`| ${s.el} | ${s.top} | ${s.height} | ${s.columns} | ${s.background} | ${s.heading} | ${s.images} |`);
    lines.push('');
  }
  lines.push('### Chỗ mẫu phạm chuẩn chất lượng (dựng lại thì sửa)', '');
  if (!report.fixes.length) lines.push('Không thấy lỗi đo được. Vẫn phải soát bản dựng bằng design-check.');
  else { lines.push('| Chuẩn | Thấy ở mẫu | Cách sửa giữ cảm giác của mẫu |', '|---|---|---|'); for (const f of report.fixes) lines.push(`| ${f.rule} | ${f.found.join('<br>')} | ${f.fix} |`); }
  return `${lines.join('\n')}\n`;
}

async function extract(target, widths, outDir, siteRoot = '') {
  const playwright = loadPlaywright();
  if (!playwright) return { status: 'UNKNOWN', note: 'không có Playwright; chạy node scripts/doctor.cjs --install' };
  const isUrl = /^https?:\/\//i.test(target);
  if (!isUrl && !fs.existsSync(target)) throw new Error(`không có ${target}`);
  let url = target; let server = null;
  if (!isUrl) {
    // File cục bộ: phục vụ qua http từ thư mục đủ cao để các đường dẫn ../ của trang vẫn mở được.
    const file = path.resolve(target);
    const ups = Math.max(0, ...[...fs.readFileSync(file, 'utf8').matchAll(/(?:href|src)=["']((?:\.\.\/)+)/g)].map((m) => m[1].length / 3));
    let root = path.dirname(file);
    for (let i = 0; i < ups; i += 1) root = path.dirname(root);
    if (siteRoot) {
      root = path.resolve(siteRoot);
      if (path.relative(root, file).startsWith('..')) throw new Error(`--root ${siteRoot} không chứa ${target}`);
    }
    server = await serve(root);
    url = `http://127.0.0.1:${server.address().port}/${path.relative(root, file).split(path.sep).map(encodeURIComponent).join('/')}`;
  }
  if (outDir) fs.mkdirSync(outDir, { recursive: true });
  const browser = await playwright.chromium.launch({ headless: true });
  const views = [];
  try {
    for (const width of widths) views.push(await extractAt(browser, url, width, outDir ? path.join(outDir, `ref-${width}.png`) : ''));
  } finally {
    await browser.close();
    if (server) server.close();
  }
  const report = { status: 'MEASURED', source: target, measured_at: new Date().toISOString(), views };
  report.fixes = fixes(views);
  if (outDir) {
    fs.writeFileSync(path.join(outDir, 'ref.json'), `${JSON.stringify(report, null, 2)}\n`);
    fs.writeFileSync(path.join(outDir, 'ref.md'), markdown(report));
  }
  return report;
}

async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help || !opts.target) {
    process.stdout.write(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*?/, '').replace(/^ \* ?/gm, ''));
    return opts.help ? 0 : 2;
  }
  const report = await extract(opts.target, opts.widths, path.resolve(opts.out), opts.root);
  if (report.status === 'UNKNOWN') { console.error(`ref-extract: UNKNOWN (${report.note})`); return 2; }
  process.stdout.write(markdown(report));
  console.log(`Đã ghi ${path.join(opts.out, 'ref.md')}, ref.json và ${opts.widths.map((w) => `ref-${w}.png`).join(', ')}.`);
  return 0;
}

module.exports = { extract, fixes, markdown, parseArgs, readCss };

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => process.exit(code), (error) => { console.error(`ref-extract: ${error.message}`); process.exit(2); });
}
