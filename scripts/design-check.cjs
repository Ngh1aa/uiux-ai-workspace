#!/usr/bin/env node
/**
 * Cổng soát một lệnh: chạy static-check, flow-check, taste-check và check-brand với đúng cỡ màn
 * của loại sản phẩm, rồi ghi kết luận từng lớp là PASS, FAIL hoặc UNKNOWN. Loại web từ hai trang trở lên
 * chạy thêm site-check (liên kết, menu, footer, CSS chung giữa các trang). DESIGN-NOTES.md có bảng vai trò người dùng thì
 * chạy role-check (đường đi của từng vai trò có thật không). Loại web còn bấm thử thật bằng
 * landing-flow (menu, Back, form có data-flow-form, giảm chuyển động); loại app và desktop bấm thử bằng app-flow
 * (mỗi nút và liên kết có tác dụng, bước xác nhận, đường vào từng màn, Back). Không có Playwright thì lớp này UNKNOWN.
 *
 * Dùng:
 *   node scripts/design-check.cjs <trang.html> [...] [tuỳ chọn]
 *
 * Tuỳ chọn:
 *   --kind app|web|desktop   app (mặc định): 390 và 1280 px
 *                            web: 390, 768, 1280, 1440 px và reflow 320 px
 *                            desktop: 1024, 1280, 1440 px, cao 900, bố cục strict
 *   --strict                 coi cảnh báo bố cục là lỗi (desktop đã bật sẵn; dùng cho artboard)
 *   --style <bộ gu>          bật luật phong cách của một bộ gu (foundations/styles/), ví dụ toi-gian.
 *                            Không có thì chỉ soát chuẩn chất lượng của TASTE.md, đúng với mọi phong cách
 *   --style-source <chữ>     phong cách lấy từ đâu (brief, link mẫu...). Không ghi ở đây, không có --style và
 *                            DESIGN-NOTES.md cạnh trang cũng chưa ghi thì soát thêm dấu hiệu mặc định kiểu AI
 *                            (CRAFT.md mục 2), chỉ là cảnh báo và hiện ngay ở dòng kết luận
 *   --brand <brand.css>      mặc định: brand.css nằm cạnh trang đầu tiên, nếu có
 *   --mode prototype|gallery chuyển cho flow-check
 *   --root <thư mục>         gốc phục vụ file cho taste-check (mặc định: thư mục hiện tại, hoặc thư
 *                            mục chứa các trang khi chúng nằm ngoài thư mục hiện tại)
 *   --out <thư mục>          nơi ghi ảnh và JSON (mặc định qa/ cạnh trang đầu tiên)
 *   --skip-render            không chạy taste-check; lớp render ghi UNKNOWN
 *   --quiet                  chỉ in bảng kết luận; chi tiết nằm trong các file JSON
 *
 * Kết luận:
 *   FAIL          có lớp báo lỗi. Thoát 1.
 *   UNKNOWN       không lỗi, nhưng có lớp bắt buộc chưa chạy được (render, brand). Thoát 2.
 *   CHECKER_PASS  các lớp tự động không còn lỗi. Thoát 0. Lớp không bắt buộc chưa chạy (axe, brand.css, vai trò, hành vi)
 *                 được nêu ngay sau kết luận: "CHECKER_PASS, thiếu: axe". Trong JSON là mảng gaps.
 *
 * CHECKER_PASS chưa phải "Đạt". Còn ba việc lệnh này không làm thay: mở từng ảnh ra nhìn và đối chiếu
 * TASTE.md, bấm thử luồng riêng của sản phẩm theo FLOW.md (lớp hành vi ở đây chỉ bấm luồng chung), và chủ repo
 * xem ảnh để chấm phần nhìn.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findPython } = require('./doctor.cjs');
const roleCheck = require('./role-check.cjs');
const { checkStyle, GENERIC_RULES } = require('../skills_UIUX/ui-craft-and-visual-qa/scripts/style-rules.cjs');

const REPO = path.resolve(__dirname, '..');
const QA = path.join(REPO, 'skills_UIUX', 'ui-craft-and-visual-qa', 'scripts');
const KINDS = {
  app: { widths: [390, 1280], args: [] },
  web: { widths: [390, 768, 1280, 1440], args: ['--reflow'] },
  desktop: { widths: [1024, 1280, 1440], args: ['--height', '900', '--layout', 'strict'] },
};

function parseArgs(argv) {
  const opts = { pages: [], kind: 'app', strict: false, style: '', styleSource: '', brand: '', mode: '', root: '', out: '', skipRender: false, quiet: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`thiếu giá trị cho ${arg}`);
      i += 1;
      return argv[i];
    };
    if (arg === '--kind') opts.kind = next();
    else if (arg === '--strict') opts.strict = true;
    else if (arg === '--style') opts.style = next();
    else if (arg === '--style-source') opts.styleSource = next().trim();
    else if (arg === '--brand') opts.brand = next();
    else if (arg === '--mode') opts.mode = next();
    else if (arg === '--root') opts.root = next();
    else if (arg === '--out') opts.out = next();
    else if (arg === '--skip-render') opts.skipRender = true;
    else if (arg === '--quiet') opts.quiet = true;
    else if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg.startsWith('--')) throw new Error(`không hiểu tuỳ chọn ${arg}`);
    else opts.pages.push(arg);
  }
  if (!KINDS[opts.kind]) throw new Error(`--kind phải là ${Object.keys(KINDS).join(', ')}`);
  checkStyle(opts.style);
  if (opts.mode && !['prototype', 'gallery'].includes(opts.mode)) throw new Error('--mode phải là prototype hoặc gallery');
  return opts;
}

/** Tham số taste-check cho một loại sản phẩm. */
function renderArgs(kind, strict) {
  const spec = KINDS[kind];
  const args = spec.widths.flatMap((width) => ['--width', String(width)]).concat(spec.args);
  if (strict && !args.includes('--layout')) args.push('--layout', 'strict');
  return args;
}

