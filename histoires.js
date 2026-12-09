/* Joue chaque situation quand elle arrive à l'écran, une seule fois. « Revoir la scène » la rejoue. */
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var VITESSE = .85; /* scènes 15 % plus rapides (le vol du pigeon, dans histoires.css, suit le même rythme) */
  function dans(ms) { return new Promise(function (ok) { setTimeout(ok, ms * VITESSE); }); }
  function vu(el, part) { return new Promise(function (ok) {
    var o = new IntersectionObserver(function (l) { if (l.some(function (e) { return e.isIntersecting; })) { o.disconnect(); ok(); } }, { threshold: part });
    o.observe(el); }); }
  document.querySelectorAll('.histoire').forEach(function (h) {
    var lui = h.querySelector('.lui .tel'), vous = h.querySelector('.verrou'), bouton = h.querySelector('.revoir');
    if (!bouton) return;
    var messages = [].slice.call(h.querySelectorAll('.lui .fil > *')), alertes = [].slice.call(h.querySelectorAll('.notif')), temps = [].slice.call(h.querySelectorAll('.temps'));
    function prepare() {
      h.classList.add('joue'); h.classList.remove('envoie'); vous.classList.remove('allume'); bouton.hidden = true;
      messages.concat(alertes, temps).forEach(function (m) { m.classList.add('attend'); m.classList.remove('arrive', 'appuie'); });
      h.querySelectorAll('.masque').forEach(function (m) { m.classList.remove('pose'); });
    }
    function montre(m) { m.classList.remove('attend'); m.classList.add('arrive'); }
    async function joue() {
      var arrivee = vu(vous, .3);
      await vu(lui, .3); temps[0].classList.remove('attend'); await dans(250);
      for (var i = 0; i < messages.length; i++) {
        var m = messages[i], k = m.classList.contains('masque') ? m : m.querySelector('.masque');
        if (k) k.classList.add('brouille');
        montre(m);
        if (k) { await dans(430); k.classList.remove('brouille'); k.classList.add('pose'); temps[1].classList.remove('attend'); await dans(430); }
        else if (m.classList.contains('doigt')) { await dans(300); m.classList.remove('arrive'); m.classList.add('appuie'); await dans(500); }
        else await dans(m.classList.contains('jour') ? 160 : 420 + 13 * m.textContent.trim().length);
      }
      temps[1].classList.remove('attend');
      await arrivee; h.classList.add('envoie'); await dans(1000);
      vous.classList.add('allume'); temps[2].classList.remove('attend');
      for (var j = 0; j < alertes.length; j++) { montre(alertes[j]); await dans(650); }
      bouton.hidden = false;
    }
    bouton.addEventListener('click', function () { prepare(); lui.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(joue, 350); });
    prepare(); joue();
  });
})();
