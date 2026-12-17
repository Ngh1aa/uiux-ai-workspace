#!/usr/bin/env node
/**
 * Tìm ảnh chụp thật, miễn phí, có giấy phép dùng lại cho bản mẫu, để không giao khung xám khi khách chưa gửi ảnh;
 * xếp ảnh theo mức hợp với design system của dự án (màu nền và màu nhấn trong brand.css).
 *
 * Hai nguồn:
 *   unsplash     Ảnh đẹp, cỡ lớn. Dùng khi có biến môi trường UNSPLASH_ACCESS_KEY (khoá miễn phí ở
 *                unsplash.com/developers) và máy ra được api.unsplash.com, images.unsplash.com. Tìm bằng câu chữ
 *                tiếng Anh tự do: "pottery wheel hands". Theo quy định API của Unsplash: trang dùng ảnh qua link
 *                images.unsplash.com ghi trong CREDITS.md (cột "Dùng trong src"), KHÔNG chép file ảnh vào dự án;
 *                ghi tên tác giả kèm link hồ sơ. File <id>.jpg tải về chỉ là bản xem thử cỡ nhỏ để chọn, --keep sẽ
 *                xoá hết. Nơi xem bản mẫu không tải được ảnh từ host ngoài thì dùng openimages.
 *   openimages   Open Images (Google), ảnh Flickr CC BY 2.0 (được dùng khi ghi tên tác giả), ảnh nghiệp dư dài nhất
 *                1024 px. Không cần khoá; chạy được trên máy chỉ ra được storage.googleapis.com và *.amazonaws.com.
 *                Tìm bằng nhãn tiếng Anh có sẵn: "Pottery" "Potter's wheel".
 * Mặc định: unsplash khi có khoá, không thì openimages. Ép nguồn bằng --source.
 *
 * Dùng:
 *   node scripts/find-photos.cjs --labels pott                      (openimages) liệt kê nhãn có chữ "pott"
 *   node scripts/find-photos.cjs "<nhãn hoặc câu tìm>" ... --out <dự án>/img/chon --brand <dự án>/brand.css
 *                                [--n 48] [--more] [--source unsplash|openimages]
 *                                [--orientation portrait|landscape]   (chỉ nguồn unsplash)
 *                                [--theme light|dark]   (chấm ảnh theo bảng sáng hay bảng tối của brand.css)
 *   node scripts/find-photos.cjs --keep <id,id,...> --out <dự án>/img/chon
 *
 * Bước 1 tải tối đa --n ảnh vào --out, ghi:
 *   contact.html, contact.png   bảng ảnh có số thứ tự và id: MỞ ẢNH NÀY RA XEM rồi mới chọn
 *   CREDITS.md                  tác giả, giấy phép, link gốc của từng ảnh
 * Có --brand (và có Playwright): đo màu từng ảnh, xếp ảnh hợp design system lên trước và ghi điểm "hợp" 0–100 cùng
 *   lý do dưới mỗi ảnh: ảnh có sắc gần màu nhấn, cùng nhiệt độ màu với nền trang, ít mảng màu gắt lạc bảng màu.
 *   Điểm chỉ để lọc nhanh; bố cục, ánh sáng, chủ thể vẫn phải nhìn ảnh.
 * Bước 2 (--keep) xoá ảnh không chọn và rút CREDITS.md còn đúng các ảnh giữ lại. CREDITS.md giao kèm sản phẩm.
 *
 * --more tìm thêm trong tập test (125 nghìn ảnh; mặc định chỉ tập validation 41 nghìn ảnh, tải nhanh hơn).
 * Dữ liệu nhãn lưu tạm ở thư mục tạm của máy (khoảng 40 MB, 280 MB khi --more).
 *
 * Chọn một bộ ảnh cùng ánh sáng, cùng tông với design system; ảnh lạc tông thì bỏ, không đổi ảnh sang đen trắng để ép.
 * Không dùng ảnh có người nhận diện được cho ngữ cảnh nhạy cảm, không dùng làm bằng chứng (ảnh "khách hàng", "đội ngũ").
 * Thoát 0 khi xong, 1 khi không có ảnh khớp, 2 khi không tải được dữ liệu hoặc thiếu khoá cho nguồn đã ép.
 */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { execFileSync } = require('node:child_process');

