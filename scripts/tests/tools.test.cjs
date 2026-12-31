'use strict';
/* Test cho doctor.cjs, new-project.cjs và design-check.cjs. Không cần trình duyệt:
 * lớp render được thử bằng --skip-render, nên chạy được ở job foundation. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const doctor = require('../doctor.cjs');
const project = require('../new-project.cjs');
const gate = require('../design-check.cjs');

function tmp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-tools-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('doctor: thư mục công cụ theo UIUX_TOOLS, mặc định trong thư mục nhà', () => {
  assert.equal(doctor.toolsDir({ UIUX_TOOLS: path.join(os.tmpdir(), 'x') }), path.join(os.tmpdir(), 'x'));
  assert.equal(doctor.toolsDir({}), path.join(os.homedir(), '.uiux-tools'));
});

test('doctor: so phiên bản', () => {
  assert.deepEqual(doctor.parseVersion('Python 3.12.10'), [3, 12, 10]);
  assert.equal(doctor.parseVersion('không có số'), null);
  assert.equal(doctor.atLeast([3, 12, 10], [3, 10]), true);
  assert.equal(doctor.atLeast([3, 9, 9], [3, 10]), false);
  assert.equal(doctor.atLeast([4, 0, 0], [3, 10]), true);
});

test('doctor: bỏ qua lệnh Python bị chặn hoặc quá cũ, lấy lệnh đầu tiên chạy được', () => {
  const run = (command, args) => {
    if (command === 'python3') throw new Error('bị chính sách máy chặn');
    if (command === 'python') return { status: 1, stdout: '', stderr: 'blocked' };
    if (command === 'old') return { status: 0, stdout: 'Python 3.8.1' };
    if (command === 'py') return { status: 0, stdout: '', stderr: `Python 3.12.10 ${args.join(' ')}` };
    return { status: 1 };
  };
  const found = doctor.findPython([['python3'], ['python'], ['old'], ['py', '-3']], run);
  assert.deepEqual(found, { command: ['py', '-3'], version: '3.12.10' });
  assert.equal(doctor.findPython([['python3'], ['python']], run), null);
});

test('doctor: Windows thử thêm py -3; UIUX_PYTHON đứng đầu', () => {
  const list = doctor.pythonCandidates({ UIUX_PYTHON: 'C:/py/python.exe' }, 'win32');
  assert.deepEqual(list[0], ['C:/py/python.exe']);
  assert.ok(list.some((c) => c[0] === 'py' && c[1] === '-3'));
  assert.ok(!doctor.pythonCandidates({}, 'linux').some((c) => c[0] === 'py'));
});

test('new-project: mọi loại tạo trang mà CSS đều nằm trong thư mục dự án', (t) => {
  const dir = tmp(t);
  const kinds = Object.keys(project.KINDS);
  const result = project.create(dir, kinds);
  assert.deepEqual(result.pages, kinds.map((kind) => project.KINDS[kind].out || `${kind}.html`));
  for (const page of result.pages) {
    const html = fs.readFileSync(path.join(dir, page), 'utf8');
    const hrefs = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(hrefs.length >= 5, `${page} thiếu CSS`);
    for (const href of hrefs) {
      assert.ok(!href.startsWith('..'), `${page} còn trỏ ra ngoài: ${href}`);
      assert.ok(fs.existsSync(path.join(dir, href)), `${page} trỏ tới file không có: ${href}`);
    }
  }
  const fonts = fs.readFileSync(path.join(dir, 'ds/fonts/fonts.css'), 'utf8');
  for (const m of fonts.matchAll(/url\("\.\/([^"]+)"\)/g)) assert.ok(fs.existsSync(path.join(dir, 'ds/fonts', m[1])), m[1]);
  assert.ok(fs.existsSync(path.join(dir, 'ds/fonts/OFL.txt')), 'font phải đi kèm giấy phép OFL');
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'ds/SOURCE.json'), 'utf8')).repo, ROOT.split(path.sep).join('/'));
});

test('new-project: ghi chú giao lấy mẫu từ CRAFT.md và FLOW.md, brief trỏ về repo', (t) => {
  const dir = tmp(t);
  project.create(dir, ['mobile']);
  const notes = fs.readFileSync(path.join(dir, 'DESIGN-NOTES.md'), 'utf8');
  assert.ok(notes.includes(project.textBlock('CRAFT.md')));
  assert.ok(notes.includes(project.textBlock('FLOW.md')));
  assert.match(notes, /Nguồn phong cách/);
  assert.match(notes, /Chưa kiểm:/);
  assert.match(notes, /`CHƯA DUYỆT`/);
  const brief = fs.readFileSync(path.join(dir, 'BRAND-BRIEF.md'), 'utf8');
  const links = [...brief.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)].map((m) => decodeURI(m[1]));
  assert.ok(links.length > 3);
  for (const link of links) assert.ok(fs.existsSync(link), `link trong brief không tồn tại: ${link}`);
});

test('new-project: không ghi đè khi chưa có --force; báo loại không có', (t) => {
  const dir = tmp(t);
  project.create(dir, ['web']);
  fs.writeFileSync(path.join(dir, 'brand.css'), '/* của khách */');
  assert.throws(() => project.create(dir, ['web']), /đã có sẵn.*--force/);
  assert.equal(fs.readFileSync(path.join(dir, 'brand.css'), 'utf8'), '/* của khách */');
  project.create(dir, ['web'], { force: true });
  assert.notEqual(fs.readFileSync(path.join(dir, 'brand.css'), 'utf8'), '/* của khách */');
  assert.throws(() => project.parseArgs(['x', '--kind', 'tv']), /không có loại tv/);
  assert.throws(() => project.create(dir, []), /thiếu --kind/);
});

