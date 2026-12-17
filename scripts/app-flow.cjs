#!/usr/bin/env node
/**
 * Bấm thử prototype app (điện thoại, web app, desktop) bằng trình duyệt thật, để lớp hành vi của design-check
 * có PASS hoặc FAIL thay vì luôn UNKNOWN. Bấm từng điều khiển một, mỗi lần trên trang vừa tải lại. Không chấm đẹp xấu.
 *
 * Dùng:
 *   node scripts/app-flow.cjs <trang.html> [...] [--width 390] [--max 60] [--json <file>]
 *
 * Kịch bản:
 *   controls   mỗi nút và liên kết đang bật, nhìn thấy được, bấm vào phải có tác dụng: DOM đổi, chuyển màn
 *              (#id hoặc trang khác), cuộn, mở hộp thoại hoặc tải file. Liên kết href="#" hay để trống, và
 *              liên kết #id không có trong trang, là FAIL. Tối đa --max điều khiển mỗi trang (mặc định 60);
 *              còn lại ghi UNKNOWN.
 *   confirm    việc không hoàn tác hoặc liên quan tiền (Xoá, Thanh toán, Rút tiền, Đăng xuất, Rời nhóm, Chặn,
 *              Khoá tài khoản, Gửi cho cả...) bấm vào phải hiện bước xác nhận có Hủy (TASTE mục 2); nút đã nằm
 *              trong bước xác nhận thì không tính.
 *   screens    mỗi [data-screen] có id (trừ màn đầu, màn có data-entry hoặc data-deep-link) có ít nhất một
 *              điều khiển dẫn tới: liên kết #id, data-to, hoặc một cú bấm làm màn đó hiện ra
 *   back       sau khi bấm một liên kết #id, Back của trình duyệt về đúng màn trước
 *   overflow   không tràn ngang
 *   errors     không có lỗi JavaScript, kể cả lỗi phát sinh khi bấm
 *
 * Trang khai data-flow-mode="gallery" (artboard chỉ minh hoạ) không được bấm: kết luận UNKNOWN, ghi rõ phạm vi
 * trong phần bàn giao. Điều khiển có data-flow-skip được bỏ qua và đếm riêng (ví dụ nút mở ứng dụng ngoài).
 *
 * Công cụ chứng minh "bấm có tác dụng và đúng quy ước", không chứng minh nghiệp vụ đúng: tổng tiền, đúng đối
 * tượng, khôi phục lỗi vẫn bấm theo FLOW.md.
 *
 * Kết luận: PASS (thoát 0), FAIL (thoát 1), UNKNOWN khi không có Playwright hoặc trang là gallery (thoát 2).
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { serve, loadPlaywright } = require('./landing-flow.cjs');

const CONTROLS = 'a[href], button, [role="button"], [role="tab"], [role="menuitem"], [role="switch"], summary';
const fold = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
/** Cùng tinh thần với `risky` của flow-check, thêm thanh toán và đăng xuất theo TASTE mục 2. */
function risky(label) {
  const value = fold(label);
  if (/^xoa (?:bo loc|tim kiem|lua chon|chu)\b/.test(value)) return false;
  return /^(?:xoa\b|huy (?:don|lich|dat|goi|dang ky)\b|roi (?:lop|nhom)\b|giai tan\b|chan (?:nguoi|tai khoan)\b|khoa tai khoan\b|rut tien\b|hoan tien\b|thanh toan\b|chuyen tien\b|thu (?:tien|hoc phi)\b|dang xuat\b|gui (?:cho ca|hang loat)\b|nhac tat ca\b)/.test(value);
}

function parseArgs(argv) {
  const opts = { pages: [], widths: [], max: 60, json: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--width') opts.widths.push(Number(argv[++i]));
    else if (arg === '--max') opts.max = Number(argv[++i]);
    else if (arg === '--json') opts.json = argv[++i] || '';
    else if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg.startsWith('--')) throw new Error(`không hiểu tuỳ chọn ${arg}`);
    else opts.pages.push(arg);
  }
  if (!opts.widths.length) opts.widths = [390];
  if (opts.widths.some((w) => !Number.isFinite(w) || w < 200)) throw new Error('--width phải là số px');
  if (!Number.isInteger(opts.max) || opts.max < 1) throw new Error('--max phải là số nguyên dương');
  return opts;
}

