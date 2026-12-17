#!/usr/bin/env node
/**
 * Tìm ảnh chụp thật có giấy phép dùng lại cho bản mẫu, để không giao khung xám khi khách chưa gửi ảnh.
 * Nguồn: Open Images (Google), ảnh Flickr giấy phép CC BY 2.0: được dùng, kể cả thương mại, khi ghi tên tác giả.
 * Chạy được trên máy chỉ ra được storage.googleapis.com và *.amazonaws.com (máy dựng bị chặn Unsplash, Pexels).
 *
 * Dùng:
 *   node scripts/find-photos.cjs --labels gốm                       liệt kê nhãn có chữ "gốm"/"pottery" (nhãn tiếng Anh)
 *   node scripts/find-photos.cjs "Pottery" "Potter's wheel" --out <dự án>/img/chon [--n 48] [--more]
 *   node scripts/find-photos.cjs --keep <id,id,...> --out <dự án>/img/chon
 *
 * Bước 1 tải tối đa --n ảnh khớp nhãn (khớp nhiều nhãn xếp trước) vào --out, ghi:
 *   contact.html, contact.png   bảng ảnh có số thứ tự và id: MỞ ẢNH NÀY RA XEM rồi mới chọn
 *   CREDITS.md                  tác giả, giấy phép, link gốc của từng ảnh
 * Bước 2 (--keep) xoá ảnh không chọn và rút CREDITS.md còn đúng các ảnh giữ lại. CREDITS.md giao kèm sản phẩm.
 *
 * --more tìm thêm trong tập test (125 nghìn ảnh; mặc định chỉ tập validation 41 nghìn ảnh, tải nhanh hơn).
 * Dữ liệu nhãn lưu tạm ở thư mục tạm của máy (khoảng 40 MB, 280 MB khi --more).
 *
 * Giới hạn: đây là ảnh nghiệp dư, chất lượng không đều. Chọn bộ ảnh cùng ánh sáng, cùng tông; ảnh lạc tông thì bỏ.
 * Không dùng ảnh có người nhận diện được cho ngữ cảnh nhạy cảm, không dùng làm bằng chứng (ảnh "khách hàng", "đội ngũ").
 * Thoát 0 khi xong, 1 khi không có ảnh khớp, 2 khi không tải được dữ liệu.
 */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { execFileSync } = require('node:child_process');

const META = 'https://storage.googleapis.com/openimages';
const FILES = 'https://open-images-dataset.s3.amazonaws.com';
const CLASSES = 'v7/oidv7-class-descriptions.csv';
const SUBSETS = ['validation', 'test'];

function parseArgs(argv) {
  const opts = { labels: [], out: '', n: 48, more: false, keep: null, list: null, cache: path.join(os.tmpdir(), 'find-photos-cache') };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--out') opts.out = argv[++i];
    else if (a === '--n') opts.n = Number(argv[++i]);
    else if (a === '--more') opts.more = true;
    else if (a === '--keep') opts.keep = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--labels') opts.list = argv[++i] || '';
    else if (a === '--cache') opts.cache = argv[++i];
    else opts.labels.push(a);
  }
  return opts;
}

/** Tách một dòng CSV có ngoặc kép. */
function csvLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i += 1; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Nhãn khớp chính xác tên (không phân biệt hoa thường); không có thì khớp theo chuỗi con. */
function matchLabels(classes, wanted) {
  const found = new Map(); const missing = [];
  for (const w of wanted) {
    const k = fold(w);
    let hit = classes.filter((c) => fold(c.name) === k);
    if (!hit.length) hit = classes.filter((c) => fold(c.name).includes(k)).slice(0, 5);
    if (!hit.length) missing.push(w);
    for (const c of hit) found.set(c.id, c.name);
  }
  return { found, missing };
}

