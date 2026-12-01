'use strict';
/**
 * Luật phong cách: gu riêng (tối giản, ít màu, không gradient...), không phải lỗi chất lượng.
 * Mặc định checker bỏ các luật này để repo dùng được cho mọi phong cách. Bật lại bằng
 * --style toi-gian khi brief chọn bộ gu tối giản (foundations/styles/toi-gian.md).
 * Thêm luật mới thì xếp vào đây nếu nó chỉ đúng với một phong cách.
 */
const STYLES = ['toi-gian'];
const STYLE_RULES = new Set([
  // taste-check
  'card-padding', 'highlight', 'left-bar', 'card-inset', 'card-wide', 'decor-texture', 'eyebrow', 'glow',
  'gradient-surface', 'tile-rainbow', 'chart-donut', 'chart-gauge', 'chart-legend', 'colors', 'coverage',
  'flat-scale', 'panel-orphan', 'panel-void', 'thin-highlight', 'void', 'dot', 'emoji', 'subtitle',
  // static-check
  'generic-font', 'purple-gradient', 'arrow', 'eyebrow',
  // flow-check
  'caption', 'disabled-reason', 'label-long', 'time-no-date',
]);

function checkStyle(style) {
  if (style && !STYLES.includes(style)) throw new Error(`--style phải là ${STYLES.join(', ')}`);
  return style || '';
}

/** Giữ mọi mục khi đã chọn bộ gu; không chọn thì bỏ mục thuộc luật phong cách. */
function keep(items, style) {
  return style ? items : items.filter((item) => !STYLE_RULES.has(item.rule));
}

module.exports = { STYLES, STYLE_RULES, checkStyle, keep };
