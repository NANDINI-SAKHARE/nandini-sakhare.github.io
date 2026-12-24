{
  // theme and phone menu
  const root = document.documentElement, menu = document.getElementById('menu'), nav = document.getElementById('nav');
  document.getElementById('theme').onclick = () => {
    const now = root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
    root.dataset.theme = now === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme) } catch (e) {}
  };
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open) };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = () => setMenu(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus() } });

  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    nav.querySelectorAll('a').forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('section[id]').forEach(s => spy.observe(s));
}
