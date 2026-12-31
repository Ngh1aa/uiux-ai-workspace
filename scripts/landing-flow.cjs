#!/usr/bin/env node
/**
 * Bấm thử luồng chung của landing và website bằng trình duyệt thật (Playwright), để lớp hành vi của
 * design-check có PASS hoặc FAIL thay vì luôn UNKNOWN. Không chấm đẹp xấu.
 *
 * Dùng:
 *   node scripts/landing-flow.cjs <trang.html> [...] [--width 390 --width 1440] [--json <file>]
 *
 * Kịch bản, chạy ở từng cỡ màn:
 *   nav        mỗi liên kết trong <header> dẫn tới đúng chỗ: #id có thật và cuộn tới, trang khác có thật
 *              Điện thoại ẩn menu thì phải có nút mở, và bấm nút đó thì menu hiện ra
 *   anchor     bấm liên kết #id thì tiêu đề của mục không bị thanh cố định trên đầu che
 *   popup      lớp phủ che trang lúc mở phải đóng được
 *   back       sau khi bấm menu, Back của trình duyệt về đúng vị trí trước (#id cùng trang, hoặc trang
 *              trước khi menu chỉ dẫn sang trang khác)
 *   form       mỗi <form data-flow-form>: nút gửi khoá khi trống; gửi giá trị sai thì hiện lỗi đúng trường,
 *              giữ chữ đã nhập; gửi giá trị đúng thì hiện [data-result]; nút trong kết quả đưa form về,
 *              hoặc liên kết trong kết quả dẫn tới trang có thật
 *              Thêm: Back về form thì nút gửi không khoá khi ô còn chữ; form có <select> thì chọn mục cuối và
 *              kết quả phải nêu đúng mục đó; gửi xong form không còn bấm gửi được lần nữa.
 *              Chỉ điền ô bắt buộc thì kết quả không được có dòng thiếu giá trị.
 *              Form không có data-flow-form: UNKNOWN (chưa bấm thử).
 *   links      liên kết trong <main> không là href="#" hay để trống
 *   buttons    mỗi nút ngoài form (tối đa 8) bấm vào có tác dụng: DOM đổi, cuộn, chuyển trang hoặc mở hộp thoại
 *   reduce     bật giảm chuyển động thì mọi tiêu đề và đoạn chữ hiện ngay, không bị che
 *   overflow   không tràn ngang
 *   errors     không có lỗi JavaScript
 *
 * Giá trị thử theo loại ô: email "abc" rồi "ten@email.com"; tel "12" rồi "0912345678"; ô khác "x".
 * Ô có data-flow-invalid hoặc data-flow-valid thì dùng giá trị đó.
 *
 * Kết luận: PASS (thoát 0), FAIL (thoát 1), UNKNOWN khi không có Playwright (thoát 2).
 */
'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { moduleRoots, findModule } = require('./doctor.cjs');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
const SAMPLES = { email: ['abc', 'ten@email.com'], tel: ['12', '0912345678'] };

function parseArgs(argv) {
  const opts = { pages: [], widths: [], json: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--width') opts.widths.push(Number(argv[++i]));
    else if (arg === '--json') opts.json = argv[++i] || '';
    else if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg.startsWith('--')) throw new Error(`không hiểu tuỳ chọn ${arg}`);
    else opts.pages.push(arg);
  }
  if (!opts.widths.length) opts.widths = [390, 1440];
  if (opts.widths.some((w) => !Number.isFinite(w) || w < 200)) throw new Error('--width phải là số px');
  return opts;
}

function loadPlaywright() {
  const entry = findModule('playwright', moduleRoots()) || findModule('playwright-core', moduleRoots());
  if (!entry) return null;
  try { const mod = require(entry); return mod && mod.chromium ? mod : null; } catch { return null; }
}