/** Chạy trong trang: danh sách điều khiển theo thứ tự DOM, kèm thông tin để quyết định bấm hay bỏ qua. */
function listControls(selector) {
  const seen = (el) => {
    const box = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    return box.width > 0 && box.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && st.pointerEvents !== 'none';
  };
  return [...document.querySelectorAll(selector)].map((el, index) => ({
    index,
    label: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 48),
    href: el.tagName === 'A' ? el.getAttribute('href') : null,
    to: el.getAttribute('data-to'),
    visible: seen(el),
    disabled: el.disabled === true || el.getAttribute('aria-disabled') === 'true',
    skip: el.hasAttribute('data-flow-skip') || !!el.closest('[data-flow-skip]'),
    submit: el.tagName === 'BUTTON' && el.type === 'submit' && !!el.form,
    inConfirm: !!el.closest('[role="dialog"], [role="alertdialog"], dialog, [data-confirm]'),
    screen: (el.closest('[data-screen]') || {}).id || '',
    external: el.tagName === 'A' && /^(?:https?:)?\/\//i.test(el.getAttribute('href') || '') && el.host !== location.host,
    scheme: el.tagName === 'A' && /^(?:mailto|tel|sms):/i.test(el.getAttribute('href') || ''),
  }));
}

/** Chạy trong trang trước cú bấm: ghi trạng thái và nghe mọi thay đổi. */
function arm() {
  document.documentElement.style.scrollBehavior = 'auto';
  const visibleScreens = () => [...document.querySelectorAll('[data-screen][id]')].filter((s) => { const b = s.getBoundingClientRect(); return b.width > 0 && b.height > 0; }).map((s) => s.id);
  const scrolls = () => [scrollX, scrollY, ...[...document.querySelectorAll('*')].filter((e) => e.scrollTop || e.scrollLeft).slice(0, 20).map((e) => `${e.scrollTop}/${e.scrollLeft}`)].join(',');
  window.__flow = { changed: false, state: [location.href, scrolls()].join('|'), screens: visibleScreens(), scrolls, visibleScreens };
  // Chỉ tính thay đổi của trang: bỏ qua thuộc tính style trên <html> do chính công cụ đặt.
  new MutationObserver((list) => { if (list.some((m) => !(m.target === document.documentElement && m.attributeName === 'style'))) window.__flow.changed = true; })
    .observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  for (const type of ['copy', 'cut', 'submit', 'change', 'toggle']) document.addEventListener(type, () => { window.__flow.changed = true; }, true);
}

/** Chạy trong trang sau cú bấm. */
function readEffect() {
  const f = window.__flow;
  const confirm = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open], [data-confirm]')].find((d) => { const b = d.getBoundingClientRect(); return b.width > 0 && b.height > 0; });
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  const scope = confirm || (target && target.matches('[data-screen], [data-confirm]') ? target : null);
  const cancel = scope ? [...scope.querySelectorAll('button, a[href], [role="button"]')].some((b) => /^(?:hủy|huỷ|không|quay lại|đóng|để sau|giữ lại|thôi)/i.test((b.innerText || b.getAttribute('aria-label') || '').trim())) : false;
  return {
    changed: f.changed || [location.href, f.scrolls()].join('|') !== f.state,
    entered: f.visibleScreens().filter((id) => !f.screens.includes(id)).concat(target && target.id ? [target.id] : []),
    confirm: !!confirm || (!!scope && cancel), cancel,
  };
}

