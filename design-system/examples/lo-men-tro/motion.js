(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  root.classList.add('motion');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-rise], [data-reveal]').forEach((el) => io.observe(el));
  const spin = document.querySelectorAll('[data-spin]');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { spin.forEach((el) => { el.style.transform = `rotate(${(scrollY * Number(el.dataset.spin)).toFixed(2)}deg)`; }); ticking = false; });
  };
  if (spin.length) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
})();