test('new-project: dừng khi starter có đường dẫn ra ngoài mà chưa được đổi', () => {
  assert.throws(() => project.rewritePage('<link rel="stylesheet" href="../moi/x.css">'), /trỏ ra ngoài/);
  assert.equal(project.rewritePage('<link href="../generated/tokens.css">'), '<link href="ds/tokens.css">');
});

test('design-check: cỡ màn theo loại sản phẩm khớp WORKFLOWS mục 4', () => {
  assert.deepEqual(gate.renderArgs('app', false), ['--width', '390', '--width', '1280']);
  assert.deepEqual(gate.renderArgs('app', true), ['--width', '390', '--width', '1280', '--layout', 'strict']);
  assert.deepEqual(gate.renderArgs('web', false), ['--width', '390', '--width', '768', '--width', '1280', '--width', '1440', '--reflow']);
  const desktop = gate.renderArgs('desktop', true);
  assert.equal(desktop.filter((a) => a === '--layout').length, 1);
  assert.ok(desktop.includes('strict') && desktop.includes('900'));
  assert.throws(() => gate.parseArgs(['a.html', '--kind', 'tv']), /--kind/);
});

test('design-check: lỗi thắng UNKNOWN, UNKNOWN chặn PASS, lớp hành vi không nâng kết luận', () => {
  const layer = (status, required = true) => ({ status, required });
  assert.equal(gate.verdict([layer('PASS'), layer('FAIL'), layer('UNKNOWN')]), 'FAIL');
  assert.equal(gate.verdict([layer('PASS'), layer('UNKNOWN')]), 'UNKNOWN');
  assert.equal(gate.verdict([layer('PASS'), layer('UNKNOWN', false)]), 'CHECKER_PASS');
  assert.equal(gate.verdict([layer('PASS'), layer('FAIL', false)]), 'CHECKER_PASS');
});

test('design-check: gốc phục vụ là thư mục hiện tại, hoặc thư mục chung khi trang nằm ngoài', () => {
  const cwd = path.resolve('/work/repo');
  assert.equal(gate.defaultRoot([path.join(cwd, 'a/x.html')], cwd), cwd);
  const out = [path.resolve('/else/p/a/x.html'), path.resolve('/else/p/b/y.html')];
  assert.equal(gate.defaultRoot(out, cwd), path.resolve('/else/p'));
});

function runGate(args) {
  return spawnSync(process.execPath, [path.join(ROOT, 'scripts/design-check.cjs'), ...args], { encoding: 'utf8' });
}

