'use strict';
/* Test cho landing-flow.cjs: cần Playwright (job release-candidate). Trang mẫu là một landing có menu,
 * form data-flow-form và chuyển động có bản tĩnh; mỗi test làm hỏng một chỗ rồi kiểm script bắt được. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const flow = require('../landing-flow.cjs');

const FIXTURE = path.join(__dirname, 'fixtures', 'landing');
const ROOT = path.resolve(__dirname, '..', '..');

function copy(t, patch = {}) {
  const dir = fs.mkdtempSync(path.join(ROOT, 'scripts', 'tests', 'fixtures', 'tmp-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ['index.html', 'site.css', 'site.js']) {
    let text = fs.readFileSync(path.join(FIXTURE, name), 'utf8');
    for (const [from, to] of patch[name] || []) {
      assert.ok(text.includes(from), `fixture không còn đoạn: ${from}`);
      text = text.replace(from, to);
    }
    fs.writeFileSync(path.join(dir, name), text);
  }
  return path.join(dir, 'index.html');
}
const failed = (report) => report.results.filter((r) => r.status === 'FAIL').map((r) => r.name);

test('landing-flow: landing đúng thì mọi kịch bản PASS ở điện thoại và máy tính', async () => {
  const report = await flow.check([path.join(FIXTURE, 'index.html')], [390, 1440]);
  assert.equal(report.status, 'PASS', JSON.stringify(report.results.filter((r) => r.status !== 'PASS')));
  for (const name of ['nav', 'back', 'form nhan-tin', 'reduce', 'overflow', 'errors']) {
    assert.ok(report.results.some((r) => r.name === name && r.status === 'PASS'), name);
  }
});

test('landing-flow: bắt menu trỏ tới #id không có và href="#"', async (t) => {
  const page = copy(t, { 'index.html': [['<a href="#cau-chuyen">Câu chuyện</a>', '<a href="#khong-co">Câu chuyện</a>'], ['<a href="#nhan-tin">Nhận tin</a>', '<a href="#">Nhận tin</a>']] });
  const report = await flow.check([page], [390]);
  assert.deepEqual(failed(report), ['nav']);
  const note = report.results.find((r) => r.name === 'nav').note;
  assert.match(note, /#khong-co/);
  assert.match(note, /href="#"/);
});

test('landing-flow: bắt form không báo lỗi và form không hiện kết quả', async (t) => {
  const quiet = copy(t, { 'site.js': [["      input.setAttribute('aria-invalid', 'true');\n      error.hidden = false;\n", '']] });
  assert.match((await flow.check([quiet], [390])).results.find((r) => r.name === 'form nhan-tin').note, /không báo lỗi/);
  const noResult = copy(t, { 'site.js': [['    result.hidden = false;\n', '']] });
  assert.match((await flow.check([noResult], [390])).results.find((r) => r.name === 'form nhan-tin').note, /không hiện \[data-result\]/);
});

test('landing-flow: bắt chữ còn bị che khi bật giảm chuyển động', async (t) => {
  const page = copy(t, { 'site.css': [['/* Chuyển động kể chuyện', '[data-lines] { opacity: 0; }\n/* Chuyển động kể chuyện']] });
  const report = await flow.check([page], [390]);
  assert.deepEqual(failed(report), ['reduce']);
});

test('landing-flow: website nhiều trang thử Back qua trang khác; kết quả dẫn sang trang có thật thì PASS', async (t) => {
  const dir = fs.mkdtempSync(path.join(ROOT, 'scripts', 'tests', 'fixtures', 'tmp-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const shell = (body) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>t</title></head><body>
<header><a href="index.html">Trang chủ</a> <a href="dat-cho.html">Đặt chỗ</a></header><main>${body}</main></body></html>`;
  fs.writeFileSync(path.join(dir, 'index.html'), shell('<h1>Trang chủ</h1>'));
  fs.writeFileSync(path.join(dir, 'dat-cho.html'), shell(`<h1>Đặt chỗ</h1>
<form data-flow-form="dat-cho" novalidate><label for="e">Email</label><input id="e" type="email" aria-describedby="e-err">
<p id="e-err" role="alert" hidden>Email chưa đúng</p><button type="submit" disabled>Giữ chỗ</button></form>
<div data-result hidden><p>Đã giữ chỗ</p><a href="KET-QUA">Xem lớp khác</a></div>
<script>
const f = document.querySelector('form'), i = f.querySelector('input'), b = f.querySelector('button'), r = document.querySelector('[data-result]');
i.addEventListener('input', () => { b.disabled = !i.value; i.removeAttribute('aria-invalid'); f.querySelector('p').hidden = true; });
f.addEventListener('submit', (e) => { e.preventDefault();
  if (!/@.+\\./.test(i.value)) { i.setAttribute('aria-invalid', 'true'); f.querySelector('p').hidden = false; return; }
  f.hidden = true; r.hidden = false; });
</script>`).replace('KET-QUA', 'index.html'));
  const ok = await flow.check([path.join(dir, 'index.html'), path.join(dir, 'dat-cho.html')], [390]);
  assert.equal(ok.status, 'PASS', JSON.stringify(ok.results.filter((r) => r.status !== 'PASS')));
  assert.ok(ok.results.filter((r) => r.name === 'back').every((r) => r.status === 'PASS'));

  fs.writeFileSync(path.join(dir, 'dat-cho.html'), fs.readFileSync(path.join(dir, 'dat-cho.html'), 'utf8').replace('<a href="index.html">Xem lớp khác', '<a href="lop-hoc.html">Xem lớp khác'));
  const broken = await flow.check([path.join(dir, 'dat-cho.html')], [390]);
  assert.match(broken.results.find((r) => r.name === 'form dat-cho').note, /lop-hoc\.html không có/);
});
