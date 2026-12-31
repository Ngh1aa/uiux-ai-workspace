'use strict';
// Chạy: node --test skills_UIUX/ui-craft-and-visual-qa/scripts/static-check.test.cjs (không cần cài gì)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SCRIPT = path.join(__dirname, 'static-check.cjs');

function run(body, head = '<meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title>', lang = ' lang="vi"') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'static-'));
  const page = path.join(dir, 'page.html');
  fs.writeFileSync(page, `<!doctype html><html${lang}><head><meta charset="utf-8">${head}</head><body>${body}</body></html>`);
  const out = path.join(dir, 'out.json');
  const res = spawnSync(process.execPath, [SCRIPT, page, '--style', 'toi-gian', '--json', out], { encoding: 'utf8' });
  const data = JSON.parse(fs.readFileSync(out, 'utf8'));
  const r = data.results[0];
  return { code: res.status, errors: r.errors.map((i) => i.rule), warnings: r.warnings.map((i) => i.rule) };
}

test('trang sạch thì đạt', () => {
  const r = run('<main><h1>Lịch hẹn</h1><p>Hôm nay có 3 lịch</p><button type="button">Đặt lịch</button></main>');
  assert.deepEqual(r.errors, []);
  assert.equal(r.code, 0);
});

test('bắt dấu chấm giữa nối cụm từ', () => {
  const r = run('<p>Ăn uống · 08:12</p>');
  assert.ok(r.errors.includes('dot'));
  assert.equal(r.code, 1);
});

test('bắt thiếu lang, viewport, title', () => {
  const r = run('<p>A</p>', '', '');
  for (const rule of ['lang', 'viewport', 'title']) assert.ok(r.errors.includes(rule), rule);
});

test('bắt viewport chặn phóng to', () => {
  const r = run('<p>A</p>', '<meta name="viewport" content="width=device-width, maximum-scale=1"><title>t</title>');
  assert.ok(r.errors.includes('zoom'));
});

test('bắt ảnh thiếu alt và nút không tên', () => {
  const r = run('<img src="a.png"><button type="button"><svg></svg></button><button aria-label="Đóng"><svg></svg></button>');
  assert.ok(r.errors.includes('alt'));
  assert.equal(r.errors.filter((x) => x === 'name').length, 1);
});

test('cảnh báo màu viết cứng nhưng bỏ qua khai báo token', () => {
  const ok = run('<style>:root{--ds-brand:#123456}</style><p>A</p>');
  assert.ok(!ok.warnings.includes('hex'));
  const bad = run('<style>p{color:#123456}</style><p>A</p>');
  assert.ok(bad.warnings.includes('hex'));
});

test('cảnh báo mặc định kiểu AI generic', () => {
  const r = run(`<style>body{font-family:Inter,sans-serif}.hero{background:linear-gradient(135deg,#6d28d9,#2563eb)}
    .e{text-transform:uppercase}.f{text-transform:uppercase}.g{text-transform:uppercase}</style>
    <p class="e">A</p><a href="/a">Xem →</a><a href="/b">Đọc →</a><a href="/c">Mua →</a><p>John Doe</p>`);
  for (const rule of ['generic-font', 'purple-gradient', 'eyebrow', 'arrow']) assert.ok(r.warnings.includes(rule), rule);
  assert.ok(r.errors.includes('placeholder'));
});

test('font riêng và gradient ấm không bị cảnh báo', () => {
  const r = run('<style>body{font-family:"Fraunces",serif}.h{background:linear-gradient(#f4a261,#e76f51)}</style><p>A</p>');
  assert.ok(!r.warnings.includes('generic-font'));
  assert.ok(!r.warnings.includes('purple-gradient'));
});

test('bắt aria-label không chứa chữ đang hiện', () => {
  const bad = run('<button type="button" aria-label="Thứ Hai sáng">Đã chọn</button>');
  assert.ok(bad.errors.includes('name-mismatch'));
  const ok = run('<button type="button" aria-label="Huỷ lịch khám 09:30">Huỷ lịch</button><button type="button" aria-label="Đóng"><svg aria-hidden="true"></svg></button>');
  assert.ok(!ok.errors.includes('name-mismatch'));
});