test('design-check: chưa render thì kết luận UNKNOWN, không bao giờ CHECKER_PASS', (t) => {
  const dir = tmp(t);
  project.create(dir, ['mobile']);
  fs.rmSync(path.join(dir, 'brand.css'));
  const res = runGate([path.join(dir, 'mobile.html'), '--skip-render', '--quiet']);
  assert.equal(res.status, 2, res.stdout + res.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'qa/design-check.json'), 'utf8'));
  assert.equal(report.verdict, 'UNKNOWN');
  const byName = Object.fromEntries(report.layers.map((l) => [l.name.split(' (')[0], l.status]));
  assert.equal(byName['Nguồn'], 'PASS');
  assert.equal(byName['Luồng trong nguồn'], 'PASS');
  assert.equal(byName['Render'], 'UNKNOWN');
  assert.equal(byName['Hành vi'], 'UNKNOWN');
  assert.doesNotMatch(res.stdout, /CHECKER_PASS/);
});

test('design-check: không có brand.css thì ghi rõ lớp thương hiệu chưa soát, không bỏ qua im lặng', (t) => {
  const dir = tmp(t);
  project.create(dir, ['mobile']);
  fs.rmSync(path.join(dir, 'brand.css'));
  runGate([path.join(dir, 'mobile.html'), '--skip-render', '--quiet']);
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'qa/design-check.json'), 'utf8'));
  const brand = report.layers.find((l) => l.name.startsWith('Thương hiệu'));
  assert.ok(brand, 'phải có lớp thương hiệu trong báo cáo');
  assert.equal(brand.status, 'UNKNOWN');
  assert.match(brand.note, /không có brand\.css/);
});

test('design-check: lỗi nguồn làm kết luận FAIL dù chưa render', (t) => {
  const dir = tmp(t);
  const page = path.join(dir, 'page.html');
  fs.writeFileSync(page, '<!doctype html><html lang="vi"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Thử</title></head><body><main><h1>Lịch</h1><p>Toán · Văn · Anh</p><a href="#">Đặt lịch</a></main></body></html>');
  const res = runGate([page, '--skip-render', '--quiet']);
  assert.equal(res.status, 1, res.stdout + res.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'qa/design-check.json'), 'utf8'));
  assert.equal(report.verdict, 'FAIL');
  assert.ok(report.layers.filter((l) => l.status === 'FAIL').length >= 1);
  assert.equal(runGate([path.join(dir, 'khong-co.html')]).status, 2);
});

test('link-claude-code: skill trỏ tới file có thật, không ghi đè hay xoá skill của người khác', (t) => {
  const claude = require('../link-claude-code.cjs');
  const dir = tmp(t);
  const file = claude.link(dir);
  const text = fs.readFileSync(file, 'utf8');
  assert.match(text, /^---\nname: uiux-workspace\ndescription: .+\n---\n/);
  assert.doesNotMatch(text, /\{\{REPO\}\}/);
  const paths = [...text.matchAll(/`(?:node )?([^`\s]+\.(?:md|cjs))/g)].map((m) => m[1]).filter((p) => path.isAbsolute(p));
  assert.ok(paths.length >= 5);
  for (const p of paths) assert.ok(fs.existsSync(p), `skill trỏ tới file không có: ${p}`);
  claude.link(dir);
  fs.writeFileSync(file, '---\nname: uiux-workspace\n---\ncủa người khác');
  assert.throws(() => claude.link(dir), /không do lệnh này sinh ra/);
  assert.throws(() => claude.remove(dir), /không do lệnh này sinh ra/);
  fs.writeFileSync(file, claude.render());
  assert.equal(claude.remove(dir), file);
  assert.equal(fs.existsSync(path.dirname(file)), false);
  assert.equal(claude.remove(dir), '');
});

const site = require('../site-check.cjs');

function sitePages(dir, pages) {
  const shell = (nav, body, foot = '<a href="lien-he.html">Liên hệ</a>') => `<!doctype html><html lang="vi"><head><title>${body.title}</title><link rel="stylesheet" href="site.css"></head><body>
    <header><nav>${nav}</nav></header><main><h1>${body.h1}</h1>${body.extra || ''}</main><footer>${foot}</footer></body></html>`;
  for (const [name, html] of Object.entries(pages(shell))) fs.writeFileSync(path.join(dir, name), html);
  return dir;
}
const NAV = '<a href="index.html">Trang chủ</a><a href="lop-hoc.html">Lớp học</a><a href="lien-he.html">Liên hệ</a>';
const rules = (report, key = 'errors') => report[key].map((item) => `${item.rule}@${item.page}`);

