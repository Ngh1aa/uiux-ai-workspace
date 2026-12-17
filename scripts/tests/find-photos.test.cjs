'use strict';
/* Test cho find-photos.cjs: phần không cần mạng (đọc CSV, khớp nhãn, xếp hạng, ghi nguồn, giữ ảnh đã chọn). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const fp = require('../find-photos.cjs');

test('csvLine tách đúng ô có dấu phẩy và ngoặc kép', () => {
  assert.deepEqual(fp.csvLine('a,"b, ""c""",d'), ['a', 'b, "c"', 'd']);
});

test('khớp nhãn chính xác trước, không có thì theo chuỗi con, báo nhãn không có', () => {
  const classes = [{ id: '/m/1', name: 'Pottery' }, { id: '/m/2', name: "Potter's wheel" }, { id: '/m/3', name: 'Bowl' }];
  const r = fp.matchLabels(classes, ['pottery', 'wheel', 'xe tăng']);
  assert.deepEqual([...r.found.values()].sort(), ["Potter's wheel", 'Pottery']);
  assert.deepEqual(r.missing, ['xe tăng']);
});

test('xếp ảnh khớp nhiều nhãn trước, bỏ ảnh cần xoay và ảnh thiếu thông tin', () => {
  const hits = new Map([['a', new Set(['Pottery'])], ['b', new Set(['Pottery', 'Bowl'])], ['c', new Set(['Pottery'])], ['d', new Set(['Bowl'])]]);
  const info = new Map([['a', { bytes: 10, rotation: 0 }], ['b', { bytes: 1, rotation: 0 }], ['c', { bytes: 99, rotation: 90 }]]);
  assert.deepEqual(fp.rank(hits, info, 5).map((r) => r.id), ['b', 'a']);
});

test('CREDITS.md có tác giả, giấy phép, trang gốc; --keep xoá ảnh không chọn và rút bảng', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'photos-'));
  const rows = ['0000000000000001', '0000000000000002'].map((id, i) => ({ id, labels: ['Pottery'], author: `Tác | giả ${i}`, title: 'Bát', license: 'https://creativecommons.org/licenses/by/2.0/', landing: `https://example.test/${i}` }));
  for (const r of rows) fs.writeFileSync(path.join(dir, `${r.id}.jpg`), 'x');
  fs.writeFileSync(path.join(dir, 'CREDITS.md'), fp.credits(rows));
  fs.writeFileSync(path.join(dir, 'contact.html'), fp.contactHtml(rows));
  assert.match(fs.readFileSync(path.join(dir, 'CREDITS.md'), 'utf8'), /Tác \/ giả 0 \| Bát \| https:\/\/creativecommons/);
  const r = fp.keep(dir, ['0000000000000002', 'ffffffffffffffff']);
  assert.deepEqual(r.kept, ['0000000000000002']);
  assert.deepEqual(r.missing, ['ffffffffffffffff']);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['0000000000000002.jpg', 'CREDITS.md']);
  const md = fs.readFileSync(path.join(dir, 'CREDITS.md'), 'utf8');
  assert.ok(md.includes('0000000000000002.jpg') && !md.includes('0000000000000001.jpg'));
});

test('đọc màu nền và màu nhấn từ brand.css qua var() lồng nhau', () => {
  const css = ':root { --brand-600: #1f3f94; /* ghi chú */ --ds-surface-page: #f7f6f2; --ds-action-primary-bg: var(--brand-600); }\n@media (prefers-color-scheme: dark) { :root { --ds-surface-page: #000000; } }';
  assert.deepEqual(fp.brandColors(css), { page: [247, 246, 242], accent: [31, 63, 148] });
  assert.equal(fp.brandColors(':root { --x: 1px; }'), null);
  assert.deepEqual(fp.brandColors(css, 'dark'), { page: [0, 0, 0], accent: [31, 63, 148] });
  const forced = css + '\n:root[data-theme="dark"] { --ds-surface-page: #101010; --ds-action-primary-bg: #ffffff; }';
  assert.deepEqual(fp.brandColors(forced, 'dark'), { page: [16, 16, 16], accent: [255, 255, 255] });
});

test('ảnh có sắc màu nhấn và cùng nhiệt độ với nền xếp trên ảnh có mảng màu gắt lạc bảng màu', () => {
  const brand = { page: [247, 246, 242], accent: [31, 63, 148] };
  const fill = (pixels) => { const d = []; for (const [rgb, n] of pixels) for (let i = 0; i < n; i += 1) d.push(...rgb, 255); return d; };
  const hue = 222;
  const echo = fp.fitScore(fp.photoStats(fill([[[236, 230, 220], 70], [[40, 70, 160], 20], [[150, 120, 90], 10]]), hue), brand);
  const clash = fp.fitScore(fp.photoStats(fill([[[30, 200, 60], 60], [[250, 20, 200], 40]]), hue), brand);
  assert.ok(echo.score > clash.score + 20, `${echo.score} so với ${clash.score}`);
  assert.match(echo.why, /có sắc màu nhấn/);
  assert.match(clash.why, /lạc bảng màu/);
});