test('bắt div có aria-label mà không có role', () => {
  assert.ok(run('<div aria-label="Đang tải">A</div>').errors.includes('aria-prohibited'));
  assert.ok(!run('<div role="status" aria-label="Đang tải">A</div>').errors.includes('aria-prohibited'));
});

test('TASTE: bắt ghi chú bản mẫu, biến mẫu và chữ dưới 12px; bỏ qua nhãn data-annotation', () => {
  const bad = run('<style>.t{font-size:10px}</style><p>Ngữ cảnh mẫu lúc 9:15</p><p>Đã nhắc {{count}} phụ huynh</p><p class="t">Hạn 15/10</p>');
  for (const rule of ['demo-note', 'template-var', 'small']) assert.ok(bad.errors.includes(rule), rule);
  const ok = run('<p data-annotation>Dữ liệu minh hoạ theo đề bài</p><p>Lịch học tuần này</p>');
  assert.deepEqual(ok.errors, []);
});

test('không soát thẻ nằm trong ghi chú HTML', () => {
  const r = run('<!-- Khối màu là chỗ giữ ảnh: thay bằng <img> cùng tỉ lệ. --><p>Nội dung</p>');
  assert.ok(!r.errors.includes('alt'));
});

test('không chọn bộ gu thì bỏ luật phong cách, vẫn giữ luật chất lượng', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'static-'));
  const page = path.join(dir, 'page.html');
  fs.writeFileSync(page, '<!doctype html><html lang="vi"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title></head><body><p>Nhanh · Gọn · Rẻ</p><img src="a.png"></body></html>');
  const out = path.join(dir, 'out.json');
  spawnSync(process.execPath, [SCRIPT, page, '--json', out], { encoding: 'utf8' });
  const r = JSON.parse(fs.readFileSync(out, 'utf8')).results[0];
  assert.ok(!r.errors.some((i) => i.rule === 'dot'));
  assert.ok(r.errors.some((i) => i.rule === 'alt'));
  const bad = spawnSync(process.execPath, [SCRIPT, page, '--style', 'khong-co'], { encoding: 'utf8' });
  assert.notEqual(bad.status, 0);
});

test('bắt chỗ giữ chỗ [trong ngoặc] của khung starter, kể cả trong aria-label; bỏ qua [1] và ghi chú', () => {
  const left = run('<header><a href="#a">[Tên]</a></header><div role="img" aria-label="[Mô tả ảnh]"></div>');
  assert.ok(left.errors.includes('starter-left'));
  assert.equal(left.code, 1);
  const fine = run('<!-- [Mục 1] --><p>Chú thích [1] và [x]</p><p>Giá 120.000 ₫</p>');
  assert.ok(!fine.errors.includes('starter-left'));
});

test('cảnh báo <title> còn của khung starter', () => {
  const r = run('<p>A</p>', '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Starter kit web</title>');
  assert.ok(r.warnings.includes('starter-title'));
  assert.ok(!r.errors.includes('starter-left'));
});

test('cảnh báo khung giữ chỗ ảnh còn trên trang; ảnh thật thì không', () => {
  const left = run('<div class="ph ph--a hero__img" data-img role="img" aria-label="Bàn xoay"></div><figure class="lp-media"><figcaption>Ảnh xưởng</figcaption></figure>');
  assert.ok(left.warnings.includes('media-placeholder'));
  const real = run('<img class="hero__img" data-img src="a.jpg" alt="Bàn xoay" width="4" height="5"><p class="graph phone">Chữ</p>');
  assert.ok(!real.warnings.includes('media-placeholder'));
});