function filePart(page) {
  const cut = page.search(/[?#]/);
  return path.resolve(cut >= 0 ? page.slice(0, cut) : page);
}

function inside(dir, file) {
  const rel = path.relative(dir, file);
  return !rel.startsWith('..') && !path.isAbsolute(rel);
}

/** Gốc phục vụ file: thư mục hiện tại khi chứa mọi trang, không thì thư mục chung của các trang. */
function defaultRoot(files, cwd = process.cwd()) {
  if (files.every((file) => inside(cwd, file))) return cwd;
  let root = path.dirname(files[0]);
  while (!files.every((file) => inside(root, file))) {
    const parent = path.dirname(root);
    if (parent === root) break;
    root = parent;
  }
  return root;
}

/**
 * Kết luận chung từ các lớp bắt buộc. Lớp hành vi chỉ bắt buộc khi landing-flow hoặc app-flow chạy được;
 * không chạy được (thiếu Playwright, --skip-render, trang gallery) thì in UNKNOWN riêng, không nâng kết luận.
 */
function verdict(layers) {
  const required = layers.filter((layer) => layer.required);
  if (required.some((layer) => layer.status === 'FAIL')) return 'FAIL';
  if (required.some((layer) => layer.status === 'UNKNOWN')) return 'UNKNOWN';
  return 'CHECKER_PASS';
}

/**
 * Nguồn phong cách đã ghi: --style, --style-source, hoặc dòng "Phong cách lấy từ" / "Nguồn phong cách" trong
 * DESIGN-NOTES.md. Chữ gợi ý của khung (bắt đầu bằng "(" hoặc "<") và "tự đề xuất" không tính là đã có nguồn.
 */
function styleSource(opts, dir) {
  if (opts.style) return `bộ gu ${opts.style}`;
  if (opts.styleSource) return opts.styleSource;
  const notes = path.join(dir, 'DESIGN-NOTES.md');
  if (!fs.existsSync(notes)) return '';
  for (const m of fs.readFileSync(notes, 'utf8').matchAll(/^[ \t]*(?:[-*][ \t]*)?(?:Phong cách lấy từ|Nguồn phong cách)[ \t]*:[ \t]*(.*)$/gmi)) {
    const value = m[1].trim();
    if (value && !/^[(<]/.test(value) && !/^tự đề xuất/i.test(value)) return value;
  }
  return '';
}

/** Lớp không bắt buộc chưa chạy được, để nêu ngay ở dòng kết luận. */
function gaps(layers) {
  const list = [];
  for (const layer of layers) {
    if (layer.axe && layer.axe !== 'RUN') list.push('axe');
    if (layer.required || layer.status !== 'UNKNOWN') continue;
    list.push(/^Thương hiệu/.test(layer.name) ? 'brand.css' : /^Vai trò/.test(layer.name) ? 'vai trò người dùng' : 'bấm thử hành vi');
  }
  return list;
}

/** Các luật mặc định vô thức đã báo, mỗi luật một lần. */
function genericSigns(staticData, renderData) {
  const items = [
    ...((staticData && staticData.results) || []).flatMap((r) => r.warnings),
    ...((renderData && renderData.results) || []).flatMap((r) => r.screens.flatMap((s) => [...s.errors, ...s.warnings])),
  ].filter((item) => GENERIC_RULES.has(item.rule));
  return [...new Map(items.map((item) => [item.rule, item])).values()];
}

function run(command, args, quiet) {
  const res = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, PYTHONUTF8: '1' } });
  if (!quiet) {
    if (res.stdout) process.stdout.write(res.stdout);
    if (res.stderr) process.stderr.write(res.stderr);
  }
  return res;
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function count(items, key) {
  return (items || []).reduce((total, item) => total + ((item[key] || []).length), 0);
}

function check(opts) {
  const files = opts.pages.map(filePart);
  const missing = files.filter((file) => !fs.existsSync(file));
  if (missing.length) throw new Error(`không có file ${missing.join(', ')}`);
  const out = path.resolve(opts.out || path.join(path.dirname(files[0]), 'qa'));
  const root = path.resolve(opts.root || defaultRoot(files));
  fs.mkdirSync(out, { recursive: true });
  const section = (title) => { if (!opts.quiet) process.stdout.write(`\n=== ${title} ===\n`); };
  const layers = [];
  const source = styleSource(opts, path.dirname(files[0]));
  const generic = source ? [] : ['--generic'];

  section('static-check (nguồn HTML/CSS)');
  const staticJson = path.join(out, 'static.json');
  fs.rmSync(staticJson, { force: true });
  const staticRun = run(process.execPath, [path.join(QA, 'static-check.cjs'), ...files, ...(opts.style ? ['--style', opts.style] : []), ...generic, '--json', staticJson], opts.quiet);
  const staticData = readJson(staticJson);
  layers.push({ name: 'Nguồn (static-check)', required: true, evidence: staticJson,
    status: !staticData ? 'UNKNOWN' : staticRun.status === 0 ? 'PASS' : 'FAIL',
    errors: staticData ? staticData.errorCount : null, warnings: staticData ? count(staticData.results, 'warnings') : null });

  section('flow-check (hợp đồng luồng trong nguồn)');
  const flowJson = path.join(out, 'flow-source.json');
  fs.rmSync(flowJson, { force: true });
  const flowRun = run(process.execPath, [path.join(QA, 'flow-check.cjs'), ...files, ...(opts.mode ? ['--mode', opts.mode] : []), ...(opts.style ? ['--style', opts.style] : []), '--json', flowJson], opts.quiet);
  const flowData = readJson(flowJson);
  layers.push({ name: 'Luồng trong nguồn (flow-check)', required: true, evidence: flowJson,
    status: !flowData ? 'UNKNOWN' : flowRun.status === 0 ? 'PASS' : 'FAIL',
    errors: flowData ? flowData.errorCount : null, warnings: flowData ? flowData.warningCount : null });

  const renderJson = path.join(out, 'render.json');
  fs.rmSync(renderJson, { force: true });
  let shots = [];
  let renderData = null;
  if (opts.skipRender) {
    layers.push({ name: 'Render (taste-check)', required: true, status: 'UNKNOWN', errors: null, warnings: null, note: 'bỏ qua theo --skip-render' });
  } else {
    section(`taste-check (render, loại ${opts.kind})`);
    const started = Date.now();
    const renderRun = run(process.execPath, [path.join(QA, 'taste-check.cjs'), ...opts.pages, '--root', root,
      ...renderArgs(opts.kind, opts.strict), ...(opts.style ? ['--style', opts.style] : []), ...generic, '--screenshot', out, '--json', renderJson], opts.quiet);
    renderData = readJson(renderJson);
    // Ảnh của lượt này, không lấy ảnh cũ còn sót trong thư mục làm bằng chứng.
    shots = fs.readdirSync(out).filter((name) => /\.(png|jpe?g)$/i.test(name) && fs.statSync(path.join(out, name)).mtimeMs >= started - 1000).sort();
    layers.push({ name: 'Render (taste-check)', required: true, evidence: renderJson, axe: renderData ? renderData.axe : null,
      status: !renderData || ![0, 1].includes(renderRun.status) ? 'UNKNOWN' : renderRun.status === 0 ? 'PASS' : 'FAIL',
      errors: renderData ? renderData.errorCount : null, warnings: renderData ? renderData.warningCount : null,
      note: !renderData ? 'không chạy được; xem node scripts/doctor.cjs' : renderData.axe === 'RUN' ? 'axe đã chạy' : 'axe chưa chạy: khả năng tiếp cận chưa soát tự động' });
  }

  const brand = opts.brand ? path.resolve(opts.brand) : path.join(path.dirname(files[0]), 'brand.css');
  if (!fs.existsSync(brand) && opts.brand) throw new Error(`không có file ${opts.brand}`);
  if (!fs.existsSync(brand)) {
    layers.push({ name: 'Thương hiệu (check-brand)', required: false, status: 'UNKNOWN', errors: null, warnings: null,
      note: 'không có brand.css cạnh trang: chưa soát lớp thương hiệu; dùng --brand <file> nếu token nằm chỗ khác' });
  } else {
    section('check-brand (lớp thương hiệu)');
    const python = findPython();
    if (!python) {
      layers.push({ name: 'Thương hiệu (check-brand)', required: true, status: 'UNKNOWN', errors: null, warnings: null, note: 'không có Python chạy được; xem node scripts/doctor.cjs' });
    } else {
      const res = run(python.command[0], [...python.command.slice(1), '-X', 'utf8', path.join(REPO, 'design-system', 'scripts', 'check-brand.py'), brand], opts.quiet);
      const text = res.stdout || '';
      layers.push({ name: 'Thương hiệu (check-brand)', required: true, evidence: brand,
        status: res.status === 0 ? 'PASS' : res.status === 1 ? 'FAIL' : 'UNKNOWN',
        errors: (text.match(/^ {2}lỗi /gm) || []).length, warnings: (text.match(/^ {2}cảnh báo /gm) || []).length });
    }
  }

  if (opts.kind === 'web' && new Set(files).size >= 2) {
    section('site-check (liên trang)');
    const siteJson = path.join(out, 'site.json');
    fs.rmSync(siteJson, { force: true });
    const siteRun = run(process.execPath, [path.join(REPO, 'scripts', 'site-check.cjs'), ...new Set(files), '--json', siteJson], opts.quiet);
    const siteData = readJson(siteJson);
    layers.push({ name: 'Liên trang (site-check)', required: true, evidence: siteJson,
      status: !siteData ? 'UNKNOWN' : siteRun.status === 0 ? 'PASS' : 'FAIL',
      errors: siteData ? siteData.errorCount : null, warnings: siteData ? siteData.warningCount : null });
  }

  if (opts.kind !== 'web' && !opts.skipRender) {
    section('app-flow (bấm thử trong trình duyệt)');
    const appJson = path.join(out, 'app-flow.json');
    fs.rmSync(appJson, { force: true });
    const res = run(process.execPath, [path.join(REPO, 'scripts', 'app-flow.cjs'), ...new Set(files), '--width', opts.kind === 'desktop' ? '1280' : '390', '--json', appJson], opts.quiet);
    const data = readJson(appJson);
    const ran = data && data.status !== 'UNKNOWN';
    layers.push({ name: 'Hành vi (app-flow)', required: !!ran, evidence: appJson,
      status: !data ? 'UNKNOWN' : data.status,
      errors: data ? data.results.filter((r) => r.status === 'FAIL').length : null, warnings: data ? data.results.filter((r) => r.status === 'UNKNOWN').length : null,
      note: !data ? `không chạy được (mã ${res.status})` : !ran ? data.note : 'mỗi nút và liên kết bấm có tác dụng, bước xác nhận, đường vào từng màn, Back; nghiệp vụ (tổng tiền, đúng đối tượng) vẫn bấm theo FLOW.md' });
  } else if (opts.kind === 'web' && !opts.skipRender) {
    section('landing-flow (bấm thử trong trình duyệt)');
    const flowJson2 = path.join(out, 'landing-flow.json');
    fs.rmSync(flowJson2, { force: true });
    const res = run(process.execPath, [path.join(REPO, 'scripts', 'landing-flow.cjs'), ...new Set(files), '--width', '390', '--width', '1440', '--json', flowJson2], opts.quiet);
    const data = readJson(flowJson2);
    const ran = data && data.status !== 'UNKNOWN';
    layers.push({ name: 'Hành vi (landing-flow)', required: !!ran, evidence: flowJson2,
      status: !data ? 'UNKNOWN' : data.status,
      errors: data ? data.results.filter((r) => r.status === 'FAIL').length : null, warnings: data ? data.results.filter((r) => r.status === 'UNKNOWN').length : null,
      note: !data ? `không chạy được (mã ${res.status})` : !ran ? data.note : 'menu, Back, form data-flow-form, giảm chuyển động; luồng riêng của sản phẩm vẫn phải bấm theo FLOW.md' });
  } else {
    layers.push({ name: 'Hành vi (bấm thử theo FLOW.md)', required: false, status: 'UNKNOWN', errors: null, warnings: null,
      note: 'công cụ này không bấm luồng; ghi PASS/FAIL sau khi chạy kịch bản trình duyệt' });
  }

  section('role-check (đường đi của từng vai trò)');
  const roles = roleCheck.check([...new Set(files)], path.join(path.dirname(files[0]), 'DESIGN-NOTES.md'));
  const roleJson = path.join(out, 'roles.json');
  fs.writeFileSync(roleJson, `${JSON.stringify(roles, null, 2)}\n`);
  if (!opts.quiet) for (const item of [...roles.errors, ...roles.warnings]) process.stdout.write(`  ${item.rule}: ${item.message}\n`);
  layers.push({ name: 'Vai trò người dùng (role-check)', required: roles.status !== 'UNKNOWN', evidence: roleJson, status: roles.status,
    errors: roles.status === 'UNKNOWN' ? null : roles.errors.length, warnings: roles.status === 'UNKNOWN' ? null : roles.warnings.length,
    note: roles.note || 'đường đi có thật; vẫn phải đi thử trong vai (workflows/user-roles.md mục 3)' });

  let signs = [];
  if (!source) {
    signs = genericSigns(staticData, renderData);
    layers.push({ name: 'Dấu hiệu mặc định (CRAFT mục 2)', required: false, status: signs.length ? 'WARN' : 'PASS', errors: 0, warnings: signs.length,
      note: signs.length ? signs.map((s) => s.rule).join(', ') : 'chưa ghi nguồn phong cách; không thấy dấu hiệu nào đo được' });
  }

  const report = { schema_version: 1, kind: opts.kind, style: opts.style || 'chuẩn chất lượng', pages: opts.pages, root, out, style_source: source || null, verdict: verdict(layers), gaps: gaps(layers),
    generic_signs: signs, layers,
    screenshots: shots, checked_at: new Date().toISOString() };
  fs.writeFileSync(path.join(out, 'design-check.json'), `${JSON.stringify(report, null, 2)}\n`);
  return report;
}

function print(report) {
  process.stdout.write('\n=== Kết luận design-check ===\n');
  for (const layer of report.layers) {
    const counts = layer.errors === null ? '' : `${layer.errors} lỗi, ${layer.warnings} cảnh báo`;
    process.stdout.write(`  ${layer.status.padEnd(8)} ${layer.name.padEnd(34)} ${[counts, layer.note].filter(Boolean).join('; ')}\n`);
  }
  const rel = (file) => {
    const text = path.relative(process.cwd(), file) || '.';
    return (text.startsWith('..') ? file : text).split(path.sep).join('/');
  };
  const extra = report.verdict === 'FAIL' ? [] : [report.gaps.length ? `thiếu: ${report.gaps.join(', ')}` : '',
    report.generic_signs.length ? `còn ${report.generic_signs.length} dấu hiệu mặc định kiểu AI` : ''].filter(Boolean);
  process.stdout.write(`\n${report.verdict + (extra.length ? `, ${extra.join('; ')}` : '')}  (chi tiết: ${rel(path.join(report.out, 'design-check.json'))})\n`);
  if (report.verdict === 'FAIL') process.stdout.write('Sửa lỗi ở đúng tầng gây lỗi rồi chạy lại.\n');
  if (report.verdict === 'UNKNOWN') process.stdout.write('Có lớp chưa chạy được: không kết luận Đạt. Chạy node scripts/doctor.cjs.\n');
  if (report.generic_signs.length) {
    process.stdout.write('Chưa ghi nguồn phong cách và trang có dấu hiệu mặc định:\n');
    for (const sign of report.generic_signs) process.stdout.write(`  - ${sign.message}\n`);
    process.stdout.write('  Sửa, hoặc nếu brief hay mẫu chọn như vậy thì ghi "Phong cách lấy từ:" trong DESIGN-NOTES.md (hay --style-source).\n');
  }
  if (report.verdict === 'CHECKER_PASS') {
    process.stdout.write('Checker không còn lỗi. Chưa phải "Đạt", còn:\n');
    process.stdout.write(`  1. Mở ${report.screenshots.length} ảnh trong ${rel(report.out)} và đối chiếu TASTE.md; từng cảnh báo đã sửa hoặc có lý do giữ.\n`);
    process.stdout.write(report.layers.some((l) => /^Hành vi \((?:landing|app)-flow\)/.test(l.name) && l.status === 'PASS')
      ? '  2. Luồng chung đã bấm thử; đi hết đường của từng vai trò và luồng riêng của sản phẩm (giỏ hàng, đặt lịch...) theo FLOW.md.\n'
      : '  2. Bấm thử luồng theo FLOW.md, ghi PASS/FAIL/UNKNOWN từng điều.\n');
    process.stdout.write('  3. Phần nhìn ghi CHƯA DUYỆT tới khi chủ repo xem ảnh; không tự chấm đẹp.\n');
  }
}

function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help || !opts.pages.length) {
    process.stdout.write(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*?/, '').replace(/^ \* ?/gm, ''));
    return opts.help ? 0 : 2;
  }
  const report = check(opts);
  print(report);
  return { FAIL: 1, UNKNOWN: 2, CHECKER_PASS: 0 }[report.verdict];
}

module.exports = { KINDS, parseArgs, renderArgs, defaultRoot, verdict, gaps, styleSource, check };
if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (err) {
    process.stderr.write(`design-check: ${err.message}\n`);
    process.exitCode = 2;
  }
}
