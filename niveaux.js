/* Les trois niveaux se montrent en boucle ; le visiteur peut en choisir un. */
(function () {
  var boite = document.querySelector('.niveaux'); if (!boite) return;
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches, boutons = [].slice.call(boite.querySelectorAll('.choix-niveau button'));
  var rangs = [].slice.call(boite.querySelectorAll('.rang')), ecu = boite.querySelector('.ecu'), compte = boite.querySelector('.compte-niveau'), tour = 0, touche = false, sens = document.documentElement.dir === 'rtl' ? -1 : 1;
  function dans(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function milieu(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  async function met(n) {
    var moi = ++tour, masques = rangs.filter(function (r) { return +r.dataset.niveau <= n; }).length;
    boutons.forEach(function (b, i) { b.setAttribute('aria-pressed', i + 1 === n); });
    ecu.style.setProperty('--e', [.72, .86, 1][n - 1]);
    compte.textContent = compte.dataset.modele.replace('{n}', n).replace('{m}', masques).replace('{t}', rangs.length);
    if (calme || !ecu.animate) { rangs.forEach(function (r) { r.classList.toggle('bloque', +r.dataset.niveau <= n); }); return; }
    var vertical = matchMedia('(max-width: 720px)').matches, b = milieu(ecu.getBoundingClientRect());
    var envois = rangs.map(function (r) { var e = r.querySelector('.envoi'); e.getAnimations().forEach(function (a) { a.cancel(); }); e.style.opacity = 0; r.classList.remove('bloque'); return e; });
    var places = envois.map(function (e) { return milieu(e.getBoundingClientRect()); });
    rangs.forEach(async function (r, i) {
      await dans((vertical ? rangs.length - 1 - i : i) * 260); /* de haut en bas : celui du fond passe en premier */ if (moi !== tour) return;
      var e = envois[i], bloque = +r.dataset.niveau <= n, dx = b.x - places[i].x, dy = b.y - places[i].y;
      e.style.opacity = '';
      /* départ, passage au centre du bouclier, arrivée dans le téléphone */
      var depart = vertical ? '0 ' + (dy - 110) + 'px' : (dx - 118 * sens) + 'px 0', centre = vertical ? '0 ' + dy + 'px' : dx + 'px ' + dy * .45 + 'px';
      var a = e.animate([{ translate: depart, opacity: 0, scale: .9 }, { opacity: 1, offset: .2 }, { translate: centre, opacity: 1, scale: .8, offset: .5 }, { translate: '0 0', opacity: 1, scale: 1 }], { duration: 1250, easing: 'linear' });
      await dans(625); if (moi !== tour) return;
      if (bloque) { r.classList.add('bloque'); ecu.animate([{ rotate: '0deg' }, { rotate: i % 2 ? '7deg' : '-7deg', filter: 'drop-shadow(0 0 22px #E9BD62) brightness(1.25)' }, { rotate: '0deg' }], { duration: 330, easing: 'ease-out' }); }
    });
  }
  boutons.forEach(function (b, i) { b.addEventListener('click', function () { touche = true; met(i + 1); }); });
  /* Deux mini flèches : on voit qu'on peut passer d'un niveau à l'autre à son rythme. Leur nom est celui du niveau visé. */
  var choix = boite.querySelector('.choix-niveau'), ligne = document.createElement('div');
  ligne.className = 'ligne-niveaux'; choix.parentNode.insertBefore(ligne, choix); ligne.appendChild(choix);
  function actuel() { return boutons.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; }); }
  var fleches = [-1, 1].map(function (pas) {
    var f = document.createElement('button');
    f.type = 'button'; f.className = 'fleche-niveau ' + (pas < 0 ? 'avant' : 'apres');
    f.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (pas < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>';
    f.addEventListener('click', function () { touche = true; met((actuel() + pas + 3) % 3 + 1); nomme(); });
    ligne.appendChild(f); return f;
  });
  function nomme() { fleches.forEach(function (f, i) { var b = boutons[(actuel() + (i ? 1 : 2)) % 3]; f.setAttribute('aria-label', b.querySelector('strong').textContent); }); }
  nomme(); choix.addEventListener('click', nomme);
  if (calme || !('IntersectionObserver' in window)) { met(2); return; }
  /* En boucle 1, 2, 3 tant que c'est à l'écran ; au retour, on repart du niveau 1. Un clic arrête la boucle sur le niveau choisi. */
  var boucle = 0, lance = false;
  async function tourne() {
    var moi = ++boucle; lance = true; touche = false;
    for (var n = 1; moi === boucle && !touche; n = n % 3 + 1) { met(n); await dans(5200); }
  }
  new IntersectionObserver(function (l) {
    var e = l[l.length - 1];
    if (!e.isIntersecting) { if (lance) { lance = false; boucle++; tour++; } }
    else if (!lance && e.intersectionRatio >= .4) tourne();
  }, { threshold: [0, .4] }).observe(boite.querySelector('.passage'));
})();
