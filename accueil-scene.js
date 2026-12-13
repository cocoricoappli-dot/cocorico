/* La scène des deux téléphones : sortie de l'écran, elle s'arrête ; au retour, elle repart du début. */
(function () {
  var duo = document.querySelector('.duo'); if (!duo || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (l) { duo.classList.toggle('hors', !l[l.length - 1].isIntersecting); }).observe(duo);
})();
/* Profondeur de l'accueil : chaque plan bouge à sa vitesse avec le défilement, et un peu avec la souris.
   Rien ne bouge si le visiteur a demandé moins d'animations. */
(function () {
  var h = document.querySelector('.h-accueil');
  if (!h || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var petit = matchMedia('(max-width: 640px)'), x = 0, y = 0, cx = 0, cy = 0, prevu = false;
  function image() {
    prevu = false;
    var s = Math.min(scrollY, h.offsetHeight) * (petit.matches ? .5 : 1);
    cx += (x - cx) * .09; cy += (y - cy) * .09;
    h.style.setProperty('--sy', s.toFixed(1)); h.style.setProperty('--mx', cx.toFixed(3)); h.style.setProperty('--my', cy.toFixed(3));
    if (Math.abs(x - cx) + Math.abs(y - cy) > .004) demande();
  }
  function demande() { if (!prevu) { prevu = true; requestAnimationFrame(image); } }
  addEventListener('scroll', demande, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    h.addEventListener('pointermove', function (e) { var r = h.getBoundingClientRect(); x = (e.clientX - r.left) / r.width * 2 - 1; y = (e.clientY - r.top) / r.height * 2 - 1; demande(); });
    h.addEventListener('pointerleave', function () { x = y = 0; demande(); });
  }
  demande();
})();
/* Choix de la langue : s'ouvre aussi au passage de la souris, se referme en cliquant ailleurs ou avec Échap */
(function () {
  var d = document.querySelector('.choix-langue details'); if (!d) return;
  var parSouris = 0, fin;
  d.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(fin); if (!d.open) { d.open = true; parSouris = Date.now(); } });
  d.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') fin = setTimeout(function () { d.open = false; }, 250); });
  /* un clic juste après l'ouverture par la souris ne doit pas refermer la liste */
  d.querySelector('summary').addEventListener('click', function (e) { if (d.open && Date.now() - parSouris < 600) e.preventDefault(); });
  document.addEventListener('pointerdown', function (e) { if (!d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
})();
