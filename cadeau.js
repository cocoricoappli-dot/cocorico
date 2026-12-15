/* Offrir Cocorico : relief de la carte, petite musique, et (page du bon) image à envoyer ou imprimer. */
(function () {
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var safari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
  var scenes = document.querySelectorAll('.scene-cadeau');
  if (!scenes.length) return;
  /* textes : français par défaut, remplacés par window.CADEAU_T dans les autres langues */
  var T = window.CADEAU_T || { pour: 'Pour', de: 'De la part de', jet: 'Je t’offre', devise: 'La haine reste dehors.',
    ligne1: 'Cocorico masque les messages blessants sur les téléphones et tablettes Android (8 ou plus). Premier mois offert.',
    ligne2: 'Ce bon n’est pas un code Google Play : l’abonnement se règle entre la personne qui offre et celle qui reçoit.',
    astuce: 'Une année offerte : joignez une carte Google Play de cette somme.',
    an: '1 an',
    somme: 'Une année de Cocorico dans ce pays : {s}. Joignez une carte Google Play de cette somme.',
    recuTitre: 'Un cadeau pour vous', recuSomme: 'Votre cadeau : {s}, le prix d’une année de Cocorico dans votre pays.',
    copie: 'Lien copié : collez-le dans votre message.', copier: 'Copiez ce lien :',
    bientot: 'Bientôt sur Google Play.', etat1: 'L’image du bon est téléchargée : joignez-la à votre message.', etat2: 'Image enregistrée dans vos téléchargements.' };


  /* petite fanfare « gagné », composée ici, en son de console 8 bits */
  var son;
  function jouer() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    son = son || new AC(); son.resume();
    var t = son.currentTime + .03;
    [[587, .09], [740, .09], [880, .09], [988, .2], [0, .05], [880, .09], [1175, .42]].forEach(function (n) {
      if (n[0]) [['square', 1, .05], ['triangle', .5, .09]].forEach(function (voix) {
        var o = son.createOscillator(), g = son.createGain();
        o.type = voix[0]; o.frequency.value = n[0] * voix[1];
        g.gain.setValueAtTime(voix[2], t); g.gain.exponentialRampToValueAtTime(.001, t + n[1] * 1.15);
        o.connect(g); g.connect(son.destination); o.start(t); o.stop(t + n[1] * 1.2);
      });
      t += n[1];
    });
  }
  function pluie(scene) {
    if (calme || !scene.animate) return;
    var couleurs = ['#FFD777', '#E5383B', '#FFFFFF', '#6BBEEC'];
    for (var i = 0; i < 36; i++) {
      var p = document.createElement('i'); p.className = 'cc-pluie'; p.style.background = couleurs[i % 4]; scene.appendChild(p);
      var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 180, x = Math.cos(a) * d, y = Math.sin(a) * d * .7;
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + (x * 3) + 'deg)', opacity: 1, offset: .6 }, { transform: 'translate(' + x * 1.15 + 'px,' + (y + 110) + 'px) rotate(' + (x * 5) + 'deg)', opacity: 0 }],
        { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = (function (e) { return function () { e.remove(); }; })(p);
    }
  }

  /* sable d’or : des grains poussés par le vent au pied de la carte, certains scintillent */
  function sable(scene) {
    var k = document.createElement("canvas"); k.className = "cc-sable"; k.setAttribute("aria-hidden", "true"); scene.appendChild(k);
    var c = k.getContext("2d"), l = 0, h = 0, grains = [], visible = true, avant = 0;
    var or = ["#FFF6D2", "#FFD777", "#E3B04B", "#B9822A"];
    function poser() {
      var d = Math.min(2, window.devicePixelRatio || 1); l = k.clientWidth; h = k.clientHeight; k.width = l * d; k.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
      grains = []; var n = Math.round(Math.min(1800, l * 2.8));
      for (var i = 0; i < n; i++) {
        var prof = Math.random(), ecart = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
        grains.push({ x: Math.random() * l, e: ecart, r: .8 + prof * prof * 2.8, v: 9 + prof * 42, c: or[(Math.random() * 4) | 0], p: Math.random() * 6.28, s: Math.random() < .07 });
      }
    }
    function dessiner(t, dt) {
      c.clearRect(0, 0, l, h); c.globalCompositeOperation = "lighter";
      grains.forEach(function (g) {
        g.x += g.v * dt; if (g.x > l) g.x -= l;
        var bord = Math.sin(Math.PI * g.x / l), vague = Math.sin(g.x / l * 9 - t * .9) * h * .08 + Math.sin(g.x / l * 21 - t * 1.7) * h * .03;
        var y = h * .62 + vague + g.e * h * .3 * (.35 + bord), eclat = .55 + .45 * Math.sin(t * 3 + g.p);
        c.globalAlpha = bord * (g.s ? eclat : .55 + .45 * eclat); c.fillStyle = g.c; c.fillRect(g.x, y, g.r, g.r);
        if (g.s && eclat > .8) { var a = (eclat - .8) * 40; c.fillStyle = "#FFFDF0"; c.fillRect(g.x - a, y + g.r / 2 - .5, a * 2, 1); c.fillRect(g.x + g.r / 2 - .5, y - a, 1, a * 2); }
      });
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    function boucle(ms) {
      var t = ms / 1000, dt = Math.min(.05, t - avant); avant = t;
      if (visible && l) dessiner(t, dt);
      requestAnimationFrame(boucle);
    }
    poser(); addEventListener("resize", function () { poser(); if (calme) dessiner(1, 0); });
    if (calme) return dessiner(1, 0);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(scene);
    dessiner(1, 0); requestAnimationFrame(boucle);
  }

  scenes.forEach(function (scene) {
    var carte = scene.querySelector('.carte-cadeau');
    carte.querySelector(".cc-fond").insertAdjacentHTML("afterend", "<i class='cc-bord'></i>");
    [[2, 14, 6, 0], [44, 0, 4, 1.1], [99, 9, 7, 2.2], [100, 74, 4.5, .6], [66, 100, 5.5, 1.7], [15, 99, 4, 2.7]].forEach(function (e) {
      var s = document.createElement("i"); s.className = "cc-etoile"; s.style.cssText = "left:" + e[0] + "%;top:" + e[1] + "%;--t:" + e[2] + "cqw;--a:" + e[3] + "s"; carte.appendChild(s);
    });
    sable(scene);
    /* éclats dorés autour de la carte, à plusieurs profondeurs */
    [[-3, 12, 9, 34], [4, 88, 6, -22], [30, -6, 7, -30], [58, 103, 10, 40], [97, -4, 8, -40], [103, 62, 6, 26], [88, 97, 5, -18], [-4, 55, 5, 20]].forEach(function (e, i) {
      var s = document.createElement('i'); s.className = 'cc-eclat'; s.setAttribute('aria-hidden', 'true');
      s.style.cssText = '--x:' + e[0] + '%;--y:' + e[1] + '%;--t:' + e[2] + 'px;--d:' + e[3] + ';--r:' + (i % 3 ? '50%' : '2px') + ';--c:' + (i % 4 === 1 ? '#FF6B5E' : '#FFD777') + ';--v:' + (3 + i % 4) + 's';
      scene.appendChild(s);
    });
    var v = scene.querySelector('video');
    if (v) {
      var image = function () { var i = document.createElement('img'); i.src = calme ? v.getAttribute('poster') : v.getAttribute('data-anime'); i.alt = ''; v.replaceWith(i); };
      if (calme || safari || !v.canPlayType('video/webm; codecs="vp9"')) image();
      else { var p = v.play(); if (p) p.catch(function (e) { if (e.name === 'NotAllowedError') image(); }); }
    }
    carte.addEventListener('click', function () { jouer(); pluie(scene); });
    if (calme) return;
    scene.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = scene.getBoundingClientRect();
      scene.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      scene.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    scene.addEventListener('pointerleave', function () { scene.style.setProperty('--px', 0); scene.style.setProperty('--py', 0); });
    var defile = function () {
      var r = scene.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var y = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      scene.style.setProperty('--sy', y.toFixed(3));
      if (matchMedia('(hover: none)').matches) scene.style.setProperty('--py', (y * .7).toFixed(3));
    };
    addEventListener('scroll', defile, { passive: true }); defile();
  });

  /* ---- Page du bon : les champs, puis l'image ---- */
  var form = document.getElementById('bon-champs'); if (!form) return;
  var champ = function (n) { return form.elements[n].value.trim(); };
  var noms = document.querySelector('.cc-noms');
  /* pays de la personne -> somme exacte d'une année, dans sa devise (table copiée des tarifs) */
  var P = {}; try { P = JSON.parse(document.getElementById('prix-pays').textContent); } catch (e) {}
  var sel = form.elements.pays, lang = document.documentElement.lang;
  Object.keys(P).sort(function (a, b) { return P[a][0].localeCompare(P[b][0], lang); }).forEach(function (k) { sel.add(new Option(P[k][0], k)); });
  var reg = (/-([A-Z]{2})$/.exec(navigator.language || '') || [])[1]; sel.value = P[reg] ? reg : (P.FR ? 'FR' : (sel.options[0] || {}).value);
  function somme() {
    var p = P[sel.value]; if (!p) return '';
    try { return new Intl.NumberFormat(lang, { style: 'currency', currency: p[1] }).format(p[2]); } catch (e) { return p[2] + ' ' + p[1]; }
  }
  function ligne() { var s = somme(), c = champ('cadeau'); return c && s ? c + ' · ' + s : c || s; }
  /* le lien du bon : tout est dans la partie après le #, qui ne part jamais vers le serveur */
  function lien() { return location.href.split('#')[0] + '#' + encodeURIComponent(JSON.stringify({ p: champ('pour'), d: champ('de'), c: champ('cadeau'), m: champ('mot'), k: sel.value })); }
  if (location.hash.length > 2) try {
    var o = JSON.parse(decodeURIComponent(location.hash.slice(1)));
    form.elements.pour.value = o.p || ''; form.elements.de.value = o.d || ''; form.elements.cadeau.value = o.c || form.elements.cadeau.value; form.elements.mot.value = o.m || '';
    if (P[o.k]) sel.value = o.k;
    document.body.classList.add('recu'); document.getElementById('recu').hidden = false;
    document.querySelector('.bon-scene h1').textContent = T.recuTitre;
    document.querySelector('.bon-scene > p').textContent = '';
    document.querySelector('.recu-somme').textContent = T.recuSomme.replace('{s}', somme());
  } catch (e) {}
  function ecrire() {
    noms.textContent = '';
    document.querySelector('.cc-somme').textContent = somme() ? T.an + ' · ' + somme() : '';
    document.getElementById('somme').textContent = somme() ? T.somme.replace('{s}', somme()) : '';
    [[champ('pour'), T.pour + ' ', 'b'], [champ('de'), T.de + ' ', 'span']].forEach(function (l) {
      if (!l[0]) return; var e = document.createElement(l[2]); e.textContent = l[1] + l[0]; noms.appendChild(e);
    });
  }
  form.addEventListener('input', ecrire); form.addEventListener('change', ecrire); form.addEventListener('submit', function (e) { e.preventDefault(); }); ecrire();

  var coq = new Image(), ruban = new Image(), sceau = new Image();
  coq.src = window.COQ_CADEAU; ruban.src = window.RUBAN_CADEAU; sceau.src = window.SCEAU_CADEAU;
  function or(c, x1, x2) { var g = c.createLinearGradient(x1, 0, x2, 0); [[0, '#B9822A'], [.25, '#F6DA8C'], [.4, '#FFF6D2'], [.62, '#E3B04B'], [.8, '#FFEDB0'], [1, '#C8912F']].forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function cadre(c, x, y, l, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + l, y, x + l, y + h, r); c.arcTo(x + l, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + l, y, r); c.closePath(); }
  function texte(c, t, x, y, taille, max, style, couleur) { /* réduit la taille tant que la ligne déborde */
    do { c.font = style + ' ' + taille + 'px ' + (/italic 400/.test(style) ? 'Georgia, serif' : '"Segoe UI", Roboto, Arial, sans-serif'); taille -= 2; } while (c.measureText(t).width > max && taille > 14);
    c.fillStyle = couleur; c.fillText(t, x, y);
  }
  function lumiere(c, x, y, rx, ry, arrets) {
    c.save(); c.translate(x, y); c.scale(1, ry / rx);
    var f = c.createRadialGradient(0, 0, 0, 0, 0, rx); arrets.forEach(function (s) { f.addColorStop(s[0], s[1]); });
    c.fillStyle = f; c.fillRect(-2000, -2000 * rx / ry, 4000, 4000 * rx / ry); c.restore();
  }
  function dessiner() {
    var k = document.createElement('canvas'); k.width = 1754; k.height = 1240; var c = k.getContext('2d'); if (T.rtl) { c.direction = 'rtl'; c.textAlign = 'left'; }
    lumiere(c, 965, 520, 1150, 1000, [[0, '#4C97F0'], [.3, '#1D57BC'], [.62, '#0B2470'], [1, '#040A30']]);
    lumiere(c, 990, 500, 640, 620, [[0, 'rgba(255,244,210,.42)'], [1, 'rgba(255,244,210,0)']]);
    c.shadowColor = 'rgba(0,0,30,.55)'; c.shadowBlur = 24; c.shadowOffsetY = 14;
    c.drawImage(ruban, 340 - 850 * .78, 955 - 183 * .78, 2300 * .78, 470 * .78);
    c.shadowBlur = 36; c.shadowOffsetY = 22; c.drawImage(coq, 800, 90, 1000, 869); c.shadowColor = 'transparent';
    /* sable d’or sous les pattes du coq */
    var graine = 7, hasard = function () { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
    for (var j = 0; j < 3000; j++) {
      var gx = 700 + hasard() * 1000, f2 = Math.sin(Math.PI * (gx - 700) / 1000), gy = 930 + Math.sin(gx / 150) * 9 + (hasard() + hasard() + hasard() - 1.5) * 34 * f2;
      c.globalAlpha = f2 * (.35 + hasard() * .65); c.fillStyle = ['#FFF6D2', '#FFD777', '#E3B04B', '#B9822A'][(hasard() * 4) | 0]; var gr = 1.5 + hasard() * hasard() * 5; c.fillRect(gx, gy, gr, gr);
    }
    c.globalAlpha = 1;
    var cadreOr = c.createLinearGradient(0, 0, 1754, 1240); ['#8A5A12', '#F6DA8C', '#FFFDF0', '#D99A2B', '#8A5A12', '#FFEDB0', '#B57E22', '#FFFDF0', '#E3B04B', '#8A5A12'].forEach(function (s, i) { cadreOr.addColorStop(i / 9, s); });
    c.strokeStyle = cadreOr; c.lineWidth = 26; cadre(c, 30, 30, 1694, 1180, 56); c.stroke(); c.lineWidth = 3; cadre(c, 62, 62, 1630, 1116, 32); c.stroke();
    c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 16; c.drawImage(sceau, 26, 22, 350, 414); c.shadowColor = 'transparent';
    var x = 390;
    texte(c, T.jet, x, 270, 104, 540, 'italic 400', '#FFF3D6');
    texte(c, 'Cocorico', x, 425, 160, 580, 'normal 900', or(c, x, x + 580));
    texte(c, T.devise, x, 498, 48, 540, 'normal 700', '#fff');
    if (champ('pour')) texte(c, T.pour + ' ' + champ('pour'), x, 596, 54, 520, 'normal 700', '#fff');
    if (champ('de')) texte(c, T.de + ' ' + champ('de'), x, 658, 40, 520, 'normal 400', '#DCE8F7');
    if (ligne()) texte(c, ligne(), x, 733, 48, 520, 'normal 700', '#FFE9AE');
    if (champ('mot')) texte(c, champ('mot'), x, 793, 42, 520, 'italic 400', '#fff');
    var bas = 600;
    texte(c, T.astuce, bas, 1040, 30, 1080, 'normal 700', '#fff');
    texte(c, T.ligne1, bas, 1082, 26, 1080, 'normal 400', '#DCE8F7');
    texte(c, T.ligne2, bas, 1118, 26, 1080, 'normal 400', '#DCE8F7');
    texte(c, T.bientot + ' applicocorico.fr', bas, 1158, 30, 1080, 'normal 700', '#FFE9AE');
    return k;
  }
  var etat = document.querySelector('.etat');
  document.getElementById('lien').addEventListener('click', function () {
    fete(); var u = lien();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { etat.textContent = T.copie; }, function () { prompt(T.copier, u); });
    else prompt(T.copier, u);
  });
  function fichier(suite) { dessiner().toBlob(function (b) { suite(new File([b], 'bon-cadeau-cocorico.png', { type: 'image/png' })); }, 'image/png'); }
  function telecharger(f) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function fete() { jouer(); pluie(scenes[0]); }
  document.getElementById('envoyer').addEventListener('click', function () {
    fete();
    fichier(function (f) {
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: T.jet + ' Cocorico' }).catch(function () {});
      else { telecharger(f); etat.textContent = T.etat1; }
    });
  });
  document.getElementById('telecharger').addEventListener('click', function () { fete(); fichier(function (f) { telecharger(f); etat.textContent = T.etat2; }); });
  var img = document.querySelector('.impression');
  function preparer() { img.src = dessiner().toDataURL('image/png'); }
  document.getElementById('imprimer').addEventListener('click', function () { fete(); img.onload = function () { img.onload = null; window.print(); }; preparer(); });
  addEventListener('beforeprint', function () { if (!img.getAttribute('src')) preparer(); });
})();
