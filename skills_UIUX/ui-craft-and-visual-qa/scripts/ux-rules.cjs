'use strict';
/**
 * Lỗi trải nghiệm hay gặp trên website, đọc được từ nguồn HTML (static-check gọi). Không phải luật phong cách:
 * luôn chạy. Luật cần đo trên trang đã dựng nằm ở taste-check/ux.js; luật cần bấm thử nằm ở scripts/landing-flow.cjs.
 *
 *   placeholder-label   (lỗi) ô nhập chỉ có placeholder, gõ vào là mất tên ô
 *   select-preselected  ô chọn trong form chọn sẵn mục đầu, người dùng dễ gửi nhầm
 *   input-type          ô điện thoại hoặc email không khai type="tel" / type="email"
 *   vague-error         lời báo lỗi không nói cần sửa gì
 *   vague-link          cùng một nhãn chung chung ("Xem thêm") dẫn tới nhiều nơi khác nhau
 *   foreign-label       trang tiếng Việt có nút tiếng Anh
 *   phone-plain         số điện thoại ở chân trang hoặc địa chỉ không bấm gọi được
 */
const attr = (tag, name) => { const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag); return m ? (m[1] ?? m[2] ?? m[3]) : null; };
const has = (tag, name) => new RegExp(`\\s${name}(?=[\\s=>/])`, 'i').test(tag);
const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const VAGUE_ERROR = /^(?:có )?(?:lỗi|đã xảy ra lỗi|có lỗi xảy ra|không hợp lệ|dữ liệu không hợp lệ|sai|sai định dạng|bắt buộc|error|invalid|required|something went wrong)[.!]?$/i;
const VAGUE_LINK = /^(?:xem thêm|xem|xem ngay|chi tiết|xem chi tiết|tìm hiểu thêm|tìm hiểu|tại đây|bấm vào đây|đọc tiếp|khám phá|read more|learn more)$/i;
const ENGLISH = /^(?:submit|send|learn more|read more|get started|contact us|sign up|sign in|log in|login|subscribe|buy now|shop now|add to cart|next|previous|back|close|home|about us|view all|see more|book now)$/i;
const PHONE = /(?<![\d.])(?:\+84|0)(?:[ .-]?\d){8,10}(?![\d.]*\d)/;

function uxRules(source, err, warn) {
  const html = source.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, ' ');
  const labels = new Map([...html.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/gi)].map((m) => [attr(`<label ${m[1]}>`, 'for'), textOf(m[2])]));
  const wrapped = [...html.matchAll(/<label\b[^>]*>[\s\S]*?<\/label>/gi)].map((m) => [m.index, m.index + m[0].length, textOf(m[0])]);

  for (const m of html.matchAll(/<(input|textarea)\b[^>]*>/gi)) {
    const tag = m[0];
    const type = (attr(tag, 'type') || 'text').toLowerCase();
    if (/^(?:hidden|submit|button|reset|image|checkbox|radio|range|file|color)$/.test(type)) continue;
    const around = wrapped.find(([from, to]) => m.index > from && m.index < to);
    const label = labels.get(attr(tag, 'id')) || (around && around[2]) || attr(tag, 'aria-label') || '';
    const named = label || has(tag, 'aria-labelledby') || attr(tag, 'title');
    const hint = attr(tag, 'placeholder') || '';
    if (!named && hint) err('placeholder-label', `ô "${hint.slice(0, 40)}" chỉ có placeholder: gõ vào là mất tên ô; thêm <label>`);
    const name = `${label || hint} ${attr(tag, 'name') || ''}`;
    if (type === 'text' && m[1].toLowerCase() === 'input') {
      const mode = attr(tag, 'inputmode');
      if (/số điện thoại|\bsdt\b|\bphone\b/i.test(name) && mode !== 'tel') warn('input-type', `ô "${(label || hint || 'điện thoại').slice(0, 40)}" chưa khai type="tel": điện thoại không mở bàn phím số`);
      else if (/\be-?mail\b/i.test(name) && mode !== 'email') warn('input-type', `ô "${(label || hint || 'email').slice(0, 40)}" chưa khai type="email": điện thoại không hiện phím @`);
    }
  }

  for (const form of html.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/gi)) {
    // Bộ lọc, ô sắp xếp, tìm kiếm có mặc định là đúng; chỉ soát form gửi thông tin của người dùng.
    if (/role=["']?search/i.test(form[0]) || !/<(?:input|textarea)\b(?![^>]*type=["']?(?:hidden|search|submit))/i.test(form[1])) continue;
    for (const m of form[1].matchAll(/<select\b[^>]*>([\s\S]*?)<\/select>/gi)) {
      const options = [...m[1].matchAll(/<option\b([^>]*)>([\s\S]*?)(?=<option\b|<\/option>|$)/gi)].map((o) => ({ tag: `<option ${o[1]}>`, text: textOf(o[2]) }));
      if (options.length < 3 || options.some((o) => has(o.tag, 'selected'))) continue;
      const value = attr(options[0].tag, 'value') ?? options[0].text;
      if (value.trim() === '' || /^(?:chọn|--|tất cả|bất kỳ|không|chưa)/i.test(options[0].text)) continue;
      const label = labels.get(attr(m[0], 'id')) || attr(m[0], 'aria-label') || attr(m[0], 'name') || '';
      warn('select-preselected', `ô chọn "${label.slice(0, 40)}" chọn sẵn "${options[0].text.slice(0, 40)}": người dùng dễ gửi nhầm; thêm <option value="">Chọn ...</option> ở đầu, hoặc đánh dấu selected nếu cố ý`);
    }
  }

  for (const m of html.matchAll(/<([a-z]+)\b[^>]*(?:role=["']?alert|class=["'][^"']*error)[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = textOf(m[2]);
    if (VAGUE_ERROR.test(text)) warn('vague-error', `lời báo lỗi "${text}" không nói cần sửa gì; ghi đúng điều cần làm, kèm ví dụ`);
  }

  const targets = new Map();
  for (const m of html.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const tag = `<${m[1]} ${m[2]}>`;
    const text = textOf(m[3]);
    if (/<html\b[^>]*\blang=["']?vi/i.test(html) && ENGLISH.test(text)) warn('foreign-label', `trang tiếng Việt có nút "${text}"; viết bằng tiếng Việt, nói rõ điều sẽ xảy ra`);
    if (m[1].toLowerCase() !== 'a' || !VAGUE_LINK.test(text) || attr(tag, 'aria-label') || has(tag, 'aria-labelledby')) continue;
    const key = text.toLowerCase();
    targets.set(key, (targets.get(key) || new Set()).add(attr(tag, 'href')));
  }
  for (const [text, hrefs] of targets) if (hrefs.size >= 2) warn('vague-link', `${hrefs.size} liên kết cùng tên "${text}" dẫn tới ${hrefs.size} nơi khác nhau; tên phải nói rõ sẽ xem gì`);

  for (const m of html.matchAll(/<(footer|address)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = textOf(m[2].replace(/<a\b[\s\S]*?<\/a>/gi, ' | '));
    const phone = PHONE.exec(text);
    if (phone) warn('phone-plain', `số ${phone[0].trim()} không bấm gọi được; bọc bằng <a href="tel:...">`);
  }
}

module.exports = { uxRules };
