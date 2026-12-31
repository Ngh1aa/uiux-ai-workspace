#!/usr/bin/env node
/**
 * Soát bảng "Vai trò người dùng" trong DESIGN-NOTES.md với các trang đã dựng: đường đi của từng vai trò có thật không.
 * Cách điền bảng: workflows/user-roles.md. Chỉ đọc nguồn, không cần trình duyệt, không thay việc đi thử trong vai.
 *
 * Dùng:
 *   node scripts/role-check.cjs <thư mục dự án | trang.html ...> [--notes <DESIGN-NOTES.md>] [--json <file>]
 *
 * Lỗi (thoát 1):
 *   role-page-missing   đường đi nêu trang hoặc #id không có
 *   role-dead-end       trang trước không có liên kết sang trang sau trong đường đi
 *
 * Cảnh báo:
 *   role-incomplete     vai trò thiếu việc cần xong, điều lo hoặc đường đi
 *   role-too-short      chỉ có một vai trò, hoặc hơn bốn
 *   page-no-role        trang không nằm trên đường đi của vai trò nào
 *
 * Chưa có bảng hoặc bảng còn trống: UNKNOWN (thoát 2).
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { collect } = require('./site-check.cjs');

const strip = (html) => html.replace(/<!--[\s\S]*?-->/g, '');
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
const COLUMNS = { role: /^vai trò/i, context: /^hoàn cảnh/i, job: /^việc/i, worry: /^lo\b|^điều lo/i, path: /^đường đi/i, source: /^nguồn/i };
/** Ô trống hoặc còn chữ gợi ý của khung thì chưa tính là đã điền. */
const filled = (text) => !!text && !/^[([<].*[)\]>]$/.test(text) && !/^[-–?]+$/.test(text);

/** Các vai trò đã điền; null khi không có bảng. */
function readRoles(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((line) => /^#{1,4}\s.*vai trò người dùng/i.test(line));
  if (start < 0) return null;
  let head = null;
  const roles = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,4}\s/.test(line)) break;
    if (!line.trim().startsWith('|')) { if (head && line.trim()) break; continue; }
    const row = cells(line);
    if (!head) {
      head = Object.fromEntries(Object.entries(COLUMNS).map(([key, re]) => [key, row.findIndex((cell) => re.test(cell))]));
      continue;
    }
    if (row.every((cell) => /^:?-+:?$/.test(cell))) continue;
    const role = Object.fromEntries(Object.entries(head).map(([key, at]) => [key, at >= 0 && filled(row[at]) ? row[at] : '']));
    if (role.role) roles.push(role);
  }
  return head ? roles : null;
}

