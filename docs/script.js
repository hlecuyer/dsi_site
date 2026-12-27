/* DSI.coop — comportements
   Repère de navigation, frise de la méthode et menu mobile.
   Aucune dépendance, aucun traceur. */

(function () {
  "use strict";

  /* Dès que ce fichier s'exécute, le menu peut fonctionner :
     on retire .no-js pour activer le burger. */
  document.documentElement.classList.remove("no-js");

  /* --- Repère de navigation ------------------------------------------------
     Le lien de la section en cours de lecture reste souligné.
     Règle simple : la dernière section dont le haut est passé sous le
     bandeau est la section active. En bas de page, c'est la dernière. */
  var entete = document.querySelector(".entete");
  var liensSection = [].slice.call(document.querySelectorAll('.nav__liens a[href^="#"]'));
  var sections = liensSection.map(function (lien) {
    return document.querySelector(lien.getAttribute("href"));
  });

  function marquerRepere() {
    if (!entete || !liensSection.length) return;
    var seuil = entete.getBoundingClientRect().bottom + 8;
    var actif = -1;

    for (var i = 0; i < sections.length; i++) {
      if (sections[i] && sections[i].getBoundingClientRect().top <= seuil) actif = i;
    }

    var auBout = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    if (auBout) {
      for (var d = sections.length - 1; d >= 0; d--) {
        if (sections[d]) { actif = d; break; }
      }
    }

    liensSection.forEach(function (lien, rang) {
      if (rang === actif) lien.setAttribute("aria-current", "true");
      else lien.removeAttribute("aria-current");
    });
  }

  var calculEnAttente = false;
  function surDefilement() {
    if (calculEnAttente) return;
    calculEnAttente = true;
    requestAnimationFrame(function () {
      calculEnAttente = false;
      marquerRepere();
    });
  }

  window.addEventListener("scroll", surDefilement, { passive: true });
  window.addEventListener("resize", surDefilement);
  marquerRepere();

  /* --- Frise de la méthode ------------------------------------------------
     La ligne des cinq temps se remplit au fil du défilement : chaque étape
     s'allume quand elle entre dans la zone de lecture, et la dernière
     allumée reste en avant. Avec les animations réduites, ou sans
     JavaScript, la frise reste affichée en entier (classe .est-animee). */
  var listeMethode = document.querySelector(".methode__liste");
  var etapesMethode = listeMethode
    ? [].slice.call(listeMethode.querySelectorAll(".methode__etape"))
    : [];
  var mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)");
  var etatsMethode = [];

  function appliquerEtatMethode(rang, atteinte, active) {
    var etat = (atteinte ? "1" : "0") + (active ? "1" : "0");
    if (etatsMethode[rang] === etat) return;
    etatsMethode[rang] = etat;
    etapesMethode[rang].classList.toggle("est-atteinte", atteinte);
    etapesMethode[rang].classList.toggle("est-active", active);
  }

  function majFriseMethode() {
    if (!listeMethode || !etapesMethode.length) return;
    if (mouvementReduit.matches) {
      listeMethode.classList.remove("est-animee");
      etapesMethode.forEach(function (etape, rang) {
        appliquerEtatMethode(rang, false, false);
      });
      return;
    }
    listeMethode.classList.add("est-animee");

    /* La progression part quand le haut de la frise atteint 85 % de la
       hauteur de la fenêtre, et s'achève quand son bas est remonté à 55 %. */
    var cadre = listeMethode.getBoundingClientRect();
    var hauteurVue = window.innerHeight;
    var distance = cadre.height + hauteurVue * 0.3;
    var progression = distance > 0 ? (hauteurVue * 0.85 - cadre.top) / distance : 1;
    progression = Math.max(0, Math.min(1, progression));

    var nombre = etapesMethode.length;
    var active = -1;
    for (var i = 0; i < nombre; i++) {
      if (progression >= (i + 0.5) / nombre) active = i;
    }
    for (var j = 0; j < nombre; j++) {
      var atteinte = progression >= (j + 0.5) / nombre;
      appliquerEtatMethode(j, atteinte, j === active);
    }
  }

  var friseEnAttente = false;
  function surDefilementFrise() {
    if (friseEnAttente) return;
    friseEnAttente = true;
    requestAnimationFrame(function () {
      friseEnAttente = false;
      majFriseMethode();
    });
  }

  if (listeMethode && etapesMethode.length) {
    window.addEventListener("scroll", surDefilementFrise, { passive: true });
    window.addEventListener("resize", surDefilementFrise);
    if (mouvementReduit.addEventListener) {
      mouvementReduit.addEventListener("change", surDefilementFrise);
    } else if (mouvementReduit.addListener) {
      mouvementReduit.addListener(surDefilementFrise);
    }
    majFriseMethode();
  }

  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav-principal");
  if (!burger || !nav) return;

  function estOuvert() {
    return nav.getAttribute("data-ouvert") === "true";
  }

  function ouvrir() {
    nav.setAttribute("data-ouvert", "true");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Fermer le menu");
  }

  function fermer() {
    nav.setAttribute("data-ouvert", "false");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Ouvrir le menu");
  }

  burger.addEventListener("click", function () {
    if (estOuvert()) fermer();
    else ouvrir();
  });

  /* Un clic sur un lien referme le panneau */
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) fermer();
  });

  /* Échap referme et rend le focus au bouton */
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && estOuvert()) {
      fermer();
      burger.focus();
    }
  });

  /* Un clic hors du panneau referme */
  document.addEventListener("click", function (event) {
    if (!estOuvert()) return;
    if (nav.contains(event.target) || burger.contains(event.target)) return;
    fermer();
  });

  /* Si la fenêtre repasse en desktop, on remet l'état neutre */
  var media = window.matchMedia("(min-width: 901px)");
  var surChangement = function (event) {
    if (event.matches) fermer();
  };
  if (media.addEventListener) media.addEventListener("change", surChangement);
  else if (media.addListener) media.addListener(surChangement);
})();
