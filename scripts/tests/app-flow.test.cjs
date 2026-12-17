'use strict';
/* Test cho app-flow.cjs: cần Playwright (job release-candidate). Prototype mẫu có ba màn, một bước xác nhận
 * và một sheet; mỗi test làm hỏng một chỗ rồi kiểm script bắt được. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const flow = require('../app-flow.cjs');
const ROOT = path.resolve(__dirname, '..', '..');

const app = ({ extra = '', confirm = true, detailLink = '<a href="#chi-tiet">Lớp Toán 5A</a>', mode = '' } = {}) => `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>App</title><style>[hidden]{display:none}</style></head><body><main${mode}>
<section data-screen="Danh sách" id="danh-sach">${detailLink}<button type="button" data-loc>Lọc</button><p data-loc-kq hidden>Đang lọc lớp buổi sáng</p>${extra}</section>
<section data-screen="Chi tiết" id="chi-tiet"><a href="#danh-sach">Quay lại</a><button type="button" data-xoa>Xoá lớp</button>
  <div role="dialog" aria-label="Xoá lớp" data-hop hidden><p>Xoá lớp Toán 5A?</p><button type="button" data-huy>Hủy</button><button type="button" data-xoa-that>Xoá lớp</button></div>
  <p role="status" data-kq hidden>Đã xoá lớp</p></section>
<section data-screen="Cài đặt" id="cai-dat" data-entry><button type="button" disabled>Lưu</button></section>
</main><script>
const $ = (s) => document.querySelector(s);
$('[data-loc]').addEventListener('click', () => { $('[data-loc-kq]').hidden = false; });
$('[data-xoa]').addEventListener('click', () => { ${confirm ? "$('[data-hop]').hidden = false;" : "$('[data-kq]').hidden = false;"} });
$('[data-huy]').addEventListener('click', () => { $('[data-hop]').hidden = true; });
$('[data-xoa-that]').addEventListener('click', () => { $('[data-hop]').hidden = true; $('[data-kq]').hidden = false; });
</script></body></html>`;

async function run(t, html) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-flow-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'app.html'), html);
  const report = await flow.check([path.join(dir, 'app.html')]);
  return { report, by: Object.fromEntries(report.results.filter((r) => r.status !== 'UNKNOWN').map((r) => [r.name, `${r.status} ${r.note}`])) };
}

test('app-flow: prototype đúng thì PASS; điều khiển ẩn lúc tải được báo UNKNOWN chứ không im lặng', async (t) => {
  const { report, by } = await run(t, app());
  assert.equal(report.status, 'PASS', JSON.stringify(report.results));
  for (const name of ['controls', 'confirm', 'screens', 'back', 'errors']) assert.match(by[name], /^PASS/, `${name}: ${by[name]}`);
  assert.ok(report.results.some((r) => r.status === 'UNKNOWN' && /2 điều khiển đang ẩn/.test(r.note)));
});

test('app-flow: bắt nút chết, href="#", #id không có, thiếu bước xác nhận, màn không có đường vào, lỗi khi bấm', async (t) => {
  assert.match((await run(t, app({ extra: '<button type="button">Tạo lớp</button>' }))).by.controls, /^FAIL 1 điều khiển bấm không có tác dụng: "Tạo lớp"/);
  assert.match((await run(t, app({ extra: '<a href="#">Xem tất cả</a><a href="#bao-cao">Báo cáo</a>' }))).by.links, /"Xem tất cả" là href="#"; "Báo cáo" trỏ tới #bao-cao không có/);
  assert.match((await run(t, app({ confirm: false }))).by.confirm, /^FAIL không có bước xác nhận có Hủy: "Xoá lớp"/);
  assert.match((await run(t, app({ detailLink: '<a href="#cai-dat">Cài đặt</a>' }))).by.screens, /^FAIL màn không có đường vào: #chi-tiet/);
  assert.match((await run(t, app({ extra: '<button type="button" onclick="khongCo()">Xuất file</button>' }))).by.errors, /^FAIL .*khongCo/);
});

test('app-flow: gallery không bấm và kết luận UNKNOWN; nhãn rủi ro nhận đúng', async (t) => {
  const { report } = await run(t, app({ mode: ' data-flow-mode="gallery"' }));
  assert.equal(report.status, 'UNKNOWN');
  assert.match(report.note, /gallery/);
  for (const label of ['Xoá lớp', 'Thanh toán 450.000 ₫', 'Đăng xuất', 'Rút tiền', 'Huỷ đơn']) assert.ok(flow.risky(label), label);
  for (const label of ['Xoá bộ lọc', 'Hủy', 'Lưu', 'Xem thanh toán']) assert.ok(!flow.risky(label), label);
});

test('app-flow: ví dụ trong repo vẫn PASS', async () => {
  const report = await flow.check([path.join(ROOT, 'design-system/examples/gom-moc/app.html'), path.join(ROOT, 'design-system/examples/appointment-app/index.html')]);
  assert.equal(report.status, 'PASS', JSON.stringify(report.results.filter((r) => r.status === 'FAIL')));
});
