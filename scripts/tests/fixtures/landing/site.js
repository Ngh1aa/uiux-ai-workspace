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

  // Nhận tin: nút khoá khi chưa nhập; lỗi chỉ hiện sau khi bấm gửi; gửi xong hiện kết quả.
  const form = document.querySelector('[data-news]');
  if (!form) return;
  const input = form.querySelector('input');
  const button = form.querySelector('button');
  const error = form.querySelector('.field__error');
  const result = document.querySelector('[data-result]');
  const pad = (n) => String(n).padStart(2, '0');

  // Back hoặc tải lại: trình duyệt điền lại ô sau khi script chạy.
  addEventListener('pageshow', () => { button.disabled = input.value.trim() === ''; });
  input.addEventListener('input', () => {
    button.disabled = input.value.trim() === '';
    if (input.getAttribute('aria-invalid') === 'true') { input.removeAttribute('aria-invalid'); error.hidden = true; }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      input.setAttribute('aria-invalid', 'true');
      error.hidden = false;
      input.focus();
      return;
    }
    const now = new Date();
    result.querySelector('[data-result-email]').textContent = email;
    result.querySelector('[data-result-time]').textContent = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    form.hidden = true;
    result.hidden = false;
    result.focus();
  });
  result.querySelector('[data-done]').addEventListener('click', () => {
    form.reset();
    button.disabled = true;
    result.hidden = true;
    form.hidden = false;
    input.focus();
  });
})();
