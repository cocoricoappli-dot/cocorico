/* Menu : « Et pour vous, les adultes ? » s'étire au survol. Si ce lien n'avait pas la place de
   s'allonger, il sautait à la ligne, quittait la souris, rétrécissait, et recommençait sans fin.
   On serre donc le menu jusqu'à ce que l'étirement ne fasse changer aucun lien de ligne. */
(function () {
  var m = document.querySelector('.menu'), e = m && m.querySelector('.etire'); if (!e) return;
  var liens = [].slice.call(m.children);
  function lignes() {
    var h = liens.map(function (a) { return a.offsetTop; });
    var u = h.slice().sort(function (a, b) { return a - b; }).filter(function (v, i, t) { return !i || v - t[i - 1] > 8; });
    return h.map(function (v) { return u.filter(function (x) { return x <= v; }).length; }).join();
  }
  function cogne() {
    e.style.maxWidth = '0px'; var ferme = lignes();
    e.style.maxWidth = '12em'; var ouvert = lignes();
    e.style.maxWidth = ''; return ferme !== ouvert;
  }
  function ajuste() {
    m.classList.remove('serre', 'tres-serre', 'deplie');
    if (matchMedia('(hover: none), (max-width: 600px)').matches) return; /* toujours déplié là */
    e.style.transition = 'none';
    if (cogne()) { m.classList.add('serre'); if (cogne()) { m.classList.add('tres-serre'); if (cogne()) m.classList.add('deplie'); } }
    void e.offsetWidth; e.style.transition = '';
  }
  var attente;
  addEventListener('resize', function () { clearTimeout(attente); attente = setTimeout(ajuste, 120); });
  ajuste(); if (document.fonts) document.fonts.ready.then(ajuste);
})();
