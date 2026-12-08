/* Profondeur : chaque plan bouge à sa vitesse avec le défilement, et un peu avec la souris. Rien si le visiteur a demandé moins d'animations. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var r = document.documentElement, hs = [].slice.call(document.querySelectorAll('.histoire, .flotte')), petit = matchMedia('(max-width: 720px)');
  var x = 0, y = 0, cx = 0, cy = 0, prevu = false;
  function image() {
    prevu = false; cx += (x - cx) * .09; cy += (y - cy) * .09;
    var v = innerHeight, places = hs.map(function (h) { var b = h.getBoundingClientRect(); return (b.top + b.height / 2 - v / 2) / v; });
    r.style.setProperty('--sy', (Math.max(0, Math.min(scrollY, 900)) * (petit.matches ? .6 : 1)).toFixed(1));
    r.style.setProperty('--mx', cx.toFixed(3)); r.style.setProperty('--my', cy.toFixed(3));
    hs.forEach(function (h, i) { h.style.setProperty('--p', Math.max(-1, Math.min(1, places[i])).toFixed(4)); });
    if (Math.abs(x - cx) + Math.abs(y - cy) > .004) demande();
  }
  function demande() { if (!prevu) { prevu = true; requestAnimationFrame(image); } }
  addEventListener('scroll', demande, { passive: true }); addEventListener('resize', demande);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', function (e) { x = e.clientX / innerWidth * 2 - 1; y = e.clientY / innerHeight * 2 - 1; demande(); });
    r.addEventListener('pointerleave', function () { x = y = 0; demande(); });
  }
  demande();
})();
