/* taste-check: dấu hiệu bố cục "mặc định vô thức" (hero-centered, same-cards, all-centered), CRAFT.md mục 2.
 * Chạy trong trang (Playwright evaluate), không phải module Node. Luôn là cảnh báo; chỉ hiện với --generic
 * hoặc --style (style-rules.cjs), vì brief hay mẫu có thể chủ đích chọn đúng các bố cục này.
 * Mỗi luật nhận ctx như các file khác trong thư mục. */
const genericRules = {
  look(ctx) {
    const { root, all, isPart, rootRect, warnings } = ctx;
    if (isPart || rootRect.width < 1000) return;
    const centered = (el) => {
      if (getComputedStyle(el).textAlign !== 'center') return false;
      const rects = textRects(el);
      if (!rects.length) return false;
      const left = Math.min(...rects.map((r) => r.left));
      const right = Math.max(...rects.map((r) => r.right));
      return Math.abs((left + right) / 2 - (rootRect.left + rootRect.width / 2)) < rootRect.width * 0.04;
    };

    // Hero: tiêu đề chính giữa trang, có nút, không có ảnh hay video lớn ở đầu trang.
    const h1 = all.find((el) => el.tagName === 'H1');
    if (h1 && centered(h1)) {
      const hero = h1.closest('section, header, [class*="hero"]') || h1.parentElement;
      const area = hero.getBoundingClientRect();
      const actions = [...hero.querySelectorAll('a, button')].filter(visible);
      const media = [...hero.querySelectorAll('img, video, picture, canvas')].filter(visible)
        .some((el) => { const r = el.getBoundingClientRect(); return r.width * r.height > area.width * area.height * 0.2; });
      const photo = [hero, ...hero.querySelectorAll('*')].some((el) => /url\(/.test(getComputedStyle(el).backgroundImage));
      if (actions.length && !media && !photo) {
        warnings.push({ rule: 'hero-centered', message: `Hero căn giữa chỉ có tiêu đề và nút, không ảnh: ${describe(h1)}. Bố cục mặc định; thử một cấu trúc lấy từ sản phẩm` });
      }
    }

    // Ba khối trở lên đứng một hàng, cùng cấu trúc thẻ, cùng cỡ, chỉ có tiêu đề ngắn và một đoạn ngắn.
    const shape = (el) => [...el.children].filter(visible).map((c) => c.tagName).join('>');
    for (const box of all) {
      const kids = [...box.children].filter(visible);
      if (kids.length < 3 || kids.length > 6) continue;
      const rects = kids.map((k) => k.getBoundingClientRect());
      const row = rects.every((r) => Math.abs(r.top - rects[0].top) < 4 && Math.abs(r.width - rects[0].width) < 4);
      if (!row || rects[0].width < 160) continue;
      const first = shape(kids[0]);
      if (!first || kids.some((k) => shape(k) !== first)) continue;
      const plain = kids.every((k) => k.querySelector('h2, h3, h4') && k.querySelector('p') &&
        !k.querySelector('img, video, picture, table, ul, ol, input, a, button') && k.textContent.trim().length < 160 && !/\d/.test(k.textContent));
      if (plain) {
        warnings.push({ rule: 'same-cards', message: `${kids.length} khối giống hệt nhau, mỗi khối một tiêu đề và một câu: ${describe(kids[0])}. Viết điều cụ thể (số, ảnh, ví dụ) hoặc đổi cấu trúc` });
        break;
      }
    }

    const heads = all.filter((el) => el.tagName === 'H2' && ownText(el));
    if (heads.length >= 2 && heads.every(centered)) {
      warnings.push({ rule: 'all-centered', message: `Cả ${heads.length} tiêu đề section đều căn giữa; đổi nhịp bố cục giữa các section` });
    }
  },
};