test('site-check: website đồng nhất, mọi liên kết tới trang thật thì không lỗi', (t) => {
  const dir = sitePages(tmp(t), (shell) => ({
    'index.html': shell(NAV.replace('href="index.html"', 'href="index.html" aria-current="page"'), { title: 'Đất Nung', h1: 'Ba tiếng, một khối đất' }),
    'lop-hoc.html': shell(NAV.replace('href="lop-hoc.html"', 'href="lop-hoc.html" aria-current="page"'), { title: 'Lớp học', h1: 'Lớp học', extra: '<section id="gia">Giá</section>' }),
    'lien-he.html': shell(NAV.replace('href="lien-he.html"', 'href="lien-he.html" aria-current="page"'), { title: 'Liên hệ', h1: 'Liên hệ', extra: '<a href="lop-hoc.html#gia">Xem giá</a>' }),
  }));
  const report = site.check(site.collect([dir]));
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, []);
  assert.equal(report.home, 'index.html');
});

test('site-check: bắt liên kết gãy, trang mồ côi, menu giữ chỗ và menu lệch giữa các trang', (t) => {
  const dir = sitePages(tmp(t), (shell) => ({
    'index.html': shell(NAV, { title: 'Đất Nung', h1: 'Đất Nung', extra: '<a href="gia.html">Giá</a><a href="lop-hoc.html#khong-co">Lịch</a>' }),
    'lop-hoc.html': shell('<a href="index.html">Trang chủ</a><a href="lop-hoc.html">Ba lớp</a><a href="#">Liên hệ</a>', { title: 'Ba lớp', h1: 'Ba lớp' }),
    'lien-he.html': shell(NAV, { title: 'Liên hệ', h1: 'Liên hệ' }, '<a href="index.html">Trang chủ</a>'),
    'tuyen-dung.html': shell(NAV, { title: 'Tuyển dụng', h1: 'Tuyển dụng' }),
  }));
  const report = site.check(site.collect([dir]));
  const got = rules(report);
  assert.ok(got.includes('link-broken@index.html'));
  assert.equal(got.filter((rule) => rule === 'link-broken@index.html').length, 2);
  assert.ok(got.includes('orphan-page@tuyen-dung.html'));
  assert.ok(got.includes('nav-placeholder@lop-hoc.html'));
  assert.ok(got.includes('nav-mismatch@lop-hoc.html'));
  assert.ok(got.includes('footer-mismatch@lien-he.html'));
  assert.ok(rules(report, 'warnings').includes('title-label@lop-hoc.html'));
  assert.ok(rules(report, 'warnings').includes('no-current@index.html'));
});

test('site-check: trang thiếu header, thiếu CSS chung hoặc tự khai font bị báo; một trang thì từ chối', (t) => {
  const dir = sitePages(tmp(t), (shell) => ({
    'index.html': shell(NAV, { title: 'Đất Nung', h1: 'Đất Nung' }),
    'lop-hoc.html': shell(NAV, { title: 'Lớp học', h1: 'Lớp học' }).replace('<link rel="stylesheet" href="site.css">', '<style>h1{font-family:"Lora",serif}</style>'),
    'lien-he.html': shell(NAV, { title: 'Liên hệ', h1: 'Liên hệ' }).replace(/<header>[\s\S]*<\/header>/, ''),
  }));
  const report = site.check(site.collect([dir]));
  assert.ok(rules(report).includes('css-mismatch@lop-hoc.html'));
  assert.ok(rules(report).includes('shell-missing@lien-he.html'));
  assert.ok(rules(report, 'warnings').includes('page-font@lop-hoc.html'));
  assert.throws(() => site.check([path.join(dir, 'index.html')]), /ít nhất hai trang/);
});

