/* ===== Configuración =====
   Pegá aquí el ID de tu video de YouTube cuando lo subas.
   Ej.: para https://www.youtube.com/watch?v=AbC123xyz  ->  'AbC123xyz'  */
const PITCH_YOUTUBE_ID = '';

(function () {
  // Menú móvil
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

  // Resaltar sección activa
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => spy.observe(s));

  // Animación al hacer scroll
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => rv.observe(el));

  // Pestañas de cliente ideal
  document.querySelectorAll('.persona-tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.persona-tabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.persona').forEach(p => p.classList.toggle('on', p.id === 'p-' + b.dataset.p));
  }));

  // Lightbox para imágenes
  const lb = document.getElementById('lb');
  document.querySelectorAll('img.zoom').forEach(img => img.addEventListener('click', () => {
    lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; lb.classList.add('on');
  }));
  lb.addEventListener('click', () => lb.classList.remove('on'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });

  // Video del pitch
  if (PITCH_YOUTUBE_ID) {
    document.getElementById('video').innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(PITCH_YOUTUBE_ID) +
      '" title="Pitch de CosechaDirecta GT" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
  }
})();