test('kết quả Unsplash đổi thành dòng ảnh có tác giả kèm link hồ sơ, giấy phép và link dùng trong trang', () => {
  const r = fp.fromUnsplash({ id: 'aB3-x_9', alt_description: 'hands on clay', user: { name: 'Ann', links: { html: 'https://unsplash.com/@ann' } }, links: { html: 'https://unsplash.com/photos/aB3-x_9', download_location: 'https://api.unsplash.com/photos/aB3-x_9/download' }, urls: { raw: 'https://images.unsplash.com/photo-1?ixid=1', small: 'https://images.unsplash.com/photo-1?ixid=1&w=400' } });
  assert.equal(r.author, 'Ann');
  assert.match(r.license, /Unsplash License/);
  assert.match(r.hotlink, /^https:\/\/images\.unsplash\.com\/photo-1\?ixid=1&w=1600/);
  assert.equal(r.url, 'https://images.unsplash.com/photo-1?ixid=1&w=400');
  const md = fp.credits([r]);
  assert.match(md, /\| aB3-x_9\.jpg \| \[Ann\]\(https:\/\/unsplash\.com\/@ann\?utm_source=uiux-ai-workspace&utm_medium=referral\) trên \[Unsplash\]/);
  assert.ok(md.includes(r.hotlink));
});

test('ảnh Unsplash dùng qua link: --keep xoá bản xem thử, giữ dòng nguồn có link', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'photos-'));
  const u = fp.fromUnsplash({ id: 'aB3-x_9', user: { name: 'Ann', links: { html: 'https://unsplash.com/@ann' } }, links: { html: 'https://unsplash.com/photos/aB3-x_9' }, urls: { raw: 'https://images.unsplash.com/photo-1?ixid=1', small: 'https://images.unsplash.com/photo-1?ixid=1&w=400' } });
  const local = { id: '0000000000000001', author: 'B', title: 'Bát', license: 'CC BY 2.0', landing: 'https://example.test/1' };
  for (const r of [u, local]) fs.writeFileSync(path.join(dir, `${r.id}.jpg`), 'x');
  fs.writeFileSync(path.join(dir, 'hero.jpg'), 'ảnh của dự án, không do script tải');
  fs.writeFileSync(path.join(dir, 'CREDITS.md'), fp.credits([u, local]));
  const r = fp.keep(dir, ['aB3-x_9', '0000000000000001']);
  assert.deepEqual(r.kept.sort(), ['0000000000000001', 'aB3-x_9']);
  assert.deepEqual(r.hotlinked, ['aB3-x_9']);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['0000000000000001.jpg', 'CREDITS.md', 'hero.jpg']);
  assert.ok(fs.readFileSync(path.join(dir, 'CREDITS.md'), 'utf8').includes('images.unsplash.com/photo-1'));
});

test('CREDITS.md vô hiệu cú pháp Markdown trong tên tác giả; bảng ảnh có link hồ sơ tác giả', () => {
  const u = fp.fromUnsplash({ id: 'q1', user: { name: 'Ann](https://xau.test) [x', links: { html: 'https://unsplash.com/@ann' } }, links: { html: 'https://unsplash.com/photos/q1' }, urls: { raw: 'https://images.unsplash.com/photo-2?ixid=1', small: 'https://images.unsplash.com/photo-2?w=400' } });
  const md = fp.credits([u]);
  assert.ok(!md.includes('](https://xau.test)'));
  assert.match(fp.contactHtml([u]), /<a href="https:\/\/unsplash\.com\/@ann\?utm_source=uiux-ai-workspace&amp;utm_medium=referral">/);
});

test('bảng ảnh thoát ký tự HTML trong mô tả ảnh', () => {
  const html = fp.contactHtml([{ id: 'a1', labels: ['<script>alert(1)</script> "x"'] }]);
  assert.ok(!html.includes('<script>alert'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('--keep thiếu khoá: báo lỗi (mã 1) và giữ lại lượt báo Unsplash còn thiếu để chạy lại', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'photos-'));
  const u = fp.fromUnsplash({ id: 'k1', user: { name: 'Ann', links: { html: 'https://unsplash.com/@ann' } }, links: { html: 'https://unsplash.com/photos/k1', download_location: 'https://api.unsplash.com/photos/k1/download' }, urls: { raw: 'https://images.unsplash.com/photo-3?ixid=1', small: 'https://images.unsplash.com/photo-3?w=400' } });
  fs.writeFileSync(path.join(dir, 'k1.jpg'), 'x');
  fs.writeFileSync(path.join(dir, 'CREDITS.md'), fp.credits([u]));
  fs.writeFileSync(path.join(dir, '.unsplash-download.json'), JSON.stringify({ k1: 'https://api.unsplash.com/photos/k1/download' }));
  const env = { ...process.env }; delete env.UNSPLASH_ACCESS_KEY;
  const r = require('node:child_process').spawnSync(process.execPath, [path.join(__dirname, '../find-photos.cjs'), '--out', dir, '--keep', 'k1'], { env, encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(dir, '.unsplash-download.json'), 'utf8'))), ['k1']);
});

test('--keep chạy lại sau lần báo dở: chỉ còn ảnh nợ trong file thì không báo lỗi vì ảnh đã báo trước đó', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'photos-'));
  const mk = (id) => fp.fromUnsplash({ id, user: { name: 'Ann', links: { html: 'https://unsplash.com/@ann' } }, links: { html: `https://unsplash.com/photos/${id}` }, urls: { raw: `https://images.unsplash.com/${id}?ixid=1`, small: `https://images.unsplash.com/${id}?w=400` } });
  fs.writeFileSync(path.join(dir, 'CREDITS.md'), fp.credits([mk('d1'), mk('d2')]));
  // d1 đã báo ở lần trước (không còn trong file), d2 cũng đã báo xong: file đã bị xoá.
  const env = { ...process.env }; delete env.UNSPLASH_ACCESS_KEY;
  const r = require('node:child_process').spawnSync(process.execPath, [path.join(__dirname, '../find-photos.cjs'), '--out', dir, '--keep', 'd1,d2'], { env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