const FORM = (inner) => `<form>${inner}<button type="submit">Gửi yêu cầu</button></form>`;
test('ô nhập chỉ có placeholder là lỗi; có label, label bọc ngoài hoặc aria-label thì không', () => {
  assert.ok(run(FORM('<input name="a" placeholder="Họ tên">')).errors.includes('placeholder-label'));
  for (const good of ['<label for="a">Họ tên</label><input id="a" placeholder="Nguyễn An">', '<label>Họ tên <input placeholder="Nguyễn An"></label>', '<input aria-label="Họ tên" placeholder="Nguyễn An">']) {
    assert.ok(!run(FORM(good)).errors.includes('placeholder-label'), good);
  }
});

test('ô chọn trong form chọn sẵn mục đầu bị báo; có mục "Chọn", selected hoặc là bộ lọc thì không', () => {
  const select = (first, more = '') => `<label for="t">Tên</label><input id="t"><label for="s">Món</label><select id="s"><option value="${first ? 'ban' : ''}"${more}>${first || 'Chọn món'}</option><option value="ke">Kệ</option><option value="tu">Tủ</option></select>`;
  assert.ok(run(FORM(select('Bàn'))).warnings.includes('select-preselected'));
  assert.ok(!run(FORM(select(''))).warnings.includes('select-preselected'));
  assert.ok(!run(FORM(select('Bàn', ' selected'))).warnings.includes('select-preselected'));
  assert.ok(!run(select('Bàn')).warnings.includes('select-preselected'));
});

test('cảnh báo ô điện thoại, email khai type text', () => {
  assert.ok(run(FORM('<label for="p">Số điện thoại</label><input id="p" type="text">')).warnings.includes('input-type'));
  assert.ok(run(FORM('<label for="e">Email</label><input id="e">')).warnings.includes('input-type'));
  assert.ok(!run(FORM('<label for="p">Số điện thoại</label><input id="p" type="tel">')).warnings.includes('input-type'));
});

test('cảnh báo lời lỗi mơ hồ, nhãn chung chung trỏ nhiều nơi, nút tiếng Anh, số điện thoại không bấm được', () => {
  assert.ok(run('<p role="alert">Không hợp lệ.</p>').warnings.includes('vague-error'));
  assert.ok(!run('<p role="alert">Email chưa đúng. Ví dụ: ten@email.com</p>').warnings.includes('vague-error'));
  assert.ok(run('<a href="a.html">Xem thêm</a><a href="b.html">Xem thêm</a>').warnings.includes('vague-link'));
  assert.ok(!run('<a href="a.html">Xem thêm</a><a href="a.html">Xem thêm</a>').warnings.includes('vague-link'));
  assert.ok(run('<button type="button">Submit</button>').warnings.includes('foreign-label'));
  assert.ok(!run('<button type="button">Submit</button>', undefined, ' lang="en"').warnings.includes('foreign-label'));
  assert.ok(run('<footer><p>Gọi 028 3724 0918</p></footer>').warnings.includes('phone-plain'));
  assert.ok(!run('<footer><a href="tel:02837240918">028 3724 0918</a><p>Mã số thuế 0312345678901</p></footer>').warnings.includes('phone-plain'));
});

test('--generic chỉ bật nhóm dấu hiệu mặc định; không cờ thì không báo', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'static-'));
  const page = path.join(dir, 'page.html');
  fs.writeFileSync(page, '<!doctype html><html lang="vi"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title><style>body{font:16px/1.5 Inter,sans-serif}</style></head><body><h1>Nâng tầm trải nghiệm</h1><p>Giải pháp toàn diện cho mọi nhà</p><p>Nhanh · Gọn</p></body></html>');
  const rules = (...args) => {
    const out = path.join(dir, 'out.json');
    spawnSync(process.execPath, [SCRIPT, page, ...args, '--json', out], { encoding: 'utf8' });
    const r = JSON.parse(fs.readFileSync(out, 'utf8')).results[0];
    return [...r.errors, ...r.warnings].map((i) => i.rule);
  };
  assert.ok(rules('--generic').includes('generic-font'));
  assert.ok(rules('--generic').includes('cliche'));
  assert.ok(!rules('--generic').includes('dot'));
  assert.ok(!rules().includes('generic-font'));
  assert.ok(!rules().includes('cliche'));
});