/** Xếp hạng: ảnh khớp nhiều nhãn yêu cầu trước, rồi ảnh gốc lớn hơn. Bỏ ảnh cần xoay. */
function rank(hits, info, n) {
  return [...hits.entries()]
    .filter(([id]) => info.has(id) && !info.get(id).rotation)
    .sort((a, b) => b[1].size - a[1].size || info.get(b[0]).bytes - info.get(a[0]).bytes || (a[0] < b[0] ? -1 : 1))
    .slice(0, n)
    .map(([id, labels]) => ({ id, labels: [...labels], ...info.get(id) }));
}

function credits(rows) {
  const esc = (s) => String(s || '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
  const lines = ['# Nguồn ảnh', '',
    'Ảnh từ Open Images, giấy phép ghi ở từng dòng (CC BY 2.0: được dùng khi ghi tên tác giả). Giao file này kèm sản phẩm.',
    'Ảnh đã cắt hoặc chỉnh tông thì ghi "đã chỉnh" ở cột cuối.', '',
    '| File | Tác giả | Tên ảnh | Giấy phép | Trang gốc | Chỉnh sửa |', '|---|---|---|---|---|---|'];
  for (const r of rows) lines.push(`| ${r.id}.jpg | ${esc(r.author)} | ${esc(r.title)} | ${esc(r.license)} | ${esc(r.landing)} | |`);
  return `${lines.join('\n')}\n`;
}

function contactHtml(rows) {
  const cells = rows.map((r, i) => `<figure><img src="${r.id}.jpg" alt=""><figcaption><b>${i + 1}</b> ${r.id}<br>${r.labels.join(', ')}</figcaption></figure>`).join('\n');
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Bảng ảnh</title>
<style>body{margin:16px;font:12px/1.4 system-ui,sans-serif;background:#fff;color:#111}
.g{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}figure{margin:0}
img{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:#f1f1f1}b{font-size:14px}</style>
<div class="g">
${cells}
</div></html>\n`;
}

function download(url, dest) {
  execFileSync('curl', ['-fsSL', '--retry', '3', '--max-time', '600', '-o', dest, url], { stdio: ['ignore', 'ignore', 'pipe'] });
}
function cached(cache, rel) {
  const dest = path.join(cache, rel.replace(/\//g, '_'));
  if (!fs.existsSync(dest) || fs.statSync(dest).size === 0) {
    fs.mkdirSync(cache, { recursive: true });
    process.stderr.write(`Tải ${rel}\n`);
    download(`${META}/${rel}`, `${dest}.part`);
    fs.renameSync(`${dest}.part`, dest);
  }
  return dest;
}
async function eachRow(file, fn) {
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  let head = null;
  for await (const line of rl) {
    if (!head) { head = csvLine(line); continue; }
    if (line) fn(csvLine(line), head);
  }
}
async function loadClasses(cache) {
  const list = [];
  await eachRow(cached(cache, CLASSES), (r) => list.push({ id: r[0], name: r[1] }));
  return list;
}

async function screenshot(out) {
  try {
    const { findModule } = require('./doctor.cjs');
    const { chromium } = require(findModule('playwright') || 'playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1500, height: 900 } });
    await page.goto(`file://${path.resolve(out, 'contact.html')}`);
    await page.screenshot({ path: path.join(out, 'contact.png'), fullPage: true });
    await browser.close();
    return true;
  } catch { return false; }
}

function keep(out, ids) {
  const file = path.join(out, 'CREDITS.md');
  const want = new Set(ids.map((s) => s.replace(/\.jpg$/, '')));
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const kept = lines.filter((l) => { const m = l.match(/^\| ([0-9a-f]{16})\.jpg \|/); return !m || want.has(m[1]); });
  for (const f of fs.readdirSync(out)) {
    const m = f.match(/^([0-9a-f]{16})\.jpg$/);
    if ((m && !want.has(m[1])) || /^contact\.(html|png)$/.test(f)) fs.rmSync(path.join(out, f));
  }
  fs.writeFileSync(file, kept.join('\n'));
  const have = new Set(fs.readdirSync(out).map((f) => f.replace(/\.jpg$/, '')));
  return { kept: [...want].filter((id) => have.has(id)), missing: [...want].filter((id) => !have.has(id)) };
}

async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.keep) {
    if (!opts.out) { console.error('Thiếu --out'); return 2; }
    const r = keep(opts.out, opts.keep);
    console.log(`Giữ ${r.kept.length} ảnh trong ${opts.out}; CREDITS.md đã rút gọn.${r.missing.length ? ` Không thấy: ${r.missing.join(', ')}` : ''}`);
    return r.missing.length ? 1 : 0;
  }
  let classes;
  try { classes = await loadClasses(opts.cache); } catch (e) { console.error(`Không tải được danh sách nhãn: ${e.message}`); return 2; }
  if (opts.list !== null) {
    const k = fold(opts.list);
    const hit = classes.filter((c) => fold(c.name).includes(k)).map((c) => c.name).sort();
    console.log(hit.length ? hit.join('\n') : 'Không có nhãn khớp. Nhãn là tiếng Anh, ví dụ: Pottery, Coffee, Badminton, Yarn.');
    return hit.length ? 0 : 1;
  }
  if (!opts.labels.length || !opts.out) { console.error('Dùng: find-photos.cjs <nhãn...> --out <thư mục> | --labels <chữ> | --keep <id,...> --out <thư mục>'); return 2; }
  const { found, missing } = matchLabels(classes, opts.labels);
  if (missing.length) console.error(`Không có nhãn: ${missing.join(', ')} (xem --labels <chữ>)`);
  if (!found.size) return 1;
  console.error(`Nhãn dùng: ${[...found.values()].join(', ')}`);

  const hits = new Map(); const info = new Map();
  try {
    for (const subset of opts.more ? SUBSETS : SUBSETS.slice(0, 1)) {
      await eachRow(cached(opts.cache, `v5/${subset}-annotations-human-imagelabels.csv`), (r) => {
        if (r[3] !== '1' || !found.has(r[2])) return;
        if (!hits.has(r[0])) hits.set(r[0], new Set());
        hits.get(r[0]).add(found.get(r[2]));
      });
      await eachRow(cached(opts.cache, `2018_04/${subset}/${subset}-images-with-rotation.csv`), (r) => {
        if (hits.has(r[0])) info.set(r[0], { subset, landing: r[3], license: r[4], author: r[6], title: r[7], bytes: Number(r[8]) || 0, rotation: Number(r[11]) || 0 });
      });
    }
  } catch (e) { console.error(`Không tải được dữ liệu nhãn: ${e.message}`); return 2; }

  const rows = rank(hits, info, opts.n);
  if (!rows.length) { console.error('Không có ảnh khớp.'); return 1; }
  fs.mkdirSync(opts.out, { recursive: true });
  const ok = [];
  for (const r of rows) {
    try { download(`${FILES}/${r.subset}/${r.id}.jpg`, path.join(opts.out, `${r.id}.jpg`)); ok.push(r); } catch { /* ảnh đã bị gỡ: bỏ qua */ }
  }
  fs.writeFileSync(path.join(opts.out, 'CREDITS.md'), credits(ok));
  fs.writeFileSync(path.join(opts.out, 'contact.html'), contactHtml(ok));
  const shot = await screenshot(opts.out);
  console.log(`${ok.length} ảnh (trong ${hits.size} ảnh khớp) ở ${opts.out}. Mở ${shot ? 'contact.png' : 'contact.html'} để xem và chọn, rồi chạy:`);
  console.log(`  node scripts/find-photos.cjs --keep <id,id,...> --out ${opts.out}`);
  return 0;
}

if (require.main === module) main(process.argv.slice(2)).then((c) => process.exit(c));
module.exports = { parseArgs, csvLine, matchLabels, rank, credits, contactHtml, keep };