test('site-check: liên kết chọn sẵn mục không có ở trang đích và aria-current sai trang bị báo', (t) => {
  const pick = '<form><select name="lop"><option value="xoay">Bàn xoay</option><option value="ve">Vẽ lam</option></select></form>';
  const dir = sitePages(tmp(t), (shell) => ({
    'index.html': shell(NAV.replace('href="index.html"', 'href="index.html" aria-current="page"'), { title: 'Đất Nung', h1: 'Đất Nung' }),
    'lop-hoc.html': shell(NAV.replace('href="lien-he.html"', 'href="lien-he.html" aria-current="page"'), { title: 'Lớp học', h1: 'Lớp học',
      extra: '<a href="lien-he.html?lop=ve">Đặt lớp vẽ</a><a href="lien-he.html?lop=nan-tay">Đặt lớp nặn</a><a href="lien-he.html?nguon=trang-lop">Hỏi thêm</a>' }),
    'lien-he.html': shell(NAV.replace('href="lien-he.html"', 'href="lien-he.html" aria-current="page"'), { title: 'Liên hệ', h1: 'Liên hệ', extra: pick }),
  }));
  const report = site.check(site.collect([dir]));
  assert.deepEqual(rules(report), ['param-missing@lop-hoc.html', 'current-wrong@lop-hoc.html']);
  assert.match(report.errors[0].message, /nan-tay/);
});

test('design-check: loại web từ hai trang có thêm lớp liên trang', (t) => {
  const dir = sitePages(tmp(t), (shell) => ({
    'index.html': shell(NAV, { title: 'Đất Nung', h1: 'Đất Nung' }),
    'lop-hoc.html': shell(NAV, { title: 'Lớp học', h1: 'Lớp học' }),
    'lien-he.html': shell('<a href="index.html">Trang chủ</a>', { title: 'Liên hệ', h1: 'Liên hệ' }),
  }));
  fs.writeFileSync(path.join(dir, 'site.css'), 'body{margin:0}');
  const res = spawnSync(process.execPath, [path.join(ROOT, 'scripts/design-check.cjs'), ...['index.html', 'lop-hoc.html', 'lien-he.html'].map((name) => path.join(dir, name)), '--kind', 'web', '--skip-render', '--quiet'], { encoding: 'utf8' });
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'qa/design-check.json'), 'utf8'));
  const layer = report.layers.find((item) => item.name.startsWith('Liên trang'));
  assert.equal(layer.status, 'FAIL', res.stdout + res.stderr);
  assert.equal(report.verdict, 'FAIL');
});

test('new-project: loại website tạo index.html và mục sơ đồ trang', (t) => {
  const dir = path.join(tmp(t), 'web');
  const result = project.create(dir, ['website']);
  assert.deepEqual(result.pages, ['index.html']);
  assert.ok(fs.existsSync(path.join(dir, 'index.html')));
  const notes = fs.readFileSync(path.join(dir, 'DESIGN-NOTES.md'), 'utf8');
  assert.match(notes, /Sơ đồ trang|sơ đồ trang/);
  assert.match(notes, /website-system\.md/);
  assert.doesNotMatch(project.designNotes(['mobile']), /website-system\.md/);
});

test('design-check: mặc định soát chuẩn chất lượng; --style lạ thì dừng', (t) => {
  const dir = tmp(t);
  project.create(dir, ['mobile']);
  runGate([path.join(dir, 'mobile.html'), '--skip-render', '--quiet']);
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'qa/design-check.json'), 'utf8'));
  assert.equal(report.style, 'chuẩn chất lượng');
  const bad = runGate([path.join(dir, 'mobile.html'), '--skip-render', '--style', 'khong-co']);
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /--style/);
  runGate([path.join(dir, 'mobile.html'), '--skip-render', '--quiet', '--style', 'toi-gian']);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'qa/design-check.json'), 'utf8')).style, 'toi-gian');
});