/** "index.html > san-pham.html#ban" thành [{file, id}]. Bước chỉ có #id nằm ở cùng trang với bước trước. */
function steps(text) {
  const list = [];
  for (const part of text.replace(/`/g, '').split(/>|→/).map((p) => p.trim()).filter(Boolean)) {
    const m = /([^\s#?()]+\.html?)?(?:\?[^\s#]*)?(?:#([\w-]+))?/i.exec(part.match(/[^\s()]*(?:\.html?|#[\w-]+)[^\s()]*/i)?.[0] || '');
    if (m && (m[1] || m[2])) list.push({ file: m[1] || '', id: m[2] || '', text: part });
  }
  return list;
}

function hasId(html, id) {
  return new RegExp(`\\sid\\s*=\\s*["']?${id}(?=["'\\s>])`).test(html);
}

/** Trang này có dẫn sang file kia không: href, action, hoặc tên file trong script của trang. */
function leadsTo(from, to, html) {
  const dir = path.dirname(from);
  for (const m of html.matchAll(/\b(?:href|action)\s*=\s*["']([^"'#?]+)[^"']*["']/gi)) {
    let target = m[1];
    try { target = decodeURI(target); } catch { /* giữ nguyên chữ gốc */ }
    if (!/^[a-z][a-z0-9+.-]*:/i.test(target) && path.resolve(dir, target) === to) return true;
  }
  let js = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n');
  for (const m of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"'?]+)/gi)) {
    const file = path.resolve(dir, m[1]);
    if (!/^[a-z]+:/i.test(m[1]) && fs.existsSync(file)) js += fs.readFileSync(file, 'utf8');
  }
  return js.includes(path.basename(to));
}

function check(files, notes) {
  const result = { status: 'UNKNOWN', notes, roles: [], errors: [], warnings: [], note: '' };
  if (!fs.existsSync(notes)) return { ...result, note: 'không có DESIGN-NOTES.md cạnh trang' };
  const roles = readRoles(fs.readFileSync(notes, 'utf8'));
  if (!roles || !roles.length) return { ...result, note: 'chưa điền bảng "Vai trò người dùng" trong DESIGN-NOTES.md (workflows/user-roles.md)' };
  const base = path.dirname(path.resolve(notes));
  const cache = new Map();
  const read = (file) => { if (!cache.has(file)) cache.set(file, strip(fs.readFileSync(file, 'utf8'))); return cache.get(file); };
  const used = new Set();
  const { errors, warnings } = result;
  for (const role of roles) {
    const lacks = [['job', 'việc cần xong'], ['worry', 'điều lo khi bấm'], ['path', 'đường đi']].filter(([key]) => !role[key]).map(([, name]) => name);
    const walk = steps(role.path);
    if (role.path && !walk.length) lacks.push('đường đi bằng tên file hoặc #id');
    if (lacks.length) warnings.push({ rule: 'role-incomplete', message: `vai trò "${role.role}" chưa có ${lacks.join(', ')}` });
    let before = '';
    for (const step of walk) {
      const file = step.file ? path.resolve(base, step.file) : before || files[0];
      if (!fs.existsSync(file)) { errors.push({ rule: 'role-page-missing', message: `vai trò "${role.role}": không có trang ${step.file}` }); before = ''; continue; }
      used.add(file);
      if (step.id && !hasId(read(file), step.id)) errors.push({ rule: 'role-page-missing', message: `vai trò "${role.role}": ${path.basename(file)} không có #${step.id}` });
      if (before && before !== file && !leadsTo(before, file, read(before))) {
        errors.push({ rule: 'role-dead-end', message: `vai trò "${role.role}" kẹt ở ${path.basename(before)}: không có liên kết sang ${path.basename(file)}` });
      }
      before = file;
    }
  }
  if (roles.length < 2 || roles.length > 4) warnings.push({ rule: 'role-too-short', message: `${roles.length} vai trò; thường cần 2 đến 4, kể cả người quay lại sau khi đã mua hoặc đăng ký` });
  if (files.length > 1) {
    for (const file of files) if (!used.has(file)) warnings.push({ rule: 'page-no-role', message: `${path.basename(file)} không nằm trên đường đi của vai trò nào` });
  }
  return { ...result, status: errors.length ? 'FAIL' : 'PASS', roles: roles.map((role) => role.role) };
}

function main(argv) {
  const inputs = [];
  let notes = '';
  let json = '';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--notes') notes = argv[++i] || '';
    else if (argv[i] === '--json') json = argv[++i] || '';
    else if (argv[i].startsWith('-')) { inputs.length = 0; break; } else inputs.push(argv[i]);
  }
  if (!inputs.length) {
    process.stdout.write(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*?/, '').replace(/^ \* ?/gm, ''));
    return argv.some((arg) => arg === '-h' || arg === '--help') ? 0 : 2;
  }
  const files = collect(inputs);
  const dir = fs.statSync(path.resolve(inputs[0])).isDirectory() ? path.resolve(inputs[0]) : path.dirname(path.resolve(inputs[0]));
  const result = check(files, notes || path.join(dir, 'DESIGN-NOTES.md'));
  if (json) fs.writeFileSync(json, `${JSON.stringify(result, null, 2)}\n`);
  for (const item of result.errors) process.stdout.write(`  lỗi      ${item.rule}: ${item.message}\n`);
  for (const item of result.warnings) process.stdout.write(`  cảnh báo ${item.rule}: ${item.message}\n`);
  process.stdout.write(`${result.status}  vai trò người dùng: ${result.note || `${result.roles.length} vai trò, ${result.errors.length} lỗi, ${result.warnings.length} cảnh báo`}\n`);
  return { PASS: 0, FAIL: 1, UNKNOWN: 2 }[result.status];
}

module.exports = { readRoles, steps, check };
if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (err) {
    process.stderr.write(`role-check: ${err.message}\n`);
    process.exitCode = 2;
  }
}
