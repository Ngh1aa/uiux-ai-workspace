#!/usr/bin/env node
/**
 * Soát liên trang cho website từ hai trang trở lên: lỗi mà checker từng trang không thấy.
 * Chỉ đọc nguồn HTML, không cần trình duyệt. Không chấm đẹp xấu.
 *
 * Dùng:
 *   node scripts/site-check.cjs <thư mục website | trang.html ...> [--json <file>] [--home <trang>]
 *
 * Lỗi (thoát 1):
 *   link-broken       liên kết nội bộ trỏ tới trang hoặc #id không có
 *   orphan-page       trang không có đường vào từ trang nào khác (trừ trang chủ)
 *   nav-placeholder   mục menu ở header hoặc footer dùng href="#" hay để trống
 *   nav-mismatch      menu header khác nhau giữa các trang (nhãn, đích hoặc thứ tự)
 *   footer-mismatch   footer khác nhau giữa các trang
 *   shell-missing     trang thiếu <header> hoặc <footer> trong khi các trang khác có
 *   css-mismatch      trang thiếu một file CSS mà mọi trang khác đều nạp (nền chung bị tách)
 *   param-missing     liên kết ?tên=giá-trị chọn sẵn một mục mà <select name="tên"> ở trang đích không có
 *   current-wrong     menu đánh dấu aria-current="page" ở mục dẫn sang trang khác
 *
 * Cảnh báo:
 *   title-label       tên trang (h1 hoặc <title>) không chứa đúng chữ của mục menu trỏ tới nó (TASTE mục 5)
 *   no-current        menu không đánh dấu trang đang xem bằng aria-current="page"
 *   page-font         trang tự khai font-family trong <style>, dễ lệch "một họ chữ" của cả website
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

function parseArgs(argv) {
  const opts = { inputs: [], json: '', home: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json' || arg === '--home') {
      if (i + 1 >= argv.length) throw new Error(`thiếu giá trị cho ${arg}`);
      opts[arg.slice(2)] = argv[++i];
    } else if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg.startsWith('--')) throw new Error(`không hiểu tuỳ chọn ${arg}`);
    else opts.inputs.push(arg);
  }
  return opts;
}

/** Danh sách file HTML: thư mục thì lấy mọi .html (bỏ qa/, ds/, node_modules/), file thì giữ nguyên. */
function collect(inputs) {
  const skip = new Set(['qa', 'ds', 'node_modules', '.git']);
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) { if (!skip.has(entry.name)) walk(path.join(dir, entry.name)); } else if (/\.html?$/i.test(entry.name)) files.push(path.join(dir, entry.name));
    }
  };
  for (const input of inputs) {
    const full = path.resolve(input);
    if (!fs.existsSync(full)) throw new Error(`không có ${input}`);
    if (fs.statSync(full).isDirectory()) walk(full); else files.push(full);
  }
  return [...new Set(files)].sort();
}

const strip = (html) => html.replace(/<!--[\s\S]*?-->/g, '');
const textOf = (html) => html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
};
const block = (html, tag) => {
  const m = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i').exec(html);
  return m ? m[1] : null;
};
const fold = (text) => text.normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g, ' ').trim();

/** Liên kết trong một đoạn HTML: nhãn (chữ hoặc aria-label), href và aria-current. */
function links(html) {
  const out = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const open = `<a${m[1]}>`;
    out.push({ href: attr(open, 'href'), label: textOf(m[2]) || attr(open, 'aria-label') || '', current: attr(open, 'aria-current') });
  }
  return out;
}

function readPage(file) {
  const html = strip(fs.readFileSync(file, 'utf8'));
  const header = block(html, 'header');
  const footer = block(html, 'footer');
  const navHtml = header === null ? null : (block(header, 'nav') ?? header);
  return {
    file,
    ids: new Set([...html.matchAll(/\sid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1])),
    title: textOf(block(html, 'title') || ''),
    h1: textOf(block(html, 'h1') || ''),
    links: links(html),
    selects: new Map([...html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)].map((m) => [attr(`<select${m[1]}>`, 'name'),
      [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].map((o) => attr(`<option${o[1]}>`, 'value') ?? textOf(o[2]))]).filter(([name]) => name)),
    nav: navHtml === null ? null : links(navHtml),
    footer: footer === null ? null : links(footer),
    css: [...html.matchAll(/<link\b[^>]*>/gi)].filter((m) => /stylesheet/i.test(attr(m[0], 'rel') || '')).map((m) => attr(m[0], 'href')).filter(Boolean),
    ownFont: [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].some((m) => /font-family\s*:\s*(?!inherit|var\()/i.test(m[1])),
  };
}