async function runPage(browser, base, page, width, max) {
  const results = [];
  const add = (name, status, note = '') => results.push({ width, name, status, note });
  const tab = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  tab.on('pageerror', (e) => errors.push(e.message));
  const url = `${base}/${page.split(path.sep).join('/')}`;
  await tab.goto(url, { waitUntil: 'load' });
  if (await tab.locator('[data-flow-mode="gallery"]').count()) {
    await tab.close();
    return [{ width, name: 'controls', status: 'UNKNOWN', note: 'trang khai data-flow-mode="gallery": artboard chỉ minh hoạ, không bấm thử; ghi phạm vi trong phần bàn giao' }];
  }

  const all = await tab.evaluate(listControls, CONTROLS);
  const ids = new Set(await tab.evaluate(() => [...document.querySelectorAll('[id]')].map((e) => e.id)));
  const dead = []; const broken = []; const noConfirm = []; const reached = new Set();
  let pressed = 0; let skipped = 0; let backChecked = false;
  // Điều khiển đang ẩn lúc tải trang (nằm trong sheet, màn chưa mở) không bấm được ở đây: đếm để báo.
  const hiddenCount = all.filter((c) => !c.visible && !c.disabled).length;
  for (const c of all) {
    if (c.to) reached.add(c.to.replace(/^#/, ''));
    if (c.href && c.href.startsWith('#') && c.href.length > 1) reached.add(decodeURIComponent(c.href.slice(1)));
    if (!c.visible || c.disabled) continue;
    const name = c.label || `điều khiển thứ ${c.index + 1}`;
    if (c.href !== null && (c.href.trim() === '' || c.href.trim() === '#' || /^javascript:/i.test(c.href))) { broken.push(`"${name}" là href="${c.href}"`); continue; }
    if (c.href && c.href.startsWith('#') && !ids.has(decodeURIComponent(c.href.slice(1)))) { broken.push(`"${name}" trỏ tới ${c.href} không có`); continue; }
    if (c.skip || c.external || c.scheme) { skipped += 1; continue; }
    if (c.href && !c.href.startsWith('#')) {
      const file = path.resolve(path.dirname(path.resolve(base.root, page)), decodeURI(c.href.split('#')[0].split('?')[0]));
      if (!fs.existsSync(file)) broken.push(`"${name}" trỏ tới ${c.href} không có`);
      continue;
    }
    if (pressed >= max) continue;
    pressed += 1;
    await tab.goto(url, { waitUntil: 'load' });
    const el = tab.locator(CONTROLS).nth(c.index);
    if (!(await el.count()) || !(await el.isVisible().catch(() => false))) continue;
    await tab.evaluate(arm);
    await el.scrollIntoViewIfNeeded().catch(() => {});
    await tab.waitForTimeout(60);
    await tab.evaluate(() => { window.__flow.state = [location.href, window.__flow.scrolls()].join('|'); window.__flow.changed = false; });
    let dialog = false; let download = false;
    const onDialog = (d) => { dialog = true; d.dismiss().catch(() => {}); };
    const onDownload = () => { download = true; };
    tab.on('dialog', onDialog); tab.on('download', onDownload);
    const before = tab.url();
    await el.click({ timeout: 3000 }).catch(() => {});
    await tab.waitForTimeout(250);
    tab.off('dialog', onDialog); tab.off('download', onDownload);
    const navigated = tab.url().split('#')[0] !== before.split('#')[0];
    const effect = navigated ? { changed: true, entered: [], confirm: false } : await tab.evaluate(readEffect).catch(() => ({ changed: true, entered: [], confirm: false }));
    for (const id of effect.entered) reached.add(id);
    if (!(dialog || download || effect.changed)) dead.push(name);
    else if (risky(c.label) && !c.inConfirm && !dialog && !(effect.confirm && effect.cancel)) noConfirm.push(name);
    if (!backChecked && c.href && c.href.startsWith('#') && tab.url() !== before) {
      await tab.goBack();
      await tab.waitForTimeout(200);
      add('back', tab.url() === before ? 'PASS' : 'FAIL', tab.url() === before ? '' : `Back về ${tab.url().split('/').pop()} thay vì màn trước`);
      backChecked = true;
    }
  }
  const uniq = (list) => [...new Set(list)];
  const total = all.filter((c) => c.visible && !c.disabled).length;
  if (broken.length) add('links', 'FAIL', uniq(broken).slice(0, 8).join('; '));
  if (!total) add('controls', 'UNKNOWN', 'trang không có nút hay liên kết nào bấm được');
  else add('controls', dead.length ? 'FAIL' : 'PASS', dead.length ? `${dead.length} điều khiển bấm không có tác dụng: ${uniq(dead).slice(0, 10).map((x) => `"${x}"`).join(', ')}` : `${pressed} điều khiển đã bấm${skipped ? `, ${skipped} bỏ qua (liên kết ngoài, data-flow-skip)` : ''}`);
  const left = all.filter((c) => c.visible && !c.disabled && !c.skip && !c.external && !c.scheme && !(c.href && !c.href.startsWith('#'))).length - pressed - uniq(broken).length;
  if (left > 0) add('controls', 'UNKNOWN', `${left} điều khiển chưa bấm vì vượt --max ${max}`);
  if (hiddenCount) add('controls', 'UNKNOWN', `${hiddenCount} điều khiển đang ẩn lúc tải trang (trong sheet, màn chưa mở) chưa bấm; bấm theo FLOW.md`);
  if (noConfirm.length) add('confirm', 'FAIL', `không có bước xác nhận có Hủy: ${uniq(noConfirm).map((x) => `"${x}"`).join(', ')}`);
  else if (all.some((c) => c.visible && !c.disabled && risky(c.label) && !c.inConfirm)) add('confirm', 'PASS');

  await tab.goto(url, { waitUntil: 'load' });
  const screens = await tab.evaluate(() => [...document.querySelectorAll('[data-screen][id]')].map((s, i) => ({ id: s.id, entry: i === 0 || s.hasAttribute('data-entry') || s.hasAttribute('data-deep-link') })));
  if (screens.length > 1) {
    const orphan = screens.filter((s) => !s.entry && !reached.has(s.id)).map((s) => s.id);
    add('screens', orphan.length ? 'FAIL' : 'PASS', orphan.length ? `màn không có đường vào: ${orphan.map((x) => `#${x}`).join(', ')} (thêm liên kết, hoặc data-entry nếu là màn khởi đầu, deep link)` : `${screens.length} màn`);
  }
  if (!backChecked && screens.length > 1) add('back', 'UNKNOWN', 'không có liên kết #id để thử Back');
  const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const gallery = await tab.evaluate(() => document.querySelectorAll('[data-screen]').length > 1);
  if (!gallery) add('overflow', overflow > 1 ? 'FAIL' : 'PASS', overflow > 1 ? `tràn ngang ${overflow}px` : '');
  await tab.close();
  add('errors', errors.length ? 'FAIL' : 'PASS', uniq(errors).slice(0, 3).join('; '));
  return results;
}

async function check(pages, widths = [390], max = 60) {
  const playwright = loadPlaywright();
  if (!playwright) return { status: 'UNKNOWN', note: 'không có Playwright; chạy node scripts/doctor.cjs --install', results: [] };
  const files = pages.map((p) => path.resolve(p));
  const missing = files.filter((f) => !fs.existsSync(f));
  if (missing.length) throw new Error(`không có file ${missing.join(', ')}`);
  let root = path.dirname(files[0]);
  while (!files.every((f) => !path.relative(root, f).startsWith('..'))) root = path.dirname(root);
  // Trang nạp CSS bằng ../ (starter trong repo): phục vụ từ thư mục đủ cao.
  const ups = Math.max(0, ...files.flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/(?:href|src)=["']((?:\.\.\/)+)/g)].map((m) => m[1].length / 3)));
  for (let i = 0; i < ups; i += 1) root = path.dirname(root);
  const server = await serve(root);
  const base = Object.assign(new String(`http://127.0.0.1:${server.address().port}`), { root });
  const browser = await playwright.chromium.launch({ headless: true });
  const results = [];
  try {
    for (const file of files) {
      const rel = path.relative(root, file);
      for (const width of widths) for (const item of await runPage(browser, base, rel, width, max)) results.push({ page: rel.split(path.sep).join('/'), ...item });
    }
  } finally {
    await browser.close();
    server.close();
  }
  const status = results.some((r) => r.status === 'FAIL') ? 'FAIL' : results.some((r) => r.status === 'PASS') ? 'PASS' : 'UNKNOWN';
  return { status, note: status === 'UNKNOWN' ? (results[0] || {}).note || '' : '', results };
}

async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help || !opts.pages.length) {
    process.stdout.write(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*?/, '').replace(/^ \* ?/gm, ''));
    return opts.help ? 0 : 2;
  }
  const report = await check(opts.pages, opts.widths, opts.max);
  report.checked_at = new Date().toISOString();
  if (opts.json) {
    fs.mkdirSync(path.dirname(path.resolve(opts.json)), { recursive: true });
    fs.writeFileSync(opts.json, `${JSON.stringify(report, null, 2)}\n`);
  }
  for (const r of report.results) console.log(`  ${r.status.padEnd(8)} ${r.page} ${String(r.width).padStart(4)}px  ${r.name}${r.note ? `: ${r.note}` : ''}`);
  console.log(`app-flow: ${report.status}${report.results.length ? '' : ` (${report.note})`}`);
  return { PASS: 0, FAIL: 1, UNKNOWN: 2 }[report.status];
}

module.exports = { parseArgs, check, risky };

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => process.exit(code), (error) => { console.error(`app-flow: ${error.message}`); process.exit(2); });
}
