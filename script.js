/**
 * Dallur MAPDELUX / Portfolio
 * Script principal : navigation mobile, scroll, animations, effet typing, formulaire.
 * Aucune dépendance externe.
 */

(function () {
  "use strict";

  /* -------------------------------------------------------------------------- */
  /* Utilitaires                                                                */
  /* -------------------------------------------------------------------------- */

  /** @param {string} selector @returns {HTMLElement|null} */
  function $(selector, scope = document) {
    return scope.querySelector(selector);
  }

  /** @param {string} selector @returns {NodeListOf<HTMLElement>} */
  function $$(selector, scope = document) {
    return scope.querySelectorAll(selector);
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------------------- */
  /* Année dynamique (footer)                                                   */
  /* -------------------------------------------------------------------------- */
  const yearEl = $("#year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------------------------------------------------------------- */
  /* Navbar : ombre / fond au scroll                                            */
  /* -------------------------------------------------------------------------- */
  const header = $("#site-header");
  const scrollThreshold = 24;

  function updateHeader() {
    if (!header) return;
    const y = window.scrollY || window.pageYOffset;
    header.classList.toggle("is-scrolled", y > scrollThreshold);
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* -------------------------------------------------------------------------- */
  /* Menu mobile                                                                */
  /* -------------------------------------------------------------------------- */
  const navToggle = $("#nav-toggle");
  const navMenu = $("#nav-menu");
  const navLinks = navMenu ? $$(".nav__link", navMenu) : [];

  function setMenuOpen(open) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    navMenu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Bouton retour en haut                                                        */
  /* -------------------------------------------------------------------------- */
  const toTop = $("#to-top");
  const toTopThreshold = 500;

  function updateToTop() {
    if (!toTop) return;
    const y = window.scrollY || window.pageYOffset;
    toTop.classList.toggle("is-visible", y > toTopThreshold);
  }

  window.addEventListener("scroll", updateToTop, { passive: true });
  updateToTop();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Apparition progressive au scroll (Intersection Observer)                   */
  /* -------------------------------------------------------------------------- */
  const revealElements = $$("[data-reveal]");

  if (revealElements.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealElements.forEach((el) => {
      if (prefersReducedMotion) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    });
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* -------------------------------------------------------------------------- */
  /* Effet typing — hero                                                        */
  /* -------------------------------------------------------------------------- */
  const typingEl = $("#typing-text");
  const typingStrings = [
    "Technicien informatique à Pointe-Noire.",
    "Développement web : HTML, CSS, JavaScript.",
    "Python : scripts & projets en progression.",
    "Entrepreneuriat & services IT premium.",
  ];

  if (typingEl && !prefersReducedMotion) {
    let strIndex = 0;
    let charIndex = 0;
    let deleting = false;
    const typeSpeed = 42;
    const deleteSpeed = 28;
    const pauseEnd = 2000;
    const pauseStart = 400;

    function tick() {
      const full = typingStrings[strIndex];
      if (!deleting) {
        typingEl.textContent = full.slice(0, charIndex + 1);
        charIndex++;
        if (charIndex === full.length) {
          deleting = true;
          return window.setTimeout(tick, pauseEnd);
        }
        return window.setTimeout(tick, typeSpeed);
      }
      typingEl.textContent = full.slice(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        deleting = false;
        strIndex = (strIndex + 1) % typingStrings.length;
        return window.setTimeout(tick, pauseStart);
      }
      return window.setTimeout(tick, deleteSpeed);
    }

    window.setTimeout(tick, 600);
  } else if (typingEl) {
    typingEl.textContent = typingStrings[0];
  }

  /* -------------------------------------------------------------------------- */
  /* Formulaire contact — validation + mailto (sans backend)                    */
  /* -------------------------------------------------------------------------- */
  const form = $("#contact-form");
  const formStatus = $("#form-status");

  if (form && formStatus) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      formStatus.classList.remove("is-error");

      const name = /** @type {HTMLInputElement} */ ($("#name", form)).value.trim();
      const email = /** @type {HTMLInputElement} */ ($("#email", form)).value.trim();
      const subject = /** @type {HTMLInputElement} */ ($("#subject", form)).value.trim();
      const message = /** @type {HTMLTextAreaElement} */ ($("#message", form)).value.trim();

      if (!name || !email || !subject || !message) {
        formStatus.textContent = "Merci de remplir tous les champs.";
        formStatus.classList.add("is-error");
        return;
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        formStatus.textContent = "Adresse email invalide.";
        formStatus.classList.add("is-error");
        return;
      }

      const mailto = "dallurmapdelux93@gmail.com";
      const body = encodeURIComponent(
        `Nom : ${name}\nEmail : ${email}\n\n${message}`
      );
      const sub = encodeURIComponent(`[Portfolio] ${subject}`);
      window.location.href = `mailto:${mailto}?subject=${sub}&body=${body}`;
      formStatus.textContent = "Votre client mail va s’ouvrir avec le message prérempli.";
      form.reset();
    });
  }
})();
