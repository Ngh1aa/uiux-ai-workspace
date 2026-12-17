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
