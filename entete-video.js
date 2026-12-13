/* Vidéos transparentes du bandeau.
   Safari ne sait pas afficher la transparence des vidéos WebM : on lui donne l'image animée (data-repli) à la place.
   Si l'utilisateur préfère moins d'animations, on affiche seulement la première image. */
(function () {
  var safari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('video[data-repli]').forEach(function (v) {
    var src = calme ? v.getAttribute('poster') : v.getAttribute('data-repli');
    function image() {
      var i = document.createElement('img');
      i.src = src; i.alt = v.getAttribute('aria-label');
      i.width = v.width; i.height = v.height;
      v.replaceWith(i);
    }
    if (calme || safari || !v.canPlayType('video/webm; codecs="vp9"')) return image();
    /* Certains navigateurs (Opera sur téléphone) refusent de lancer la vidéo tout seuls, même sans son :
       on met alors l'image animée, sinon le coq reste figé. */
    var p = v.play();
    if (p) p.catch(function (e) { if (e.name === 'NotAllowedError') image(); });
  });
})();