const roleCheck = require('../role-check.cjs');
const ROLE_HEAD = '## 1a. Vai trò người dùng\n\n| Vai trò | Hoàn cảnh, thiết bị | Việc cần xong | Lo gì khi bấm | Cần thấy gì để yên tâm | Đường đi | Nguồn |\n|---|---|---|---|---|---|---|\n';
function roleSite(t, rows, pages = { 'index.html': '<a href="ban.html">Bàn</a>', 'ban.html': '<h2 id="gia">Giá</h2><a href="index.html">Về</a>' }) {
  const dir = tmp(t);
  for (const [name, body] of Object.entries(pages)) fs.writeFileSync(path.join(dir, name), body);
  fs.writeFileSync(path.join(dir, 'DESIGN-NOTES.md'), `# Ghi chú\n\n${ROLE_HEAD}${rows}\n\n## 2. Khác\n`);
  return roleCheck.check(Object.keys(pages).map((name) => path.join(dir, name)), path.join(dir, 'DESIGN-NOTES.md'));
}

test('role-check: đường đi có thật thì PASS; bảng trống hoặc không có ghi chú thì UNKNOWN', (t) => {
  const row = (who, walk) => `| ${who} | Tối, điện thoại | Biết giá | Phí phát sinh | Giá gồm gì | ${walk} | brief |\n`;
  const good = roleSite(t, row('Người mua lần đầu', 'index.html > ban.html#gia') + row('Khách cũ', '`ban.html` → index.html'));
  assert.equal(good.status, 'PASS');
  assert.deepEqual(good.warnings, []);
  assert.equal(roleSite(t, '| | | | | | | |\n').status, 'UNKNOWN');
  assert.equal(roleCheck.check(['x.html'], path.join(tmp(t), 'DESIGN-NOTES.md')).status, 'UNKNOWN');
});

test('role-check: báo trang không có, ngõ cụt, thiếu #id, vai trò điền dở và trang không ai dùng', (t) => {
  const rules = (result, key = 'errors') => result[key].map((i) => i.rule);
  const row = (walk, job = 'Biết giá') => `| Người mua | Tối | ${job} | Phí | Giá | ${walk} | brief |\n`;
  assert.deepEqual(rules(roleSite(t, row('index.html > thanh-toan.html'))), ['role-page-missing']);
  assert.deepEqual(rules(roleSite(t, row('index.html > ban.html#khong-co'))), ['role-page-missing']);
  const pages = { 'index.html': '<p>Không có liên kết</p>', 'ban.html': '<p>Bàn</p>' };
  assert.deepEqual(rules(roleSite(t, row('index.html > ban.html'), pages)), ['role-dead-end']);
  const half = rules(roleSite(t, row('index.html', '')), 'warnings');
  for (const rule of ['role-incomplete', 'role-too-short', 'page-no-role']) assert.ok(half.includes(rule), rule);
});

test('role-check: khung của new-project có bảng vai trò mà role-check đọc được', (t) => {
  const dir = path.join(tmp(t), 'web');
  project.create(dir, ['website']);
  const notes = fs.readFileSync(path.join(dir, 'DESIGN-NOTES.md'), 'utf8');
  assert.deepEqual(roleCheck.readRoles(notes), []);
  assert.match(notes, /workflows\/user-roles\.md/);
});

test('design-check: nêu lớp còn thiếu và đọc nguồn phong cách, bỏ qua chữ gợi ý của khung', (t) => {
  const layers = [
    { name: 'Render (taste-check)', required: true, status: 'PASS', axe: 'MISSING' },
    { name: 'Thương hiệu (check-brand)', required: false, status: 'UNKNOWN' },
    { name: 'Vai trò người dùng (role-check)', required: false, status: 'UNKNOWN' },
  ];
  assert.deepEqual(gate.gaps(layers), ['axe', 'brand.css', 'vai trò người dùng']);
  assert.equal(gate.verdict(layers), 'CHECKER_PASS');
  const dir = tmp(t);
  const notes = (text) => { fs.writeFileSync(path.join(dir, 'DESIGN-NOTES.md'), text); return gate.styleSource({ style: '', styleSource: '' }, dir); };
  assert.equal(notes('- Phong cách lấy từ: (brief, mẫu)\n'), '');
  assert.equal(notes('- Phong cách lấy từ: tự đề xuất\n'), '');
  assert.equal(notes('- Phong cách lấy từ: brief mục 3\n'), 'brief mục 3');
  assert.equal(gate.styleSource({ style: 'toi-gian', styleSource: '' }, dir), 'bộ gu toi-gian');
});
