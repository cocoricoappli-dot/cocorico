/* Chaque situation se joue quand elle arrive à l'écran, puis tourne en boucle.
   Si on la quitte des yeux et qu'on revient, elle reprend au début. « Revoir la scène » la rejoue tout de suite. */
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var VITESSE = .85; /* scènes 15 % plus rapides (le vol du pigeon, dans histoires.css, suit le même rythme) */
  var PAUSE = 6000; /* temps de lecture avant de recommencer */
  function dans(ms) { return new Promise(function (ok) { setTimeout(ok, ms * VITESSE); }); }
  document.querySelectorAll('.histoire').forEach(function (h) {
    var lui = h.querySelector('.lui .tel'), vous = h.querySelector('.verrou'), bouton = h.querySelector('.revoir');
    if (!bouton) return;
    var messages = [].slice.call(h.querySelectorAll('.lui .fil > *')), alertes = [].slice.call(h.querySelectorAll('.notif')), temps = [].slice.call(h.querySelectorAll('.temps'));
    var tour = 0, enCours = false, vousVu = false, attenteVous = null;
    function prepare() {
      h.classList.add('joue'); h.classList.remove('envoie'); vous.classList.remove('allume'); bouton.hidden = true;
      messages.concat(alertes, temps).forEach(function (m) { m.classList.add('attend'); m.classList.remove('arrive', 'appuie'); });
      h.querySelectorAll('.masque').forEach(function (m) { m.classList.remove('pose', 'brouille'); });
    }
    function montre(m) { m.classList.remove('attend'); m.classList.add('arrive'); }
    function arrivee() { return vousVu ? Promise.resolve() : new Promise(function (ok) { attenteVous = ok; }); }
    async function joue() {
      var moi = ++tour; enCours = true;
      async function pause(ms) { await dans(ms); return moi !== tour; } /* vrai : une autre lecture a pris la suite */
      temps[0].classList.remove('attend'); if (await pause(250)) return;
      for (var i = 0; i < messages.length; i++) {
        var m = messages[i], k = m.classList.contains('masque') ? m : m.querySelector('.masque');
        if (k) k.classList.add('brouille');
        montre(m);
        if (k) { if (await pause(430)) return; k.classList.remove('brouille'); k.classList.add('pose'); temps[1].classList.remove('attend'); if (await pause(430)) return; }
        else if (m.classList.contains('doigt')) { if (await pause(300)) return; m.classList.remove('arrive'); m.classList.add('appuie'); if (await pause(500)) return; }
        else if (await pause(m.classList.contains('jour') ? 160 : 420 + 13 * m.textContent.trim().length)) return;
      }
      temps[1].classList.remove('attend');
      await arrivee(); if (moi !== tour) return;
      h.classList.add('envoie'); if (await pause(1000)) return;
      vous.classList.add('allume'); temps[2].classList.remove('attend');
      for (var j = 0; j < alertes.length; j++) { montre(alertes[j]); if (await pause(650)) return; }
      bouton.hidden = false;
      if (await pause(PAUSE)) return;
      prepare(); joue();
    }
    bouton.addEventListener('click', function () { tour++; enCours = true; prepare(); lui.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(joue, 350); });
    prepare();
    new IntersectionObserver(function (l) {
      vousVu = l[l.length - 1].intersectionRatio >= .3;
      if (vousVu && attenteVous) { attenteVous(); attenteVous = null; }
    }, { threshold: [0, .3] }).observe(vous);
    new IntersectionObserver(function (l) { if (!enCours && l[l.length - 1].intersectionRatio >= .3) joue(); }, { threshold: .3 }).observe(lui);
    /* toute la situation sortie de l'écran : on remet à zéro */
    new IntersectionObserver(function (l) { if (!l[l.length - 1].isIntersecting && enCours) { tour++; enCours = false; prepare(); } }).observe(h);
  });
})();
