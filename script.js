{
  const $ = id => document.getElementById(id), root = document.documentElement, menu = $('menu'), nav = $('nav');

  // theme and phone menu
  $('theme').onclick = () => {
    const now = root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
    root.dataset.theme = now === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme) } catch (e) {}
  };
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open) };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = () => setMenu(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus() } });
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) nav.querySelectorAll('a').forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main>section[id]').forEach(s => spy.observe(s));

  // the fault detection demo: made-up readings, with six one-off spikes and two real faults
  {
    const box = $('demo'), N = 48, faults = [[20, 21], [36, 40]], spikes = { 5: 88, 11: 76, 16: 92, 27: 81, 31: 95, 45: 85 };
    const data = Array.from({ length: N }, (_, i) => spikes[i] || (faults.some(([a, b]) => i >= a && i <= b) ? 84 + i * 7 % 13 : 30 + (i * 37 % 23)));
    let need = 2, limit = 66;
    const controls = document.createElement('div');
    controls.innerHTML = '<fieldset><legend>Raise an alarm after</legend><div class="pick">' + ['1 bad reading', '2 in a row', '3 in a row'].map((t, i) => '<button type="button" data-n="' + (i + 1) + '">' + t + '</button>').join('') + '</div></fieldset><label>Threshold<input type="range" min="40" max="98" value="66"></label><output aria-live="polite"></output><p class="small">Made-up readings to show the idea, not Vodafone data. Gold bars raise an alarm. White bars cross the threshold but are ignored.</p>';
    box.append(controls);
    const out = controls.querySelector('output'), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
    const draw = () => {
      const over = data.map(v => v > limit), runs = [];
      for (let i = 0; i < N; i++) if (over[i]) { let k = i; while (over[k + 1]) k++; runs.push([i, k]); i = k }
      const alarms = runs.filter(([a, b]) => b - a + 1 >= need), hit = ([a, b]) => alarms.some(([c, d]) => c <= b && d >= a);
      const caught = faults.filter(hit).length, wrong = alarms.filter(([a, b]) => !faults.some(([c, d]) => a <= d && b >= c)).length;
      const y = v => 176 - v * 1.6;
      $('chart').innerHTML = '<svg viewBox="0 0 480 208" role="img" aria-label="Bar chart of 48 readings with an alarm threshold">' + data.map((v, i) => '<rect x="' + (i * 10 + 1) + '" y="' + y(v) + '" width="8" height="' + v * 1.6 + '" fill="' + (!over[i] ? '#a9707f' : alarms.some(([a, b]) => i >= a && i <= b) ? '#e9b06a' : '#fff') + '"/>').join('') + '<path d="M0 ' + y(limit) + 'H480" stroke="#fff" stroke-width="2" stroke-dasharray="3 6"/>' + faults.map(([a, b]) => '<path d="M' + (a * 10 + 1) + ' 183H' + (b * 10 + 9) + '" stroke="#fff" stroke-width="3"/><text x="' + ((a + b + 1) * 5) + '" y="203" font-size="20" text-anchor="middle" fill="#fff">Real fault</text>').join('') + '</svg>';
      controls.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === need));
      out.textContent = plural(wrong, 'false alarm') + '. ' + caught + ' of 2 real faults caught.';
    };
    controls.querySelector('.pick').onclick = e => { const b = e.target.closest('button'); if (b) { need = +b.dataset.n; draw() } };
    controls.querySelector('input').oninput = e => { limit = +e.target.value; draw() };
    draw();
  }

  // the route: one line from the photo, down the side of each place, to the email address.
  // Between places it crosses the page as a burst of signal.
  const svg = $('route'), main = $('main'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const NS = 'http://www.w3.org/2000/svg', el = (tag, cls) => { const n = document.createElementNS(NS, tag); n.setAttribute('class', cls); svg.append(n); return n };
  const bed = el('path', 'bed'), live = el('path', 'live');
  const stops = [...document.querySelectorAll('[data-stop]')].map(node => ({ node, dot: el('circle', 'stop') }));
  const head = el('circle', 'head');
  let total = 1, table = [], shown = 0, frame = 0, last = 0;

  const build = () => {
    const box = main.getBoundingClientRect(), W = box.width, narrow = W < 860;
    const top = n => n.getBoundingClientRect().top - box.top, gut = parseFloat(getComputedStyle(document.querySelector('header')).paddingLeft);
    const left = narrow ? gut * .6 : gut + 8, right = W - left, r = narrow ? 18 : 40;
    const photo = document.querySelector('.hero>img').getBoundingClientRect();
    let x = narrow ? right : photo.left - box.left + photo.width * .55, d = `M${x} ${photo.bottom - box.top}`;
    document.querySelectorAll('.hop').forEach(h => {
      const to = h.dataset.to === 'right' ? right : left, dir = Math.sign(to - x), y = top(h) + h.offsetHeight * .5;
      const a = x + dir * r, b = to - dir * r, n = Math.round(Math.abs(b - a) / (narrow ? 30 : 62)), amp = h.offsetHeight * .3;
      d += `L${x} ${y - r}Q${x} ${y} ${a} ${y}`;
      for (let i = 1, m = n * 28; i <= m; i++) { const t = i / m; d += `L${(a + (b - a) * t).toFixed(1)} ${(y - Math.sin(t * n * Math.PI * 2) * amp * Math.sin(t * Math.PI) ** 2).toFixed(1)}` }
      d += `Q${to} ${y} ${to} ${y + r}`; x = to;
    });
    stops.forEach(s => { s.y = top(s.node) + s.node.offsetHeight / 2; s.dot.setAttribute('cy', s.y); s.dot.setAttribute('r', narrow ? 6 : 10) });
    d += `L${x} ${stops.at(-1).y}`;
    [bed, live].forEach(p => p.setAttribute('d', d));
    total = live.getTotalLength(); live.style.strokeDasharray = `${total} ${total}`;
    // how far along the line each height on the page is
    table = []; let far = 0;
    for (let i = 0, m = 500; i <= m; i++) { const l = total * i / m, p = live.getPointAtLength(l); far = Math.max(far, p.y); table.push([far, l]) }
    stops.forEach(s => { let lo = 0, hi = total, best = total; for (let i = 0; i <= 500; i++) if (table[i][0] >= s.y) { best = table[i][1]; break } s.at = best; s.dot.setAttribute('cx', live.getPointAtLength(best).x) });
    head.setAttribute('r', narrow ? 6 : 8);
    paint();
  };
  const goal = () => {
    if (calm.matches || innerHeight + scrollY >= root.scrollHeight - 4) return total;
    const y = innerHeight * .62 - main.getBoundingClientRect().top;
    let l = 0; for (const [ty, tl] of table) { if (ty > y) break; l = tl } return l;
  };
  const paint = () => {
    live.style.strokeDashoffset = total - shown;
    const p = live.getPointAtLength(shown); head.setAttribute('cx', p.x); head.setAttribute('cy', p.y);
    stops.forEach(s => s.dot.classList.toggle('on', shown >= s.at - 12));
  };
  const step = now => {
    const g = goal(), dt = Math.min(now - (last || now - 16), 100); last = now;
    // after a long jump, skip most of the way so the line is never far behind
    if (Math.abs(g - shown) > 1600) shown = g - Math.sign(g - shown) * 1600;
    shown = calm.matches || Math.abs(g - shown) < 1 ? g : g - (g - shown) * Math.exp(-dt / 160);
    paint(); frame = Math.abs(g - shown) < 1 ? (last = 0) : requestAnimationFrame(step);
  };
  const run = () => { if (!frame) frame = requestAnimationFrame(step) };
  addEventListener('scroll', run, { passive: true });
  const ro = new ResizeObserver(() => { build(); run() }); ro.observe(main);
}
