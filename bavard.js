/* bavard.js · V2 · vanilla, aucune dépendance. <script src="/bavard.js" defer></script> */
(function () {
  var d = document, h = d.documentElement,
      R = matchMedia("(prefers-reduced-motion: reduce)").matches,
      IO = "IntersectionObserver" in window;
  h.classList.add("js");
  window.bavardOK = 1;

  // 1. Liens WhatsApp : message déjà écrit (data-wa="…[MT]" sur le lien, sinon data-wa sur <html>).
  //    ?src=p01 dans l'adresse est ajouté à la référence discrète : « (réf. MT-p01) ».
  var M = h.dataset.wa || "Bonjour, je viens de votre site.",
      src = (location.search.match(/[?&]src=([a-z0-9-]{1,30})/i) || [])[1];
  d.querySelectorAll("[data-wa]").forEach(function (a) {
    var m = a.dataset.wa || M;
    if (src) m = /\)$/.test(m) ? m.replace(/\)$/, "-" + src + ")") : m + " (réf. " + src + ")";
    a.href = "https://wa.me/33759661717?text=" + encodeURIComponent(m);
  });

  // 2. Titres qui se révèlent mot à mot (attribut data-mots sur le titre)
  if (!R) d.querySelectorAll("[data-mots]").forEach(function (t) {
    var i = 0;
    [].slice.call(t.childNodes).forEach(function (n) {
      if (n.nodeType == 1) { n.classList.add("m"); n.style.setProperty("--i", i++); return; }
      if (n.nodeType != 3) return;
      var f = d.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) return f.appendChild(d.createTextNode(w));
        var s = d.createElement("span");
        s.className = "m"; s.style.setProperty("--i", i++); s.textContent = w;
        f.appendChild(s);
      });
      t.replaceChild(f, n);
    });
  });

  // 3. Apparitions au défilement (data-vu), une seule fois par élément
  var vus = d.querySelectorAll("[data-vu]");
  if (R || !IO) vus.forEach(function (e) { e.classList.add("vu"); });
  else {
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("vu"); o.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    vus.forEach(function (e) { o.observe(e); });
  }

  // 4. Animations du haut de page en pause hors écran (batterie)
  var haut = d.querySelector(".haut");
  if (haut && IO) new IntersectionObserver(function (es) {
    haut.classList.toggle("repos", !es[0].isIntersecting);
  }).observe(haut);

  // 5. Bouton flottant (ordinateur) et barre d'action (mobile) : visibles seulement
  //    quand aucun bouton principal marqué data-sans-flottant n'est à l'écran
  //    (bouton de l'accroche, bandeau final) : jamais de doublon.
  var cibles = d.querySelectorAll("[data-sans-flottant]"), vis = new Set();
  function actif(on) { h.classList.toggle("flottant-on", on); }
  if (!IO || !cibles.length) actif(true);
  else {
    var o2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? vis.add(e.target) : vis.delete(e.target); });
      actif(!vis.size);
    });
    cibles.forEach(function (e) { o2.observe(e); });
  }

  // 6. Bulle d'invitation : une fois par visite, après 25 s ET 50 % de défilement
  //    (absente du HTML des pages client)
  var inv = d.querySelector(".wa-invite"), K = "bavard-invite", fait = 0, temps = 0, t;
  try { fait = sessionStorage.getItem(K); } catch (e) {}
  if (inv && !fait) {
    var fin = function () { fait = 1; clearTimeout(t); removeEventListener("scroll", sc); },
        essai = function () {
          var bas = scrollY > (d.body.scrollHeight - innerHeight) * .5;
          if (fait || !temps || !bas || !h.classList.contains("flottant-on")) return;
          fin(); inv.hidden = false;
          try { sessionStorage.setItem(K, 1); } catch (e) {}
        },
        sc = function () { essai(); },
        ferme = function () { fin(); inv.hidden = true; };
    t = setTimeout(function () { temps = 1; essai(); }, 25000);
    addEventListener("scroll", sc, { passive: true });
    inv.querySelector("button").addEventListener("click", ferme);
    d.addEventListener("keydown", function (e) { if (e.key == "Escape" && !inv.hidden) ferme(); });
  }
})();
