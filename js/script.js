// Menu burger (mobile et tablette)
const burger = document.querySelector(".burger");
const menu = document.querySelector("#menu");

function basculer(ouvert) {
  menu.classList.toggle("ouvert", ouvert);
  burger.setAttribute("aria-expanded", ouvert);
}

burger.addEventListener("click", () => basculer(!menu.classList.contains("ouvert")));

// On referme le menu après un clic sur un lien ou avec Échap
menu.addEventListener("click", (e) => { if (e.target.closest("a")) basculer(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("ouvert")) { basculer(false); burger.focus(); }
});

// ---------- Page Mes projets : filtres ----------
const filtres = document.querySelectorAll("[data-filtre]");
filtres.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    const choix = bouton.dataset.filtre;
    filtres.forEach((b) => b.setAttribute("aria-pressed", b === bouton));
    document.querySelectorAll(".grille-projets li").forEach((carte) => {
      carte.hidden = choix !== "tout" && !carte.dataset.cat.split(" ").includes(choix);
    });
  });
});

// ---------- Page projet : faire glisser le carrousel à la souris ----------
// (au doigt, le navigateur le fait tout seul)
const defile = document.querySelector(".defile");
if (defile) {
  let depart = null;
  defile.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.target.closest("video")) return;
    depart = { x: e.clientX, scroll: defile.scrollLeft };
    defile.classList.add("glisse");
  });
  window.addEventListener("pointermove", (e) => {
    if (depart) defile.scrollLeft = depart.scroll - (e.clientX - depart.x);
  });
  window.addEventListener("pointerup", () => { depart = null; defile.classList.remove("glisse"); });
  // une seule vidéo joue à la fois
  defile.querySelectorAll("video").forEach((v) => v.addEventListener("play", () => {
    defile.querySelectorAll("video").forEach((autre) => { if (autre !== v) autre.pause(); });
  }));
}

// ---------- Page Mes dessins : agrandir un dessin ----------
const visionneuse = document.querySelector("#visionneuse");
if (visionneuse) {
  const dessins = [...document.querySelectorAll(".mosaique img")];
  const grande = visionneuse.querySelector("img");
  let actuel = 0;
  const montrer = (n) => {
    actuel = (n + dessins.length) % dessins.length;
    grande.src = dessins[actuel].src;
    grande.alt = dessins[actuel].alt;
  };
  document.querySelectorAll(".mosaique button").forEach((b) => {
    b.addEventListener("click", () => { montrer(Number(b.dataset.n)); visionneuse.showModal(); });
  });
  visionneuse.querySelector(".prec").addEventListener("click", () => montrer(actuel - 1));
  visionneuse.querySelector(".suiv").addEventListener("click", () => montrer(actuel + 1));
  visionneuse.querySelector(".fermer").addEventListener("click", () => visionneuse.close());
  visionneuse.addEventListener("click", (e) => { if (e.target === visionneuse) visionneuse.close(); });
  visionneuse.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") montrer(actuel - 1);
    if (e.key === "ArrowRight") montrer(actuel + 1);
  });
}

// ---------- Page contact : le formulaire prépare un email ----------
// Un site sans serveur ne peut pas envoyer d'email tout seul : on ouvre
// la messagerie du visiteur avec le message déjà rempli.
const formulaire = document.querySelector("#formulaire");
if (formulaire) {
  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    const statut = document.querySelector("#statut");
    const champs = [...formulaire.querySelectorAll("input, textarea")];
    let premierVide = null;
    champs.forEach((c) => {
      const ok = c.checkValidity() && c.value.trim() !== "";
      c.setAttribute("aria-invalid", !ok);
      if (!ok && !premierVide) premierVide = c;
    });
    if (premierVide) {
      statut.textContent = "Remplissez tous les champs avec une adresse email valide.";
      premierVide.focus();
      return;
    }
    const v = (id) => formulaire.querySelector("#" + id).value.trim();
    const sujet = `Message de ${v("prenom")} ${v("nom")} depuis le portfolio`;
    const corps = `${v("message")}\n\n${v("prenom")} ${v("nom")}\n${v("email")}`;
    window.location.href = `mailto:lilou.jouanolou@gmail.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
    statut.textContent = "Votre messagerie s’ouvre avec le message prêt à envoyer.";
  });
}

// Le menu plein écran bloque le défilement de la page derrière
new MutationObserver(() => document.body.classList.toggle("menu-ouvert", menu.classList.contains("ouvert")))
  .observe(menu, { attributes: true, attributeFilter: ["class"] });

// ---------- Animations au défilement ----------
if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("anim");

  // découpe les grands titres en mots (le lecteur d'écran lit toujours la phrase entière)
  document.querySelectorAll(".hero-contenu h1, .titre-page, .coordonnees h1, .grand, .outils h2, .papier h2, .applications h2, .recit h2").forEach((titre) => {
    const texte = titre.textContent.trim();
    titre.setAttribute("aria-label", texte);
    titre.innerHTML = texte.split(/\s+/).map((mot, i) => `<span class="mot" style="--i:${i}" aria-hidden="true">${mot}</span>`).join(" ");
    titre.classList.add("a-voir");
  });

  // blocs qui apparaissent, avec un petit décalage entre voisins
  const groupes = [".competences li", ".applications li", ".grille-projets li", ".texte article", ".carte", ".recit > *", ".hero-contenu p", ".defile", ".contact p", ".contact .bouton", ".papier p", ".papier .bouton", ".legal article", ".formulaire", ".infos", ".intro p", ".parcours", ".nom", ".justifie", ".rangee img"];
  groupes.forEach((sel) => document.querySelectorAll(sel).forEach((el, i) => {
    if (el.closest(".a-voir")) return;
    el.classList.add("apparait", "a-voir");
    if (!el.style.getPropertyValue("--i")) el.style.setProperty("--i", i % 6);
  }));

  const obs = new IntersectionObserver((entrees) => entrees.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".a-voir").forEach((el) => obs.observe(el));
}