function serve(root) {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.resolve(root, `.${rel}`);
    if ((file !== root && !file.startsWith(root + path.sep)) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** Chạy trong trang: phần tử chữ nào đang bị che (mờ, bị cắt bởi clip-path hay bị đẩy ra ngoài khung overflow:hidden). */
function hiddenText() {
  const out = [];
  for (const el of document.querySelectorAll('main h1, main h2, main h3, main p, main li')) {
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    let opacity = 1;
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      const st = getComputedStyle(node);
      opacity *= Number(st.opacity);
      if (st.clipPath && st.clipPath !== 'none' && /inset\(\s*(?:0(?:px)?\s+){0,3}100%/.test(st.clipPath)) { out.push(`${text.slice(0, 40)} (clip-path)`); break; }
      if (node !== el && /hidden|clip/.test(st.overflow)) {
        const frame = node.getBoundingClientRect();
        const inner = el.firstElementChild ? el.firstElementChild.getBoundingClientRect() : box;
        if (inner.top >= frame.bottom - 1 || inner.bottom <= frame.top + 1) { out.push(`${text.slice(0, 40)} (bị đẩy khỏi khung)`); break; }
      }
    }
    if (opacity < 0.9) out.push(`${text.slice(0, 40)} (mờ ${opacity.toFixed(2)})`);
  }
  return [...new Set(out)];
}

/** Chạy trong trang: đang có lớp phủ cố định che quá nửa màn không. */
function overlaid() {
  for (let node = document.elementFromPoint(innerWidth / 2, innerHeight / 2); node && node !== document.documentElement; node = node.parentElement) {
    const box = node.getBoundingClientRect();
    if (getComputedStyle(node).position === 'fixed' && box.width * box.height > innerWidth * innerHeight * 0.5) return true;
  }
  return false;
}

/** Chạy trong trang: các #id mà tiêu đề bị thanh cố định trên đầu che sau khi nhảy tới. */
function hiddenAnchors() {
  document.documentElement.style.scrollBehavior = 'auto';
  const out = [];
  const ids = [...new Set([...document.querySelectorAll('header a[href^="#"], main a[href^="#"]')].map((a) => decodeURIComponent(a.getAttribute('href').slice(1))))].filter(Boolean);
  for (const id of ids.slice(0, 12)) {
    const target = document.getElementById(id);
    if (!target || !target.getClientRects().length || target.tagName === 'MAIN') continue;
    target.scrollIntoView();
    const head = target.matches('h1, h2, h3') ? target : target.querySelector('h1, h2, h3') || target;
    const box = head.getBoundingClientRect();
    if (box.top > innerHeight) continue;
    const bar = [...document.querySelectorAll('body *')].filter((el) => {
      const st = getComputedStyle(el);
      if (!/fixed|sticky/.test(st.position) || st.visibility === 'hidden' || el.contains(target) || target.contains(el)) return false;
      const r = el.getBoundingClientRect();
      return r.top <= 1 && r.height > 0 && r.height < innerHeight * 0.4 && r.width > innerWidth * 0.5;
    }).reduce((low, el) => Math.max(low, el.getBoundingClientRect().bottom), 0);
    if (bar && box.top < bar - 4) out.push(`#${id} (tiêu đề ở ${Math.round(box.top)}px, thanh cao ${Math.round(bar)}px)`);
  }
  scrollTo(0, 0);
  document.documentElement.style.scrollBehavior = '';
  return out;
}

/** Menu trong header ẩn hết ở cỡ này thì phải có nút mở ra được. Trả về lời báo lỗi, hoặc ''. */
async function hiddenMenu(tab) {
  const state = () => tab.evaluate(() => {
    const seen = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const links = [...document.querySelectorAll('header nav a[href]')];
    const hrefs = new Set(links.map((a) => a.getAttribute('href')));
    return { total: links.length, shown: [...document.querySelectorAll('a[href]')].filter((a) => hrefs.has(a.getAttribute('href')) && !a.closest('footer, main') && !(a.closest('header') && !a.closest('nav')) && seen(a)).length };
  });
  const first = await state();
  if (!first.total || first.shown) return '';
  const toggles = tab.locator('header button:visible, header summary:visible, header [role="button"]:visible, header label[for]:visible');
  const count = Math.min(await toggles.count(), 5);
  for (let i = 0; i < count; i += 1) {
    await toggles.nth(i).click().catch(() => {});
    await tab.waitForTimeout(400);
    if ((await state()).shown) return '';
  }
  return count ? 'menu bị ẩn ở cỡ này và không nút nào trong header mở ra được' : 'menu bị ẩn hết ở cỡ này mà không có nút mở menu';
}

/** Đóng lớp phủ như người dùng: Esc, nút có chữ Đóng, rồi nút có nhãn Đóng. Trả về true khi không còn che. */
async function dismiss(tab) {
  const ways = [
    () => tab.keyboard.press('Escape'),
    () => tab.locator('button:visible, [role="button"]:visible').filter({ hasText: /đóng|để sau|bỏ qua|không,|từ chối|đồng ý|close|×|✕/i }).first().click({ timeout: 1000 }),
    () => tab.locator('[aria-label*="óng" i]:visible, [aria-label*="close" i]:visible').first().click({ timeout: 1000 }),
  ];
  for (const way of ways) {
    if (!(await tab.evaluate(overlaid))) return true;
    await way().catch(() => {});
    await tab.waitForTimeout(300);
  }
  return !(await tab.evaluate(overlaid));
}

async function runPage(browser, base, page, width) {
  const results = [];
  const add = (name, status, note = '') => results.push({ width, name, status, note });
  const tab = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  tab.on('pageerror', (e) => errors.push(e.message));
  const url = `${base}/${page.split(path.sep).join('/')}`;
  tab.setDefaultTimeout(5000);
  await tab.goto(url, { waitUntil: 'load' });

  // Lớp phủ hiện lại mỗi lần tải trang thì đóng lại như người dùng rồi mới bấm tiếp.
  const open = async () => { await tab.goto(url, { waitUntil: 'load' }); if (popup) await dismiss(tab); };
  // popup: đóng được thì đi tiếp, không đóng được thì người dùng cũng không xem được trang.
  const popup = await tab.evaluate(overlaid);
  if (popup) {
    const stuck = !(await dismiss(tab));
    add('popup', stuck ? 'FAIL' : 'PASS', stuck ? 'lớp phủ che trang lúc mở và không đóng được bằng Esc hay nút Đóng; các kịch bản sau chưa chạy' : 'có lớp phủ lúc mở trang, đóng được');
    if (stuck) { await tab.close(); return results; }
  }

  // nav và back
  const links = await tab.locator('header a[href]').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), label: (a.textContent || a.getAttribute('aria-label') || '').trim() })));
  const navIssues = [];
  const noMenu = await hiddenMenu(tab);
  if (noMenu) navIssues.push(noMenu);
  let backChecked = false;
  for (const link of links) {
    if (/^(?:[a-z]+:|\/\/)/i.test(link.href) || link.href === '') continue;
    if (link.href === '#') { navIssues.push(`"${link.label}" là href="#"`); continue; }
    if (link.href.startsWith('#')) {
      const id = decodeURIComponent(link.href.slice(1));
      const exists = await tab.evaluate((x) => !!document.getElementById(x), id);
      if (!exists) { navIssues.push(`"${link.label}" trỏ tới #${id} không có`); continue; }
      const before = await tab.evaluate(() => location.hash);
      const target = tab.locator(`header a[href="${link.href}"]:visible`).first();
      if (!(await target.count())) continue;
      await target.click();
      await tab.waitForTimeout(800);
      const top = await tab.evaluate((x) => document.getElementById(x).getBoundingClientRect().top, id);
      if (top < -200 || top > 900) navIssues.push(`"${link.label}" bấm xong không cuộn tới #${id}`);
      if (!backChecked && before !== link.href) {
        await tab.goBack();
        await tab.waitForTimeout(300);
        const after = await tab.evaluate(() => location.hash);
        add('back', after === before ? 'PASS' : 'FAIL', after === before ? '' : `Back về "${after}" thay vì "${before}"`);
        backChecked = true;
      }
    } else {
      const file = path.resolve(path.dirname(path.resolve(base.root, page)), link.href.split('#')[0].split('?')[0]);
      if (!fs.existsSync(file)) navIssues.push(`"${link.label}" trỏ tới ${link.href} không có`);
    }
  }
  add('nav', navIssues.length ? 'FAIL' : 'PASS', navIssues.join('; '));
  // Website nhiều trang: menu dẫn sang trang khác thì thử Back qua trang đó.
  if (!backChecked) {
    const here = await tab.evaluate(() => location.pathname);
    const other = links.find((l) => !/^(?:[a-z]+:|\/\/|#)/i.test(l.href) && l.href !== ''
      && new URL(l.href, tab.url()).pathname !== here
      && fs.existsSync(path.resolve(path.dirname(path.resolve(base.root, page)), l.href.split('#')[0].split('?')[0])));
    const target = other && tab.locator(`header a[href="${other.href}"]:visible`).first();
    if (target && await target.count()) {
      await Promise.all([tab.waitForLoadState('load'), target.click()]);
      await tab.waitForTimeout(200);
      await tab.goBack({ waitUntil: 'load' });
        if (popup) await dismiss(tab);
      const after = await tab.evaluate(() => location.pathname);
      add('back', after === here ? 'PASS' : 'FAIL', after === here ? '' : `Back về "${after}" thay vì "${here}"`);
      backChecked = true;
    }
  }
  if (!backChecked) add('back', 'UNKNOWN', 'không có liên kết trong header để thử');

  const under = await tab.evaluate(hiddenAnchors);
  if (under.length) add('anchor', 'FAIL', `tiêu đề bị thanh cố định che khi nhảy tới: ${under.join(', ')}; đặt scroll-margin-top`);

  // form
  const forms = await tab.locator('form[data-flow-form]').count();
  for (let i = 0; i < forms; i += 1) {
    const form = tab.locator('form[data-flow-form]').nth(i);
    const name = `form ${(await form.getAttribute('data-flow-form')) || i + 1}`;
    const issues = [];
    await form.scrollIntoViewIfNeeded();
    const submit = form.locator('[type="submit"], button:not([type])').first();
    const fields = form.locator('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea');
    const count = await fields.count();
    if (!(await submit.count())) { add(name, 'FAIL', 'form không có nút gửi'); continue; }
    if (!(await submit.isDisabled())) issues.push('nút gửi không khoá khi form trống');
    const errorShown = async () => (await form.locator('[aria-invalid="true"]').count()) > 0 && (await form.locator('[role="alert"]:visible, .field__error:visible, [data-error]:visible').count()) > 0;
    if (await errorShown()) issues.push('lỗi hiện trước khi bấm gửi');
    for (let f = 0; f < count; f += 1) {
      const field = fields.nth(f);
      const type = (await field.getAttribute('type')) || 'text';
      const bad = (await field.getAttribute('data-flow-invalid')) ?? (SAMPLES[type] || [])[0];
      if (bad !== undefined) await field.fill(bad); else await field.fill('x');
    }
    // Ô chọn đối tượng (lớp, gói, chi nhánh): chọn mục cuối, không phải mục mặc định, rồi kiểm kết quả nêu đúng mục đó.
    // Chọn trước khi thử giá trị sai: ô chọn bắt buộc còn trống thì nút gửi khoá là đúng.
    const picked = [];
    const selects = form.locator('select');
    for (let f = 0; f < await selects.count(); f += 1) {
      const options = await selects.nth(f).locator('option:not([disabled])').evaluateAll((os) => os.filter((o) => o.value !== '').map((o) => ({ value: o.value, label: o.textContent.trim() })));
      if (options.length < 2) continue;
      const last = options[options.length - 1];
      await selects.nth(f).selectOption(last.value);
      picked.push(last);
    }
    const invalidPossible = await fields.evaluateAll((els) => els.some((e) => e.type === 'email' || e.type === 'tel' || e.hasAttribute('data-flow-invalid')));
    if (invalidPossible) {
      if (await submit.isDisabled()) issues.push('nút gửi vẫn khoá sau khi đã nhập');
      else {
        await submit.click();
        await tab.waitForTimeout(200);
        if (!(await errorShown())) issues.push('gửi giá trị sai mà không báo lỗi đúng trường');
        const kept = await fields.first().inputValue();
        if (!kept) issues.push('gửi lỗi làm mất chữ đã nhập');
        if (await tab.locator('[data-result]:visible').count()) issues.push('gửi giá trị sai mà vẫn hiện kết quả');
      }
    }
    for (let f = 0; f < count; f += 1) {
      const field = fields.nth(f);
      const type = (await field.getAttribute('type')) || 'text';
      const good = (await field.getAttribute('data-flow-valid')) ?? (SAMPLES[type] || [])[1] ?? 'x';
      await field.fill(good);
    }
    if (await submit.isDisabled()) issues.push('nút gửi khoá dù đã nhập đúng');
    else {
      // Back về form: trình duyệt điền lại ô, nút gửi phải dùng được (không khoá khi ô còn chữ).
      if (count) {
        const here = tab.url();
        await tab.goto('about:blank');
        await tab.goBack({ waitUntil: 'load' });
        if (popup) await dismiss(tab);
        await tab.waitForTimeout(300);
        if (tab.url() === here && (await fields.first().inputValue()) && (await submit.isDisabled())) issues.push('Back về form: ô còn chữ nhưng nút gửi bị khoá');
        for (let f = 0; f < count; f += 1) {
          const field = fields.nth(f);
          const type = (await field.getAttribute('type')) || 'text';
          await field.fill((await field.getAttribute('data-flow-valid')) ?? (SAMPLES[type] || [])[1] ?? 'x');
        }
        for (let f = 0, n = 0; f < await selects.count() && n < picked.length; f += 1) {
          if ((await selects.nth(f).locator('option:not([disabled])').count()) >= 2) { await selects.nth(f).selectOption(picked[n].value); n += 1; }
        }
      }
      await submit.click();
      await tab.waitForTimeout(300);
      const result = tab.locator('[data-result]:visible').first();
      if (!(await result.count())) issues.push('gửi đúng mà không hiện [data-result]');
      else {
        const shown = (await result.innerText()).replace(/\s+/g, ' ');
        for (const option of picked) {
          if (!shown.includes(option.label.replace(/\s+/g, ' ')) && !shown.includes(option.value)) issues.push(`kết quả không nêu mục đã chọn "${option.label.slice(0, 40)}"`);
        }
        if ((await form.isVisible()) && !(await submit.isDisabled())) issues.push('gửi xong form vẫn mở và nút gửi vẫn bấm được (dễ gửi lặp)');
        const back = result.locator('button, a[href]').first();
        const href = (await back.count()) ? await back.getAttribute('href') : null;
        if (href !== null) {
          // Kết quả có liên kết (ví dụ "Xem lớp khác"): là điều hướng, chỉ cần đích có thật; không đòi đưa form về.
          if (href.trim() === '' || href.trim() === '#') issues.push('liên kết trong kết quả là href="#"');
          else if (href.startsWith('#')) {
            if (!(await tab.evaluate((x) => !!document.getElementById(x), decodeURIComponent(href.slice(1))))) issues.push(`liên kết trong kết quả trỏ tới ${href} không có`);
          } else if (!/^(?:[a-z]+:|\/\/)/i.test(href)) {
            const file = path.resolve(path.dirname(path.resolve(base.root, page)), href.split('#')[0].split('?')[0]);
            if (!fs.existsSync(file)) issues.push(`liên kết trong kết quả trỏ tới ${href} không có`);
          }
        } else if (await back.count()) {
          await back.click();
          await tab.waitForTimeout(200);
          if (!(await form.isVisible())) issues.push('nút trong kết quả không đưa form về');
        }
      }
    }
    // Chỉ điền ô bắt buộc: kết quả không được hiện nhãn mà thiếu giá trị.
    const optional = await fields.evaluateAll((els) => els.some((e) => e.required) && els.some((e) => !e.required));
    if (optional && !issues.length) {
      await tab.goto('about:blank');
      await open();
      for (let f = 0; f < count; f += 1) {
        const field = fields.nth(f);
        const type = (await field.getAttribute('type')) || 'text';
        await field.fill(await field.evaluate((e) => e.required) ? (await field.getAttribute('data-flow-valid')) ?? (SAMPLES[type] || [])[1] ?? 'x' : '');
      }
      for (let f = 0, n = 0; f < await selects.count() && n < picked.length; f += 1) {
        if ((await selects.nth(f).locator('option:not([disabled])').count()) >= 2) { await selects.nth(f).selectOption(picked[n].value); n += 1; }
      }
      if (await submit.isDisabled()) issues.push('đã điền đủ ô bắt buộc mà nút gửi vẫn khoá');
      else {
        await submit.click();
        await tab.waitForTimeout(300);
        const blank = await tab.locator('[data-result] dd').evaluateAll((els) => els.filter((e) => e.getClientRects().length && !e.closest('[hidden]') && !e.textContent.trim() && !e.querySelector('img, svg')).map((e) => (e.previousElementSibling?.textContent || '').trim()));
        if (!(await tab.locator('[data-result]:visible').count())) issues.push('bỏ trống ô không bắt buộc thì không gửi được');
        else if (blank.length) issues.push(`kết quả có dòng thiếu giá trị khi bỏ trống ô không bắt buộc: ${blank.map((x) => `"${x}"`).join(', ')}`);
      }
      await tab.goto('about:blank');
      await open();
    }
    add(name, issues.length ? 'FAIL' : 'PASS', issues.join('; '));
  }

  // Form không khai data-flow-form thì chưa được bấm thử: nói rõ, không im lặng.
  const untested = await tab.locator('form:not([data-flow-form])').count();
  if (untested) add('form', 'UNKNOWN', `${untested} form chưa có data-flow-form nên chưa bấm thử; thêm thuộc tính này và [data-result]`);

  // links: liên kết trong nội dung không được là href="#" hay để trống (TASTE mục 2).
  const empty = await tab.locator('main a:visible, [role="main"] a:visible').evaluateAll((as) => as
    .filter((a) => { const h = a.getAttribute('href'); return h === null || h.trim() === '' || h.trim() === '#' || /^javascript:/i.test(h); })
    .map((a) => (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 40)));
  add('links', empty.length ? 'FAIL' : 'PASS', empty.length ? `liên kết chưa dẫn tới đâu: ${[...new Set(empty)].slice(0, 5).map((x) => `"${x}"`).join(', ')}` : '');

  // buttons: mỗi nút ngoài form bấm vào phải có tác dụng nhìn thấy được (DOM đổi, cuộn, chuyển trang, focus đổi).
  const dead = [];
  const buttons = tab.locator('main button:visible:not([disabled]):not([type="submit"]), main [role="button"]:visible:not([aria-disabled="true"])');
  const total = Math.min(await buttons.count(), 8);
  for (let i = 0; i < total; i += 1) {
    await open();
    const button = buttons.nth(i);
    if (!(await button.count()) || !(await button.isVisible()) || (await button.evaluate((b) => !!b.closest('form')))) continue;
    const label = ((await button.innerText()) || (await button.getAttribute('aria-label')) || '').trim().slice(0, 40);
    // Tắt cuộn mượt trước khi đo, để cuộn tới nút không bị tính nhầm là tác dụng của cú bấm.
    await tab.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    await button.scrollIntoViewIfNeeded();
    await tab.waitForTimeout(100);
    await tab.evaluate(() => {
      window.__flowChanged = false;
      new MutationObserver(() => { window.__flowChanged = true; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      window.__flowState = [location.href, scrollX, scrollY, document.activeElement && document.activeElement !== document.body ? document.activeElement.outerHTML.slice(0, 80) : ''].join('|');
      for (const type of ['copy', 'cut']) document.addEventListener(type, () => { window.__flowChanged = true; });
    });
    let dialog = false;
    const onDialog = (d) => { dialog = true; d.dismiss().catch(() => {}); };
    tab.on('dialog', onDialog);
    const before = tab.url();
    await button.click({ timeout: 3000 }).catch(() => {});
    await tab.waitForTimeout(350);
    tab.off('dialog', onDialog);
    const changed = dialog || tab.url() !== before || await tab.evaluate(() => {
      const el = document.activeElement;
      // Focus chuyển sang chính nút vừa bấm không tính là tác dụng.
      const state = [location.href, scrollX, scrollY, window.__flowState.split('|')[3]].join('|');
      return window.__flowChanged || state !== window.__flowState || (el && el.tagName !== 'BUTTON' && el !== document.body && el.getAttribute('role') !== 'button');
    }).catch(() => true);
    if (!changed) dead.push(label || `nút thứ ${i + 1}`);
  }
  if (total) add('buttons', dead.length ? 'FAIL' : 'PASS', dead.length ? `bấm không có tác dụng: ${dead.map((x) => `"${x}"`).join(', ')}` : '');
  if (total) await open();

  const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  add('overflow', overflow > 1 ? 'FAIL' : 'PASS', overflow > 1 ? `tràn ngang ${overflow}px` : '');
  await tab.close();

  // reduce
  const still = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  still.on('pageerror', (e) => errors.push(e.message));
  await still.goto(url, { waitUntil: 'load' });
  const height = await still.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) { await still.evaluate((top) => scrollTo(0, top), y); await still.waitForTimeout(40); }
  const covered = await still.evaluate(hiddenText);
  add('reduce', covered.length ? 'FAIL' : 'PASS', covered.slice(0, 5).join('; '));
  await still.close();

  add('errors', errors.length ? 'FAIL' : 'PASS', errors.slice(0, 3).join('; '));
  return results;
}

async function check(pages, widths) {
  const playwright = loadPlaywright();
  if (!playwright) return { status: 'UNKNOWN', note: 'không có Playwright; chạy node scripts/doctor.cjs --install', results: [] };
  const files = pages.map((p) => path.resolve(p));
  const missing = files.filter((f) => !fs.existsSync(f));
  if (missing.length) throw new Error(`không có file ${missing.join(', ')}`);
  let root = path.dirname(files[0]);
  while (!files.every((f) => !path.relative(root, f).startsWith('..'))) root = path.dirname(root);
  const server = await serve(root);
  const base = Object.assign(new String(`http://127.0.0.1:${server.address().port}`), { root });
  const browser = await playwright.chromium.launch({ headless: true });
  const results = [];
  try {
    for (const file of files) {
      const rel = path.relative(root, file);
      for (const width of widths) for (const item of await runPage(browser, base, rel, width).catch((err) => [{ width, name: 'run', status: 'FAIL', note: `trang chặn thao tác bấm thử: ${err.message.split('\n')[0].slice(0, 160)}` }])) results.push({ page: rel.split(path.sep).join('/'), ...item });
    }
  } finally {
    await browser.close();
    server.close();
  }
  const status = results.some((r) => r.status === 'FAIL') ? 'FAIL' : 'PASS';
  return { status, results };
}

async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help || !opts.pages.length) {
    process.stdout.write(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*?/, '').replace(/^ \* ?/gm, ''));
    return opts.help ? 0 : 2;
  }
  const report = await check(opts.pages, opts.widths);
  report.checked_at = new Date().toISOString();
  if (opts.json) {
    fs.mkdirSync(path.dirname(path.resolve(opts.json)), { recursive: true });
    fs.writeFileSync(opts.json, `${JSON.stringify(report, null, 2)}\n`);
  }
  for (const r of report.results) process.stdout.write(`  ${r.status.padEnd(8)} ${r.page} ${String(r.width).padStart(4)}px  ${r.name}${r.note ? `: ${r.note}` : ''}\n`);
  process.stdout.write(`landing-flow: ${report.status}${report.note ? ` (${report.note})` : ''}\n`);
  return { PASS: 0, FAIL: 1, UNKNOWN: 2 }[report.status];
}

module.exports = { parseArgs, check, serve, loadPlaywright };
if (require.main === module) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (err) => {
    process.stderr.write(`landing-flow: ${err.message}\n`);
    process.exitCode = 2;
  });
}