/** Đích của một href nội bộ: file tuyệt đối và #id; null khi là link ngoài, mailto, tel, javascript. */
function resolve(from, href) {
  if (href === null || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return null;
  const [rawPath, hash = ''] = href.split('#');
  const clean = rawPath.split('?')[0];
  let target = from;
  if (clean) {
    target = path.resolve(path.dirname(from), decodeURI(clean));
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  }
  return { file: target, hash: decodeURIComponent(hash) };
}

/** Chữ ký menu để so giữa các trang: nhãn và đích tuyệt đối, đúng thứ tự. */
function signature(page, items) {
  return items.map((item) => {
    const to = resolve(page.file, item.href);
    return `${fold(item.label)} → ${to ? `${to.file}${to.hash ? `#${to.hash}` : ''}` : item.href}`;
  });
}

function check(files, { home = '' } = {}) {
  if (files.length < 2) throw new Error('site-check cần ít nhất hai trang; website một trang dùng design-check');
  const pages = files.map(readPage);
  const byFile = new Map(pages.map((page) => [page.file, page]));
  const root = files.reduce((dir, file) => { while (path.relative(dir, file).startsWith('..')) dir = path.dirname(dir); return dir; }, path.dirname(files[0]));
  const rel = (file) => path.relative(root, file).split(path.sep).join('/');
  const homeFile = home ? path.resolve(home) : (files.find((file) => path.basename(file).toLowerCase() === 'index.html' && path.dirname(file) === root) || files[0]);
  const errors = [];
  const warnings = [];
  const push = (list, rule, page, message) => list.push({ rule, page: rel(page.file), message });

  const inbound = new Map(files.map((file) => [file, 0]));
  for (const page of pages) {
    for (const link of page.links) {
      const to = resolve(page.file, link.href);
      if (!to) continue;
      const target = byFile.get(to.file);
      if (!target) {
        if (/\.html?$/i.test(to.file) || !fs.existsSync(to.file)) push(errors, 'link-broken', page, `"${link.label || link.href}" trỏ tới ${link.href}: không có trang này`);
        continue;
      }
      if (to.hash && !target.ids.has(to.hash)) push(errors, 'link-broken', page, `"${link.label || link.href}" trỏ tới ${link.href}: trang đích không có id "${to.hash}"`);
      if (target.file !== page.file) inbound.set(target.file, inbound.get(target.file) + 1);
      // Liên kết chọn sẵn một mục ở trang đích (?lop=...): mục đó phải có trong <select name> của trang đích.
      const query = (link.href.split('#')[0].split('?')[1] || '');
      for (const [name, value] of new URLSearchParams(query)) {
        const options = target.selects.get(name);
        if (options && !options.includes(value)) push(errors, 'param-missing', page, `"${link.label || link.href}" trỏ tới ${link.href}: trang đích không có lựa chọn "${value}" cho "${name}", người dùng sẽ mở nhầm mục`);
      }
    }
    for (const [where, items] of [['header', page.nav], ['footer', page.footer]]) {
      for (const item of items || []) {
        if (item.href === null || item.href.trim() === '' || item.href.trim() === '#') push(errors, 'nav-placeholder', page, `Mục "${item.label}" ở ${where} chưa dẫn tới trang thật`);
      }
    }
    if (page.ownFont) push(warnings, 'page-font', page, 'Trang tự khai font-family trong <style>; họ chữ nên khai một lần ở CSS chung');
  }
  for (const page of pages) {
    if (page.file !== homeFile && inbound.get(page.file) === 0) push(errors, 'orphan-page', page, 'Không trang nào dẫn tới trang này');
  }

  for (const [part, rule, name] of [['nav', 'nav-mismatch', 'Menu header'], ['footer', 'footer-mismatch', 'Footer']]) {
    const withPart = pages.filter((page) => page[part] !== null);
    if (!withPart.length) continue;
    for (const page of pages) if (page[part] === null) push(errors, 'shell-missing', page, `Trang thiếu <${part === 'nav' ? 'header' : 'footer'}> trong khi ${withPart.length} trang khác có`);
    const base = withPart.find((page) => page.file === homeFile) || withPart[0];
    const want = signature(base, base[part]);
    for (const page of withPart) {
      if (page === base) continue;
      const got = signature(page, page[part]);
      if (got.join('\n') === want.join('\n')) continue;
      const fmt = (list) => list.map((line) => line.split(' → ')[0]).join(', ') || '(trống)';
      const missing = want.filter((line) => !got.includes(line));
      const extra = got.filter((line) => !want.includes(line));
      const detail = missing.length || extra.length ? `thiếu: ${fmt(missing)}; thừa hoặc khác đích: ${fmt(extra)}` : 'khác thứ tự';
      push(errors, rule, page, `${name} khác ${rel(base.file)} (${detail})`);
    }
  }

  const common = pages.map((page) => new Set(page.css.map((href) => (resolve(page.file, href) || { file: href }).file)));
  const counts = new Map();
  for (const set of common) for (const file of set) counts.set(file, (counts.get(file) || 0) + 1);
  pages.forEach((page, index) => {
    for (const [file, count] of counts) {
      if (count === pages.length - 1 && pages.length > 2 && !common[index].has(file)) push(errors, 'css-mismatch', page, `Thiếu ${path.basename(file)} mà mọi trang khác đều nạp`);
    }
  });

  const base = pages.find((page) => page.file === homeFile && page.nav) || pages.find((page) => page.nav);
  if (base) {
    for (const item of base.nav) {
      const to = resolve(base.file, item.href);
      const target = to && !to.hash ? byFile.get(to.file) : null;
      if (!target || target.file === homeFile || !item.label) continue;
      const label = fold(item.label);
      if (!fold(target.h1).includes(label) && !fold(target.title).includes(label)) push(warnings, 'title-label', target, `Mục menu "${item.label}" nhưng tên trang là "${target.h1 || target.title || '(trống)'}"; dùng đúng chữ ở menu`);
    }
    for (const page of pages) {
      if (!page.nav) continue;
      const self = page.nav.some((item) => { const to = resolve(page.file, item.href); return to && to.file === page.file && !to.hash; });
      if (self && !page.nav.some((item) => item.current === 'page')) push(warnings, 'no-current', page, 'Menu không đánh dấu trang đang xem (aria-current="page")');
      for (const item of page.nav.filter((x) => x.current === 'page')) {
        const to = resolve(page.file, item.href);
        if (to && to.file !== page.file) push(errors, 'current-wrong', page, `Menu đánh dấu "${item.label}" là trang đang xem, nhưng đây là trang khác (trang con của mục đó thì dùng aria-current="true")`);
      }
    }
  }

  return { schema_version: 1, root, home: rel(homeFile), pages: files.map(rel), errorCount: errors.length, warningCount: warnings.length, errors, warnings };
}

function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help || !opts.inputs.length) {
    process.stdout.write(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*?/, '').replace(/^ \* ?/gm, ''));
    return opts.help ? 0 : 2;
  }
  const report = check(collect(opts.inputs), opts);
  if (opts.json) {
    fs.mkdirSync(path.dirname(path.resolve(opts.json)), { recursive: true });
    fs.writeFileSync(opts.json, `${JSON.stringify(report, null, 2)}\n`);
  }
  process.stdout.write(`site-check: ${report.pages.length} trang, trang chủ ${report.home}\n`);
  for (const item of report.errors) process.stdout.write(`  LỖI   ${item.rule.padEnd(16)} ${item.page}: ${item.message}\n`);
  for (const item of report.warnings) process.stdout.write(`  CẢNH BÁO ${item.rule.padEnd(13)} ${item.page}: ${item.message}\n`);
  process.stdout.write(`${report.errorCount} lỗi, ${report.warningCount} cảnh báo\n`);
  return report.errorCount ? 1 : 0;
}

module.exports = { parseArgs, collect, readPage, resolve, check };
if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (err) {
    process.stderr.write(`site-check: ${err.message}\n`);
    process.exitCode = 2;
  }
}
