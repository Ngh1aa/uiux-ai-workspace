/* Khung landing kiểu biên tập: chuyển động kể chuyện có bản tĩnh và form có màn kết quả. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Chuyển động kể chuyện: dòng chữ trồi lên, ảnh mở dần, đoạn tuyên bố sáng dần theo cuộn.
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-lines], [data-img]').forEach((el) => io.observe(el));

    const words = document.querySelector('[data-words]');
    if (words) {
      const text = words.textContent.trim();
      words.setAttribute('aria-label', text);
      words.innerHTML = text.split(/\s+/).map((word) => `<span class="w" aria-hidden="true">${word}</span>`).join(' ');
      const spans = [...words.querySelectorAll('.w')];
      const tick = () => {
        const box = words.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (innerHeight * 0.88 - box.top) / (innerHeight * 0.5 + box.height)));
        const lit = Math.round(progress * spans.length);
        spans.forEach((span, index) => span.classList.toggle('on', index < lit));
      };
      addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
      addEventListener('resize', tick);
      tick();
    }
  }

  // Form có màn kết quả (nhận tin, đặt chỗ...). Chịu được form nhiều trường và màn kết quả không có nút [data-done].
  //   - Nút gửi khoá tới khi mọi ô chữ có `required` (hoặc ô duy nhất) đã nhập.
  //   - Lỗi chỉ hiện sau khi bấm gửi, ở đúng trường (email, tel kiểm định dạng; ô khác dùng checkValidity).
  //   - Gửi đúng: điền [data-result-<name>] bằng giá trị ô cùng name (select lấy chữ của lựa chọn),
  //     [data-result-time] bằng giờ gửi; ẩn form, hiện [data-result].
  //   - Liên kết ?<name>=<giá trị> chọn sẵn ô cùng name, để "Đặt chỗ lớp này" mở đúng đối tượng.
  const form = document.querySelector('[data-news]');
  if (!form) return;
  const result = document.querySelector('[data-result]');
  const button = form.querySelector('[type="submit"], button:not([type])');
  const fields = [...form.querySelectorAll('input:not([type="hidden"]), select, textarea')];
  const texts = fields.filter((f) => f.tagName !== 'SELECT' && f.type !== 'checkbox' && f.type !== 'radio');
  const needed = fields.filter((f) => f.required && f.type !== 'checkbox' && f.type !== 'radio');
  const gate = needed.length ? needed : texts;
  const pad = (n) => String(n).padStart(2, '0');
  const errorOf = (field) => document.getElementById((field.getAttribute('aria-describedby') || '').split(' ')[0]);
  const PATTERNS = { email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, tel: /^(?=(?:\D*\d){9,12}\D*$)[0-9 +().-]+$/ };
  const valid = (field) => {
    const value = field.value.trim();
    // Ô không bắt buộc để trống là hợp lệ; ô duy nhất của form thì luôn phải nhập (nút gửi đã khoá khi trống).
    if (value === '' && !field.required && gate.length && !gate.includes(field)) return true;
    if (PATTERNS[field.type]) return PATTERNS[field.type].test(value);
    return field.checkValidity();
  };
  const display = (field) => (field.tagName === 'SELECT' ? field.selectedOptions[0]?.textContent.trim() || '' : field.value.trim());

  const params = new URLSearchParams(location.search);
  fields.forEach((field) => {
    const wanted = field.name && params.get(field.name);
    if (!wanted) return;
    if (field.type === 'radio' || field.type === 'checkbox') { if (field.value === wanted) field.checked = true; } else if (field.tagName !== 'SELECT' || [...field.options].some((o) => o.value === wanted)) field.value = wanted;
  });
  const sync = () => { if (button) button.disabled = gate.some((f) => f.value.trim() === ''); };
  sync();
  // Back hoặc tải lại: trình duyệt điền lại ô sau khi script chạy, nên phải tính lại nút gửi.
  addEventListener('pageshow', sync);

  fields.forEach((field) => field.addEventListener('input', () => {
    sync();
    if (field.getAttribute('aria-invalid') === 'true') {
      field.removeAttribute('aria-invalid');
      const error = errorOf(field);
      if (error) error.hidden = true;
    }
  }));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const wrong = fields.filter((field) => !valid(field));
    wrong.forEach((field) => {
      field.setAttribute('aria-invalid', 'true');
      const error = errorOf(field);
      if (error) error.hidden = false;
    });
    if (wrong.length) { wrong[0].focus(); return; }
    if (!result) return;
    fields.forEach((field) => {
      // Tên ô có thể chứa ký tự không hợp lệ trong selector (topics[]): so tên thuộc tính, không dựng selector.
      if (!field.name || ((field.type === 'radio' || field.type === 'checkbox') && !field.checked)) return;
      const slot = [...result.querySelectorAll('*')].find((el) => el.hasAttribute(`data-result-${field.name}`.toLowerCase()));
      if (!slot) return;
      slot.textContent = display(field);
      // Ô không bắt buộc để trống thì ẩn cả dòng, không hiện nhãn mà thiếu giá trị.
      const row = slot.closest('dl > div');
      if (row) row.hidden = slot.textContent === '';
    });
    const now = new Date();
    const time = result.querySelector('[data-result-time]');
    if (time) time.textContent = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    form.hidden = true;
    result.hidden = false;
    result.focus();
  });
  result?.querySelector('[data-done]')?.addEventListener('click', () => {
    form.reset();
    sync();
    result.hidden = true;
    form.hidden = false;
    (gate[0] || fields[0])?.focus();
  });
})();
