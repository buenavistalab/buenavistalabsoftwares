import { mount } from './vista.js';

document.querySelectorAll('.vista canvas').forEach(mount);

{
  const figures = [...document.querySelectorAll('.wall figure')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Filter
  const filter = document.querySelector('.filter');
  filter.hidden = false;
  filter.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    for (const b of filter.children) b.setAttribute('aria-pressed', b === button);
    const kind = button.dataset.filter;
    for (const f of figures) f.hidden = kind !== 'all' && f.dataset.kind !== kind;
    document.querySelector('.tally .big').textContent = figures.filter((f) => !f.hidden).length;
  });

  // Recordings play only while on screen
  if (!still) {
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.play().catch(() => {});
        else target.pause();
      }
    }, { threshold: 0.3 });
    document.querySelectorAll('.wall video').forEach((v) => seen.observe(v));
  }

  // Local time at each address, in turn
  const cities = [['São Paulo', 'America/Sao_Paulo'], ['New Jersey', 'America/New_York'], ['Düsseldorf', 'Europe/Berlin']];
  const place = document.querySelector('.clock .city'), time = document.querySelector('.clock time');
  let turn = 0;
  const tick = () => {
    const [name, timeZone] = cities[turn++ % cities.length];
    place.textContent = name;
    time.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format();
  };
  tick();
  setInterval(tick, 4000);

  // Viewer
  const viewer = document.querySelector('.viewer');
  const stage = viewer.querySelector('.stage');
  const caption = viewer.querySelector('p');
  let current;

  const show = (figure) => {
    current = figure;
    const link = figure.querySelector('a');
    const small = link.firstElementChild;
    const isVideo = small.tagName === 'VIDEO';
    const big = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
      Object.assign(big, { poster: small.poster, muted: true, loop: true, playsInline: true, controls: true, autoplay: !still });
      big.setAttribute('aria-label', small.getAttribute('aria-label'));
    } else {
      big.alt = small.alt;
    }
    big.src = link.href;
    stage.replaceChildren(big);
    caption.replaceChildren(...[...figure.querySelector('figcaption').cloneNode(true).childNodes]);
  };

  const go = (step) => {
    const open = figures.filter((f) => !f.hidden);
    show(open[(open.indexOf(current) + step + open.length) % open.length]);
  };

  for (const figure of figures) {
    figure.querySelector('a').addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      show(figure);
      viewer.showModal();
      document.documentElement.style.overflow = 'hidden';
    });
  }

  viewer.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button?.dataset.go) go(Number(button.dataset.go));
    else if (button || event.target === stage) viewer.close();
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.target.tagName === 'VIDEO') return;
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  });
  viewer.addEventListener('close', () => {
    stage.replaceChildren();
    document.documentElement.style.overflow = '';
  });

  // Contact form (Netlify Forms)
  const form = document.forms.contact;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const status = form.querySelector('.status');
    const button = form.querySelector('button');
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      status.textContent = 'Message sent. We’ll reply by email.';
    } catch {
      status.textContent = 'Your message wasn’t sent. Try again, or write to hi@buenavistalab.com.';
    }
    button.disabled = false;
  });
}
