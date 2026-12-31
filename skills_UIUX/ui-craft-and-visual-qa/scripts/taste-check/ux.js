/* taste-check: lỗi trải nghiệm hay gặp trên website, đo trên trang đã dựng (không phải luật phong cách, luôn chạy).
 * Chạy trong trang (Playwright evaluate), không phải module Node. Luật đọc từ nguồn nằm ở ux-rules.cjs. */
const uxRules = {
  page(ctx) {
    const { root, all, isPart, errors, warnings } = ctx;
    if (isPart) return;
    const phone = innerWidth <= 480;

    // Safari iOS tự phóng to trang khi chạm vào ô nhập có chữ dưới 16 px.
    if (phone) {
      const small = all.filter((el) => /^(?:INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(?:checkbox|radio|range|button|submit|hidden|file)$/.test(el.type) && parseFloat(getComputedStyle(el).fontSize) < 16);
      if (small.length) warnings.push({ rule: 'input-zoom', message: `${small.length} ô nhập có chữ dưới 16px (${describe(small[0])}): iPhone tự phóng to trang khi chạm vào` });
    }

    for (const el of all) {
      if (el.tagName !== 'IMG' || !el.naturalWidth || !el.naturalHeight || /\.svg(?:$|[?#])/i.test(el.currentSrc) || getComputedStyle(el).objectFit !== 'fill') continue;
      const st = getComputedStyle(el);
      const w = el.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
      const h = el.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
      if (w < 48 || h < 48) continue;
      const stretch = (w / h) / (el.naturalWidth / el.naturalHeight);
      if (stretch > 1.08 || stretch < 0.92) errors.push({ rule: 'image-distorted', message: `Ảnh bị kéo méo ${Math.round(Math.abs(stretch > 1 ? stretch - 1 : 1 / stretch - 1) * 100)}%: ${describe(el)} (đặt object-fit: cover hoặc giữ đúng tỉ lệ)` });
    }

    if (root !== document.body || !root.querySelector('main')) return;

    if (innerWidth >= 1000) {
      for (const el of all) {
        if (el.tagName !== 'P' || el.textContent.trim().length < 200) continue;
        const lines = new Set(textRects(el).map((r) => Math.round(r.top / 4))).size;
        const perLine = el.textContent.trim().length / Math.max(lines, 1);
        if (perLine > 105) { warnings.push({ rule: 'line-length', message: `Dòng chữ quá dài, khoảng ${Math.round(perLine)} ký tự: ${describe(el)} (giữ 45 đến 90)` }); break; }
      }
    }

    // Nút chính của khối đầu trang phải thấy được mà không cuộn trên điện thoại.
    const first = root.querySelector('main section, main > div');
    if (phone && first && first.querySelector('h1') && !first.querySelector('form')) {
      const filled = [...first.querySelectorAll('a[href], button')].filter(visible).filter((el) => {
        const box = el.getBoundingClientRect();
        const bg = getComputedStyle(el).backgroundColor;
        return box.height >= 36 && box.width >= 64 && !/rgba\([^)]*, 0\)|transparent/.test(bg);
      });
      if (filled.length && filled.every((el) => el.getBoundingClientRect().top + scrollY > innerHeight - 24)) {
        warnings.push({ rule: 'first-action', message: `Nút chính nằm dưới màn đầu trên điện thoại (${Math.round(filled[0].getBoundingClientRect().top + scrollY)}px): ${describe(filled[0])}. Rút chữ hoặc ảnh để thấy nút mà không cuộn` });
      }
    }

    const cover = all.find((el) => {
      if (getComputedStyle(el).position !== 'fixed' || getComputedStyle(el).pointerEvents === 'none') return false;
      const r = el.getBoundingClientRect();
      return r.width * r.height > innerWidth * innerHeight * 0.5 && el.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2));
    });
    if (cover) warnings.push({ rule: 'popup-on-load', message: `Lớp phủ che trang ngay khi mở: ${describe(cover)}. Để người dùng xem nội dung trước; mở khi họ chủ động bấm` });
  },
};
