/* Sophie : l'interrupteur Sans / Avec. Il se montre une fois tout seul, puis il est au visiteur. */
(function () {
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.choix').forEach(function (c) {
    var b = c.querySelectorAll('.bascule button'), touche = false;
    function met(sans) {
      c.classList.toggle('sans', sans); c.classList.add('change');
      b[0].setAttribute('aria-pressed', sans); b[1].setAttribute('aria-pressed', !sans);
    }
    b[0].addEventListener('click', function () { touche = true; met(true); });
    b[1].addEventListener('click', function () { touche = true; met(false); });
    if (calme || !('IntersectionObserver' in window)) return;
    met(true);
    var o = new IntersectionObserver(function (l) {
      if (!l.some(function (e) { return e.isIntersecting; })) return;
      o.disconnect(); setTimeout(function () { if (!touche) met(false); }, 3600);
    }, { threshold: .55 });
    o.observe(c.querySelector('.tel'));
  });
})();
/* Karim : la question de Cocorico, comme dans l'appli. Lire fait tomber un morceau du cœur, refuser en rend un. */
(function () {
  var tel = document.querySelector('.nuit'); if (!tel) return;
  var q = tel.querySelector('.question'), ordre = [4, 5, 2, 3, 0, 1], perdus = 0, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pages = {}; q.querySelectorAll('[data-page]').forEach(function (p) { pages[p.dataset.page] = p; });
  var boite = q.querySelector('.coeur'), phrase = q.querySelector('.phrase'), entier = boite.querySelector('.entier'), morceaux = [].slice.call(boite.querySelectorAll('.morceau'));
  function dans(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function page(nom) { Object.keys(pages).forEach(function (k) { pages[k].hidden = k !== nom; }); }
  function montre(n) {
    entier.style.opacity = n ? 0 : 1;
    morceaux.forEach(function (m, i) { m.className = 'morceau' + (ordre.indexOf(i) < n ? ' perdu' : ''); m.style.opacity = n ? '' : 0; });
  }
  function bat() { boite.classList.remove('bat'); void boite.offsetWidth; boite.classList.add('bat'); }
  function question() { page('question'); }
  q.querySelector('.non').addEventListener('click', async function () {
    var avant = perdus; perdus = Math.max(0, perdus - 1);
    var T = document.body.dataset; phrase.textContent = avant === 0 ? (T.entier || "Bien joué, tu t'es protégé.\nTon cœur est entier.") : (T.morceau || "Bien joué, tu t'es protégé.\nUn morceau de ton cœur revient.");
    page('coeur'); montre(avant);
    if (avant) { await dans(200); var m = morceaux[ordre[perdus]]; m.className = 'morceau revient'; await dans(calme ? 0 : 750); montre(perdus); }
    bat(); await dans(2600); question();
  });
  q.querySelector('.oui').addEventListener('click', async function () {
    var avant = perdus; perdus = Math.min(6, perdus + 1);
    phrase.textContent = document.body.dataset.aie || 'Aïe… ce message fait du mal.'; page('coeur'); montre(avant);
    tel.classList.remove('rougit'); void tel.offsetWidth; tel.classList.add('rougit');
    await dans(250);
    if (avant < 6) {
      morceaux.forEach(function (m) { m.style.opacity = ''; }); entier.style.opacity = 0; await dans(420);
      var i = ordre[avant], m = morceaux[i]; m.style.setProperty('--x', i % 2 ? '14px' : '-14px'); m.style.setProperty('--r', i % 2 ? '28deg' : '-28deg');
      bat(); m.classList.add('chute'); await dans(calme ? 0 : 1050); montre(perdus);
    }
    await dans(1100);
    if (perdus === 6) { phrase.textContent = document.body.dataset.vide || "Ton cœur a perdu tous ses morceaux aujourd'hui.\nPrends soin de toi."; await dans(3200); }
    page('message');
    for (var s = 8; s > 0; s--) { q.querySelector('.compte').textContent = (document.body.dataset.fermeture || 'Fermeture dans {s} s').replace('{s}', s); await dans(1000); }
    question();
  });
  montre(0); question();
})();
