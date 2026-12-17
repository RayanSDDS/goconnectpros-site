// Comportements communs à toutes les pages : apparitions, filtres du registre, barre de lecture, diagramme animé.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.rise, .bid').forEach((el) => (still ? el.classList.add('in') : io.observe(el)));

  const bids = [...document.querySelectorAll('.bid[data-kind]')];
  document.querySelectorAll('.filters button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    bids.forEach((c) => c.classList.toggle('hidden', b.dataset.filter !== 'all' && c.dataset.kind !== b.dataset.filter));
  }));

  const mast = document.querySelector('.mast');
  const onScroll = () => { const m = document.documentElement.scrollHeight - innerHeight; mast.style.setProperty('--progress', (m > 0 ? scrollY / m * 100 : 0) + '%'); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const flow = document.getElementById('flow');
  if (flow && window.livingPipeline) {
    livingPipeline(flow, {
      theme: 'light', accent: '#0b5d3b',
      nodes: [
        { id: 'rec', x: 130, y: 250, label: 'Bid results', img: 'assets/img/record.svg' },
        { id: 'town', x: 380, y: 250, label: 'The town', img: 'assets/img/town.svg' },
        { id: 'cp', x: 630, y: 250, label: 'ConnectPros', img: 'assets/img/cp.svg', big: true },
        { id: 'co', x: 880, y: 250, label: 'Contractor', img: 'assets/img/contractor.svg' },
      ],
      route: ['rec', 'town', 'cp', 'co'],
      rounds: ['Signs in Texas', 'Striping in Illinois', 'Signals in Dallas'],
    });
  }
  window.__ready = true;
})();
