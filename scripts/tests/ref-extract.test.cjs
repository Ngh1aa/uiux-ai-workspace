'use strict';
/* Test cho ref-extract.cjs: cần Playwright (job release-candidate). Trang mẫu tự viết có số đo biết trước và
 * vài lỗi chuẩn chất lượng cố ý; kiểm script đo đúng và nêu đủ chỗ phải sửa khi dựng lại. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ref = require('../ref-extract.cjs');

const PAGE = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mẫu</title>
<link rel="stylesheet" href="mau.css"></head><body>
<header><a class="logo" href="#">Mẫu</a></header>
<main>
  <section class="hero"><h1>Tiêu đề lớn của trang mẫu</h1><p class="lead">Một đoạn mô tả đủ dài để chiếm phần lớn số ký tự của trang mẫu này.</p>
    <a class="btn" href="#gia">Xem giá</a></section>
  <section id="gia" class="cols"><div class="card reveal"><h2>Gói một</h2><p>Mô tả gói một</p></div><div class="card reveal"><h2>Gói hai</h2><p>Mô tả gói hai</p></div>
    <div class="card reveal"><h2>Gói ba</h2><p class="tiny">Chữ quá nhỏ</p></div></section>
  <section class="pale"><p class="faint">Chữ nhạt trên nền trắng khó đọc</p></section>
</main>
<script>
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in'); }));
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
</script></body></html>`;
const CSS = `body { margin: 0; background: #101820; color: #f2f2f2; font: 400 18px/1.5 Georgia, serif; }
header { padding: 8px 40px; } .logo { font-size: 14px; }
.hero { min-height: 900px; padding: 80px 40px; } h1 { font: 700 72px/1.1 Georgia, serif; letter-spacing: -1.44px; margin: 0; }
.btn { display: inline-block; padding: 4px 12px; border-radius: 24px; background: #ff5a1f; color: #101820; font-size: 16px; transition: transform 300ms ease-out; }
.btn:hover { transform: scale(1.04); background: #ff7a45; }
.cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; padding: 80px 40px; }
.card { padding: 24px; border-radius: 16px; background: #1b2a38; box-shadow: 0 8px 24px rgba(0, 0, 0, .4); }
.reveal { opacity: 0; transform: translateY(40px); transition: opacity 800ms ease, transform 800ms ease; } .reveal.in { opacity: 1; transform: none; }
.tiny { font-size: 10px; } .pale { background: #ffffff; padding: 40px; } .faint { color: #cccccc; }
@keyframes float { from { transform: translateY(0); } to { transform: translateY(-8px); } }
@media (max-width: 600px) { .cols { grid-template-columns: 1fr; } h1 { font-size: 40px; } }`;

test('ref-extract: đo chữ, màu, hình khối, bố cục, chuyển động và nêu chỗ mẫu phạm chuẩn', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ref-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'mau.html'), PAGE);
  fs.writeFileSync(path.join(dir, 'mau.css'), CSS);
  const out = path.join(dir, 'qa');
  const report = await ref.extract(path.join(dir, 'mau.html'), [1440, 390], out);
  assert.equal(report.status, 'MEASURED');
  const [desk, phone] = report.views;

  assert.equal(desk.type.families[0].value, 'Georgia');
  const h1 = desk.type.scale.find((s) => s.tag === 'h1');
  assert.deepEqual([h1.size, h1.weight, h1.lineHeight, h1.tracking], [72, '700', 1.1, -0.02]);
  assert.equal(phone.type.scale.find((s) => s.tag === 'h1').size, 40);

  assert.equal(desk.color.backgrounds[0].value, '#101820');
  assert.equal(desk.color.text[0].value, '#f2f2f2');
  assert.match(desk.color.actions[0].value, /^#ff5a1f \/ chữ #101820 \/ bo 24px/);
  assert.ok(desk.shape.radii.some((r) => r.value === '16px' && r.n === 3));
  assert.ok(desk.shape.shadows.length === 1);

  assert.equal(desk.layout.gutterLeft, 40);
  assert.equal(desk.layout.sections.find((s) => s.el.includes('#gia')).columns, 3);
  assert.equal(phone.layout.sections.find((s) => s.el.includes('#gia')).columns, 1);

  assert.ok(desk.motion.transitions.some((x) => x.value.startsWith('transform 300ms')));
  const reveal = desk.motion.reveals.find((r) => r.value === 'opacity + transform');
  assert.equal(reveal.n, 3);
  assert.match(reveal.from, /opacity 0/);
  assert.deepEqual(desk.motion.keyframes.map((k) => k.name), ['float']);
  assert.ok(desk.motion.hover.some((h) => h.value === 'transform'));
  assert.equal(desk.motion.reducedMotionRule, false);

  const rules = report.fixes.map((f) => f.rule).join(' | ');
  for (const need of ['chữ ≥ 12 px', 'tương phản AA', 'vùng chạm ≥ 44 px', 'href="#"', 'giảm chuyển động']) assert.ok(rules.includes(need), `thiếu: ${need} trong ${rules}`);

  for (const name of ['ref.json', 'ref.md', 'ref-1440.png', 'ref-390.png']) assert.ok(fs.existsSync(path.join(out, name)), name);
  const md = fs.readFileSync(path.join(out, 'ref.md'), 'utf8');
  assert.match(md, /\| Họ chữ \| Georgia \(100%\)/);
  assert.match(md, /Chỗ mẫu phạm chuẩn chất lượng/);
});

test('ref-extract: đọc @keyframes, :hover và prefers-reduced-motion từ chữ CSS; tham số sai thì báo', () => {
  const css = ref.readCss('/* x */ @keyframes spin { to { transform: rotate(1turn) } } a:hover, .b:hover { color: red; opacity: .8 } @media (prefers-reduced-motion: reduce) { * { animation: none } }');
  assert.deepEqual(css.keyframes.map((k) => k.name), ['spin']);
  assert.deepEqual(css.hover.map((h) => h.value).sort(), ['color', 'opacity']);
  assert.equal(css.reducedMotionRule, true);
  assert.throws(() => ref.parseArgs(['a.html', 'b.html']), /một trang mẫu/);
  assert.throws(() => ref.parseArgs(['a.html', '--width', 'x']), /--width/);
});

test('ref-extract: trang mẫu trả về 404 thì báo lỗi, không báo MEASURED', async (t) => {
  const http = require('node:http');
  const server = http.createServer((req, res) => { res.writeHead(404, { 'content-type': 'text/html' }); res.end('<h1>Not found</h1>'); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  await assert.rejects(ref.extract(`http://127.0.0.1:${server.address().port}/mau`, [390], ''), /HTTP 404/);
});
