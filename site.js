document.documentElement.classList.add('js');

// Copier l'email
document.querySelectorAll('.copy').forEach(function (b) {
  b.addEventListener('click', function () {
    var t = b.getAttribute('data-copy'), label = b.textContent;
    function done() { b.textContent = 'Copied'; b.setAttribute('data-done', ''); setTimeout(function () { b.textContent = label; b.removeAttribute('data-done'); }, 1800); }
    if (navigator.clipboard) { navigator.clipboard.writeText(t).then(done, function () { window.prompt('Email', t); }); } else { window.prompt('Email', t); }
  });
});

// Apparition des sections et compteurs, une seule fois quand elles entrent à l'écran
function countUp(el) {
  var end = +el.getAttribute('data-count'), t0 = null, d = 1400;
  function step(t) {
    if (!t0) t0 = t;
    var k = Math.min(1, (t - t0) / d), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
    el.textContent = v.toLocaleString('en-US');
    if (k < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
var seen = new IntersectionObserver(function (entries) {
  entries.forEach(function (en) {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    en.target.querySelectorAll('[data-count]').forEach(countUp);
    seen.unobserve(en.target);
  });
}, { threshold: 0.18 });
document.querySelectorAll('.reveal').forEach(function (el) { seen.observe(el); });

// Cartes : avancent seules, s'arrêtent au survol, se font glisser à la main
var rail = document.querySelector('.rail');
if (rail) {
  var track = rail.querySelector('.track'), pos = 0, speed = 0.45, paused = false, down = false, x0 = 0, s0 = 0, moved = false;
  function half() { return track.scrollWidth / 2; }
  function loop() {
    if (!paused && !down) {
      pos += speed;
      if (pos >= half()) pos -= half();
      rail.scrollLeft = pos;
    } else { pos = rail.scrollLeft; }
    requestAnimationFrame(loop);
  }
  rail.addEventListener('mouseenter', function () { paused = true; });
  rail.addEventListener('mouseleave', function () { paused = false; down = false; rail.classList.remove('dragging'); });
  rail.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;   // au doigt, le défilement natif suffit
    down = true; moved = false; x0 = e.clientX; s0 = rail.scrollLeft;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - x0;
    if (Math.abs(dx) > 4) { moved = true; rail.classList.add('dragging'); }
    rail.scrollLeft = s0 - dx;
    if (rail.scrollLeft >= half()) { rail.scrollLeft -= half(); s0 -= half(); }
    if (rail.scrollLeft <= 0) { rail.scrollLeft += half(); s0 += half(); }
  });
  window.addEventListener('pointerup', function () { if (!down) return; down = false; setTimeout(function () { rail.classList.remove('dragging'); }, 0); });
  rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  rail.addEventListener('touchstart', function () { paused = true; }, { passive: true });
  rail.addEventListener('touchend', function () { setTimeout(function () { paused = false; }, 2500); }, { passive: true });
  requestAnimationFrame(loop);
}
