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