const META = 'https://storage.googleapis.com/openimages';
const FILES = 'https://open-images-dataset.s3.amazonaws.com';
const CLASSES = 'v7/oidv7-class-descriptions.csv';
const SUBSETS = ['validation', 'test'];

function parseArgs(argv) {
  const opts = { labels: [], out: '', n: 48, more: false, keep: null, list: null, brand: '', source: '', orientation: '', theme: 'light', cache: path.join(os.tmpdir(), 'find-photos-cache') };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--out') opts.out = argv[++i];
    else if (a === '--n') opts.n = Number(argv[++i]);
    else if (a === '--more') opts.more = true;
    else if (a === '--keep') opts.keep = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--labels') opts.list = argv[++i] || '';
    else if (a === '--cache') opts.cache = argv[++i];
    else if (a === '--brand') opts.brand = argv[++i];
    else if (a === '--source') opts.source = argv[++i];
    else if (a === '--orientation') opts.orientation = argv[++i];
    else if (a === '--theme') opts.theme = argv[++i] === 'dark' ? 'dark' : 'light';
    else opts.labels.push(a);
  }
  return opts;
}

/** Tách một dòng CSV có ngoặc kép. */
function csvLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i += 1; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Nhãn khớp chính xác tên (không phân biệt hoa thường); không có thì khớp theo chuỗi con. */
function matchLabels(classes, wanted) {
  const found = new Map(); const missing = [];
  for (const w of wanted) {
    const k = fold(w);
    let hit = classes.filter((c) => fold(c.name) === k);
    if (!hit.length) hit = classes.filter((c) => fold(c.name).includes(k)).slice(0, 5);
    if (!hit.length) missing.push(w);
    for (const c of hit) found.set(c.id, c.name);
  }
  return { found, missing };
}

/** Xếp hạng: ảnh khớp nhiều nhãn yêu cầu trước, rồi ảnh gốc lớn hơn. Bỏ ảnh cần xoay. */
function rank(hits, info, n) {
  return [...hits.entries()]
    .filter(([id]) => info.has(id) && !info.get(id).rotation)
    .sort((a, b) => b[1].size - a[1].size || info.get(b[0]).bytes - info.get(a[0]).bytes || (a[0] < b[0] ? -1 : 1))
    .slice(0, n)
    .map(([id, labels]) => ({ id, labels: [...labels], ...info.get(id) }));
}

const escHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PINGS = '.unsplash-download.json'; // id → download_location, giữ tới khi --keep báo xong
const REFERRAL = 'utm_source=uiux-ai-workspace&utm_medium=referral';

function credits(rows) {
  // Tên tác giả, tên ảnh là chữ của người lạ: bỏ dấu | và vô hiệu cú pháp Markdown, HTML để không chèn được link.
  const esc = (s) => String(s || '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim().replace(/[\\`*_[\](){}<>#!~]/g, (c) => `\\${c}`);
  const lines = ['# Nguồn ảnh', '',
    'Giấy phép ghi ở từng dòng (CC BY 2.0: được dùng khi ghi tên tác giả; Unsplash License: dùng miễn phí, nên ghi tên tác giả).',
    'Ảnh kho đang giữ chỗ cho ảnh của khách. Giao file này kèm sản phẩm.',
    'Ảnh đã cắt hoặc chỉnh tông thì ghi "đã chỉnh" ở cột cuối.', '',
    'Cột "Dùng trong src": ảnh Unsplash phải dùng qua đúng link này (không chép file vào dự án); ảnh khác dùng file cục bộ.', '',
    '| File | Tác giả | Tên ảnh | Giấy phép | Trang gốc | Dùng trong src | Chỉnh sửa |', '|---|---|---|---|---|---|---|'];
  for (const r of rows) {
    const who = r.profile ? `[${esc(r.author)}](${r.profile}) trên [Unsplash](https://unsplash.com/?${REFERRAL})` : esc(r.author);
    lines.push(`| ${r.id}.jpg | ${who} | ${esc(r.title)} | ${esc(r.license)} | ${esc(r.landing)} | ${r.hotlink ? esc(r.hotlink) : 'file cục bộ'} | |`);
  }
  return `${lines.join('\n')}\n`;
}

function contactHtml(rows) {
  const cells = rows.map((r, i) => `<figure><img src="${escHtml(r.id)}.jpg" alt=""><figcaption><b>${i + 1}</b> ${escHtml(r.id)}<br>${escHtml(r.fit ? `hợp ${r.fit.score}: ${r.fit.why}` : (r.labels || []).join(', '))}${r.profile ? `<br>Ảnh: <a href="${escHtml(r.profile)}">${escHtml(r.author)}</a> trên <a href="https://unsplash.com/?${REFERRAL}">Unsplash</a>` : ''}</figcaption></figure>`).join('\n');
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Bảng ảnh</title>
<style>body{margin:16px;font:12px/1.4 system-ui,sans-serif;background:#fff;color:#111}
.g{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}figure{margin:0}
img{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:#f1f1f1}b{font-size:14px}</style>
<div class="g">
${cells}
</div></html>\n`;
}

function download(url, dest) {
  execFileSync('curl', ['-fsSL', '--retry', '3', '--max-time', '600', '-o', dest, url], { stdio: ['ignore', 'ignore', 'pipe'] });
}
function cached(cache, rel) {
  const dest = path.join(cache, rel.replace(/\//g, '_'));
  if (!fs.existsSync(dest) || fs.statSync(dest).size === 0) {
    fs.mkdirSync(cache, { recursive: true });
    process.stderr.write(`Tải ${rel}\n`);
    download(`${META}/${rel}`, `${dest}.part`);
    fs.renameSync(`${dest}.part`, dest);
  }
  return dest;
}
async function eachRow(file, fn) {
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  let head = null;
  for await (const line of rl) {
    if (!head) { head = csvLine(line); continue; }
    if (line) fn(csvLine(line), head);
  }
}
async function loadClasses(cache) {
  const list = [];
  await eachRow(cached(cache, CLASSES), (r) => list.push({ id: r[0], name: r[1] }));
  return list;
}

/* ---------- Hợp với design system ---------- */

function hexToRgb(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function rgbToHsl([r, g, b]) {
  const R = r / 255; const G = g / 255; const B = b / 255;
  const max = Math.max(R, G, B); const min = Math.min(R, G, B); const l = (max + min) / 2; const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  h = (h * 60 + 360) % 360;
  return [h, Math.min(1, s), l];
}
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
/** Ấm (+1, quanh cam 40°) hay lạnh (−1, quanh lam 220°), nhân với độ bão hoà. */
const warmth = (h, s) => Math.cos(((h - 40) * Math.PI) / 180) * Math.min(1, s * 2.5);

/** Đọc màu nền trang và màu nhấn từ brand.css (khối :root đầu tiên, theo các var() lồng nhau). */
function brandColors(css, theme = 'light') {
  const src = String(css).replace(/\/\*[\s\S]*?\*\//g, '');
  const vars = new Map();
  const read = (body) => { for (const m of String(body || '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars.set(m[1], m[2].trim()); };
  read((src.match(/:root\s*\{([^}]*)\}/) || [])[1]);
  // Bảng tối: khối :root[data-theme="dark"], không có thì khối :root trong @media (prefers-color-scheme: dark); ghi đè lên bảng sáng.
  if (theme === 'dark') read((src.match(/:root\[data-theme=["']?dark["']?\]\s*\{([^}]*)\}/) || src.match(/prefers-color-scheme:\s*dark\s*\)\s*\{\s*:root[^{]*\{([^}]*)\}/) || [])[1]);
  const resolve = (name, depth = 0) => {
    const v = vars.get(name);
    if (!v || depth > 6) return null;
    const ref = v.match(/^var\(\s*(--[\w-]+)/);
    return ref ? resolve(ref[1], depth + 1) : hexToRgb(v);
  };
  const pick = (...names) => { for (const n of names) { const c = resolve(n); if (c) return c; } return null; };
  const page = pick('--ds-surface-page', '--ed-page');
  const accent = pick('--ed-accent', '--ds-action-primary-bg', '--ds-text-brand', '--brand-600');
  return page && accent ? { page, accent } : null;
}

/** Số đo màu của một ảnh từ mảng RGBA (chạy được cả trong trang lẫn trong Node). */
function photoStats(data, accentHue) {
  let n = 0; let warm = 0; let sat = 0; let light = 0; let near = 0; let loud = 0; const loudHues = [];
  for (let i = 0; i < data.length; i += 4) {
    const R = data[i] / 255; const G = data[i + 1] / 255; const B = data[i + 2] / 255;
    const max = Math.max(R, G, B); const min = Math.min(R, G, B); const l = (max + min) / 2; const d = max - min;
    let h = 0; let s = 0;
    if (d) { s = Math.min(1, d / (1 - Math.abs(2 * l - 1) || 1)); h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4; h = (h * 60 + 360) % 360; }
    n += 1; sat += s; light += l;
    const colourful = s > 0.2 && l > 0.12 && l < 0.92;
    if (colourful) {
      warm += Math.cos(((h - 40) * Math.PI) / 180) * Math.min(1, s * 2.5);
      let gap = Math.abs(h - accentHue) % 360; if (gap > 180) gap = 360 - gap;
      if (gap <= 30) near += 1;
      if (s > 0.55 && l > 0.25 && l < 0.8) { loud += 1; loudHues.push(h); }
    }
  }
  return { warm: warm / n, sat: sat / n, light: light / n, accentShare: near / n, loudShare: loud / n, loudHues };
}

/** Điểm hợp 0–100 và lý do bằng chữ. brand: { page, accent } dạng [r, g, b]. */
function fitScore(stats, brand) {
  const [ah, as] = rgbToHsl(brand.accent); const [ph, ps] = rgbToHsl(brand.page);
  const pageWarm = warmth(ph, Math.max(ps, 0.15));
  const echo = as < 0.15 ? 1 - Math.min(1, stats.sat / 0.35) : Math.min(1, stats.accentShare / 0.12);
  const temp = 1 - Math.min(1, Math.abs(Math.max(-1, Math.min(1, stats.warm * 4)) - pageWarm) / 1.4);
  const clashing = stats.loudHues.filter((h) => hueGap(h, ah) > 60 && hueGap(h, ph) > 60).length / Math.max(1, stats.loudHues.length);
  const calm = 1 - Math.min(1, (stats.loudShare * clashing) / 0.18);
  const score = Math.round(100 * (0.35 * echo + 0.3 * temp + 0.35 * calm));
  const why = [];
  if (as >= 0.15) why.push(echo >= 0.5 ? 'có sắc màu nhấn' : 'ít sắc màu nhấn');
  why.push(temp >= 0.6 ? 'cùng nhiệt độ màu với nền' : (stats.warm * 4 > pageWarm ? 'ấm hơn nền' : 'lạnh hơn nền'));
  if (calm < 0.6) why.push('có mảng màu gắt lạc bảng màu');
  return { score, why: why.join(', ') };
}

/** Đo từng ảnh trong thư mục bằng trình duyệt (cần Playwright). Trả về Map id → số đo, hoặc null. */
async function measure(out, ids, accentHue) {
  try {
    const { findModule } = require('./doctor.cjs');
    const { chromium } = require(findModule('playwright') || 'playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const result = new Map();
    for (const id of ids) {
      const b64 = fs.readFileSync(path.join(out, `${id}.jpg`)).toString('base64');
      const stats = await page.evaluate(async ({ src, hue, fn }) => {
        const img = new Image(); img.src = src; await img.decode();
        const c = document.createElement('canvas'); c.width = 64; c.height = 64;
        const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, 64, 64);
        // eslint-disable-next-line no-new-func
        return new Function(`return (${fn})`)()(ctx.getImageData(0, 0, 64, 64).data, hue);
      }, { src: `data:image/jpeg;base64,${b64}`, hue: accentHue, fn: photoStats.toString() }).catch(() => null);
      if (stats) result.set(id, stats);
    }
    await browser.close();
    return result;
  } catch { return null; }
}

/* ---------- Nguồn Unsplash (API chính thức, cần UNSPLASH_ACCESS_KEY) ---------- */

/** Đổi một kết quả của api.unsplash.com/search/photos thành dòng ảnh của script. */
function fromUnsplash(p) {
  const profile = p.user && p.user.links && p.user.links.html;
  return { id: p.id, labels: [p.alt_description || p.description || ''].filter(Boolean), author: p.user && p.user.name, title: p.alt_description || p.description || '',
    license: 'Unsplash License (https://unsplash.com/license)', landing: p.links && p.links.html && `${p.links.html}?${REFERRAL}`,
    profile: profile ? `${profile}?${REFERRAL}` : '',
    hotlink: p.urls && `${p.urls.raw}&w=1600&q=80&fm=jpg&fit=max`, // link dùng trong trang
    url: p.urls && p.urls.small, // bản xem thử cỡ nhỏ, chỉ để chọn và đo màu
    ping: p.links && p.links.download_location };
}
/** Khoá đi qua stdin (curl -K -), không nằm trong tham số dòng lệnh; lỗi không in lại lệnh. */
function curlJson(url, key) {
  let out;
  try {
    out = execFileSync('curl', ['-fsSL', '--max-time', '60', '-K', '-', '-H', 'Accept-Version: v1', url],
      { input: `header = "Authorization: Client-ID ${String(key).replace(/["\\\n\r]/g, '')}"\n`, encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'], maxBuffer: 1 << 26 });
  } catch (e) { throw new Error(`curl thoát mã ${e.status == null ? '?' : e.status} (22: API từ chối, kiểm tra khoá và hạn mức; 6, 7: không ra được mạng)`); }
  return JSON.parse(out);
}
function searchUnsplash(opts, key) {
  const rows = []; const seen = new Set();
  for (const q of opts.labels) {
    for (let page = 1; rows.length < opts.n && page <= 4; page += 1) {
      const o = opts.orientation ? `&orientation=${encodeURIComponent(opts.orientation)}` : '';
      const data = curlJson(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=30&page=${page}&content_filter=high${o}`, key);
      for (const p of data.results || []) { if (!seen.has(p.id)) { seen.add(p.id); rows.push(fromUnsplash(p)); } }
      if (page >= (data.total_pages || 1)) break;
    }
  }
  return rows.slice(0, opts.n);
}

async function screenshot(out) {
  try {
    const { findModule } = require('./doctor.cjs');
    const { chromium } = require(findModule('playwright') || 'playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1500, height: 900 } });
    await page.goto(`file://${path.resolve(out, 'contact.html')}`);
    await page.screenshot({ path: path.join(out, 'contact.png'), fullPage: true });
    await browser.close();
    return true;
  } catch { return false; }
}

function keep(out, ids) {
  const file = path.join(out, 'CREDITS.md');
  const want = new Set(ids.map((s) => s.replace(/\.jpg$/, '')));
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const listed = new Map(); // id → dòng là ảnh Unsplash (dùng qua link, không giữ file)
  for (const l of lines) { const m = l.match(/^\| ([\w-]+)\.jpg \|/); if (m) listed.set(m[1], /images\.unsplash\.com/.test(l)); }
  const kept = lines.filter((l) => { const m = l.match(/^\| ([\w-]+)\.jpg \|/); return !m || want.has(m[1]); });
  for (const f of fs.readdirSync(out)) {
    const m = f.match(/^([\w-]+)\.jpg$/);
    // Chỉ xoá file script đã tải (có dòng trong CREDITS.md); ảnh khác của dự án trong thư mục này giữ nguyên.
    if ((m && listed.has(m[1]) && (!want.has(m[1]) || listed.get(m[1]))) || /^contact\.(html|png)$/.test(f)) fs.rmSync(path.join(out, f));
  }
  fs.writeFileSync(file, kept.join('\n'));
  const hotlinked = [...want].filter((id) => listed.get(id));
  return { kept: [...want].filter((id) => listed.has(id)), missing: [...want].filter((id) => !listed.has(id)), hotlinked };
}

async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.keep) {
    if (!opts.out) { console.error('Thiếu --out'); return 2; }
    const r = keep(opts.out, opts.keep);
    console.log(`Giữ ${r.kept.length} ảnh trong ${opts.out}; CREDITS.md đã rút gọn.${r.missing.length ? ` Không thấy: ${r.missing.join(', ')}` : ''}`);
    // Unsplash yêu cầu gọi đúng link download_location API đã trả về khi một ảnh được chọn dùng.
    let pingFailed = false;
    if (r.hotlinked.length) {
      const key = process.env.UNSPLASH_ACCESS_KEY || '';
      const pingFile = path.join(opts.out, PINGS);
      let pings = {};
      try { pings = JSON.parse(fs.readFileSync(pingFile, 'utf8')); } catch { /* không có file: báo ở dưới */ }
      const todo = r.hotlinked.filter((id) => /^https:\/\/api\.unsplash\.com\//.test(pings[id] || ''));
      let sent = 0;
      // Mỗi lần gọi được Unsplash tính là một lượt tải: ảnh đã báo xong bị xoá khỏi file để lần chạy lại không báo trùng.
      if (key) for (const id of todo) { try { curlJson(pings[id], key); sent += 1; delete pings[id]; } catch { /* báo ở dưới */ } }
      const left = r.hotlinked.filter((id) => pings[id]);
      if (!left.length) fs.rmSync(pingFile, { force: true });
      else fs.writeFileSync(pingFile, JSON.stringify(Object.fromEntries(left.map((id) => [id, pings[id]])), null, 2));
      // Chỉ tính ảnh còn nợ trong file; ảnh đã báo ở lần chạy trước không còn trong file nên không làm lệnh lỗi.
      if (left.length) pingFailed = true;
      if (pingFailed) console.error(`Chưa báo lượt chọn cho ${left.length} ảnh Unsplash (${key ? 'API không nhận hoặc thiếu ' + PINGS : 'thiếu UNSPLASH_ACCESS_KEY'}). Đặt khoá rồi chạy lại đúng lệnh --keep này trước khi dùng ảnh.`);
    }
    if (r.hotlinked.length) console.log(`${r.hotlinked.length} ảnh Unsplash: đã xoá bản xem thử; trong trang dùng link ở cột "Dùng trong src" của CREDITS.md và ghi tên tác giả.`);
    return r.missing.length || pingFailed ? 1 : 0;
  }
  const key = process.env.UNSPLASH_ACCESS_KEY || '';
  const source = opts.source || (key && opts.list === null && !opts.more ? 'unsplash' : 'openimages');
  if (opts.more && source === 'unsplash') console.error('--more chỉ áp dụng cho nguồn openimages; Unsplash bỏ qua tuỳ chọn này.');
  if (!['unsplash', 'openimages'].includes(source)) { console.error('--source nhận unsplash hoặc openimages'); return 2; }
  let brand = null;
  if (opts.brand) {
    try { brand = brandColors(fs.readFileSync(opts.brand, 'utf8'), opts.theme); } catch { /* báo ở dưới */ }
    if (!brand) { console.error(`Không đọc được màu nền và màu nhấn từ ${opts.brand}`); return 2; }
  }
  if (source === 'unsplash' && !key) {
    console.error('Nguồn unsplash cần biến môi trường UNSPLASH_ACCESS_KEY (khoá miễn phí: https://unsplash.com/developers). Không có khoá thì bỏ --source để dùng Open Images.');
    return 2;
  }

  let rows = []; let total = 0;
  if (source === 'unsplash') {
    if (!opts.labels.length || !opts.out) { console.error('Dùng: find-photos.cjs "<câu tìm>" --out <thư mục> [--brand brand.css]'); return 2; }
    try { rows = searchUnsplash(opts, key); total = rows.length; } catch (e) { console.error(`Không tìm được trên Unsplash: ${e.message}`); return 2; }
  } else {
    let classes;
    try { classes = await loadClasses(opts.cache); } catch (e) { console.error(`Không tải được danh sách nhãn: ${e.message}`); return 2; }
    if (opts.list !== null) {
      const k = fold(opts.list);
      const hit = classes.filter((c) => fold(c.name).includes(k)).map((c) => c.name).sort();
      console.log(hit.length ? hit.join('\n') : 'Không có nhãn khớp. Nhãn là tiếng Anh, ví dụ: Pottery, Coffee, Badminton, Yarn.');
      return hit.length ? 0 : 1;
    }
    if (!opts.labels.length || !opts.out) { console.error('Dùng: find-photos.cjs <nhãn...> --out <thư mục> [--brand brand.css] | --labels <chữ> | --keep <id,...> --out <thư mục>'); return 2; }
    if (opts.orientation) console.error('--orientation chỉ áp dụng cho nguồn unsplash; Open Images không lọc theo chiều ảnh.');
    const { found, missing } = matchLabels(classes, opts.labels);
    if (missing.length) console.error(`Không có nhãn: ${missing.join(', ')} (xem --labels <chữ>)`);
    if (!found.size) return 1;
    console.error(`Nhãn dùng: ${[...found.values()].join(', ')}`);
    const hits = new Map(); const info = new Map();
    try {
      for (const subset of opts.more ? SUBSETS : SUBSETS.slice(0, 1)) {
        await eachRow(cached(opts.cache, `v5/${subset}-annotations-human-imagelabels.csv`), (r) => {
          if (r[3] !== '1' || !found.has(r[2])) return;
          if (!hits.has(r[0])) hits.set(r[0], new Set());
          hits.get(r[0]).add(found.get(r[2]));
        });
        await eachRow(cached(opts.cache, `2018_04/${subset}/${subset}-images-with-rotation.csv`), (r) => {
          if (hits.has(r[0])) info.set(r[0], { subset, landing: r[3], license: r[4], author: r[6], title: r[7], bytes: Number(r[8]) || 0, rotation: Number(r[11]) || 0 });
        });
      }
    } catch (e) { console.error(`Không tải được dữ liệu nhãn: ${e.message}`); return 2; }
    total = hits.size;
    rows = rank(hits, info, opts.n).map((r) => ({ ...r, url: `${FILES}/${r.subset}/${r.id}.jpg` }));
  }

  if (!rows.length) { console.error('Không có ảnh khớp.'); return 1; }
  fs.mkdirSync(opts.out, { recursive: true });
  let ok = [];
  for (const r of rows) {
    try {
      download(r.url, path.join(opts.out, `${r.id}.jpg`)); ok.push(r);
    } catch { /* ảnh đã bị gỡ: bỏ qua */ }
  }
  if (!ok.length) { console.error('Có ảnh khớp nhưng không tải được ảnh nào.'); return 1; }
  let fitted = false;
  if (brand) {
    const stats = await measure(opts.out, ok.map((r) => r.id), rgbToHsl(brand.accent)[0]);
    if (stats) {
      ok = ok.map((r) => (stats.has(r.id) ? { ...r, fit: fitScore(stats.get(r.id), brand) } : r)).sort((a, b) => (b.fit ? b.fit.score : -1) - (a.fit ? a.fit.score : -1));
      fitted = true;
    } else console.error('Không có Playwright nên chưa xếp theo design system; ảnh giữ thứ tự tìm được.');
  }
  fs.writeFileSync(path.join(opts.out, 'CREDITS.md'), credits(ok));
  fs.writeFileSync(path.join(opts.out, 'contact.html'), contactHtml(ok));
  if (source === 'unsplash') fs.writeFileSync(path.join(opts.out, PINGS), JSON.stringify(Object.fromEntries(ok.filter((r) => r.ping).map((r) => [r.id, r.ping]))));
  const shot = await screenshot(opts.out);
  console.log(`${ok.length} ảnh từ ${source}${total > ok.length ? ` (trong ${total} ảnh khớp)` : ''} ở ${opts.out}${fitted ? ', xếp theo mức hợp với design system' : ''}. Mở ${shot ? 'contact.png' : 'contact.html'} để xem và chọn, rồi chạy:`);
  console.log(`  node scripts/find-photos.cjs --keep <id,id,...> --out ${opts.out}`);
  if (source === 'unsplash') console.log('Ảnh Unsplash: file tải về chỉ là bản xem thử; trang dùng link trong CREDITS.md, ghi tên tác giả kèm link hồ sơ.');
  return 0;
}

if (require.main === module) main(process.argv.slice(2)).then((c) => process.exit(c));
module.exports = { parseArgs, csvLine, matchLabels, rank, credits, contactHtml, keep, brandColors, photoStats, fitScore, fromUnsplash };
