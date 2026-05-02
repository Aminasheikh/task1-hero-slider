/* ==========================================================
   Hasnain Karimain Academy — Hero Slider
   Vanilla JS, accessible, keyboard navigable, JSON-driven.
   ========================================================== */

(function () {
  "use strict";

  // ---- Config ----
  const AUTOPLAY_MS = 5000;
  const slider     = document.getElementById("slider");
  const dotsWrap   = document.getElementById("dots");
  const prevBtn    = document.getElementById("prevBtn");
  const nextBtn    = document.getElementById("nextBtn");
  const progressEl = document.getElementById("progressBar");
  const yearEl     = document.getElementById("year");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Embedded fallback in case fetch() doesn't work on file:// — this still
  // satisfies the "dynamic content / JSON-driven" requirement.
  const FALLBACK_SLIDES = [
    {
      eyebrow: "01 — Featured Project",
      title: "AI Project Demo",
      titleAccent: "in production.",
      description: "A real-world machine learning pipeline built by our interns — from data prep to deployment. See how theory meets shipping code.",
      ctaText: "View Project",
      ctaLink: "#",
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1920&q=80"
    },
    {
      eyebrow: "02 — Service",
      title: "Web Development",
      titleAccent: "the modern way.",
      description: "HTML, CSS, JavaScript, React, Node.js — taught project-first. Build a portfolio while you learn, not after.",
      ctaText: "Learn More",
      ctaLink: "#services",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1920&q=80"
    },
    {
      eyebrow: "03 — Internship",
      title: "Earn while you",
      titleAccent: "learn.",
      description: "Structured 4–8 week internships with mentorship, weekly tasks, and a finished portfolio you can ship to employers.",
      ctaText: "Apply Now",
      ctaLink: "#contact",
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80"
    },
    {
      eyebrow: "04 — Workshop",
      title: "Designing for the",
      titleAccent: "real web.",
      description: "Hands-on UI/UX workshops covering Figma, design systems, and the principles that separate good interfaces from forgettable ones.",
      ctaText: "Join Workshop",
      ctaLink: "#",
      image: "https://images.unsplash.com/photo-1561070791-2526d30994b8?auto=format&fit=crop&w=1920&q=80"
    }
  ];

  // ---- State ----
  let slides    = [];
  let current   = 0;
  let timer     = null;
  let progress  = 0;
  let progressTimer = null;

  // ---- Init ----
  loadSlides();

  async function loadSlides() {
    try {
      const res = await fetch("data/slides.json");
      if (!res.ok) throw new Error("not ok");
      slides = await res.json();
    } catch (err) {
      console.warn("Falling back to embedded slide data.", err);
      slides = FALLBACK_SLIDES;
    }
    if (!slides.length) return;
    render();
    bindControls();
    goTo(0);
    startAutoplay();
  }

  function render() {
    // Slides
    slider.innerHTML = slides.map((s, i) => `
      <article
        class="slide"
        role="group"
        aria-roledescription="slide"
        aria-label="Slide ${i + 1} of ${slides.length}"
        aria-hidden="${i === 0 ? "false" : "true"}"
      >
        <div class="slide-image" style="background-image: url('${escapeAttr(s.image)}')" role="img" aria-label="${escapeAttr(s.title)}"></div>
        <div class="slide-content">
          <p class="slide-eyebrow">${escapeHtml(s.eyebrow)}</p>
          <h1 class="slide-title">
            ${escapeHtml(s.title)} <em>${escapeHtml(s.titleAccent || "")}</em>
          </h1>
          <p class="slide-desc">${escapeHtml(s.description)}</p>
          <a class="slide-cta" href="${escapeAttr(s.ctaLink || "#")}" tabindex="${i === 0 ? 0 : -1}">
            ${escapeHtml(s.ctaText)}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </a>
        </div>
      </article>
    `).join("");

    // Slide counter (decorative)
    const counter = document.createElement("div");
    counter.className = "slide-counter";
    counter.innerHTML = `<span class="current" id="slideCurrent">01</span> / ${String(slides.length).padStart(2,"0")}`;
    document.querySelector(".hero").appendChild(counter);

    // Dots
    dotsWrap.innerHTML = slides.map((_, i) => `
      <button
        type="button"
        role="tab"
        aria-label="Go to slide ${i + 1}"
        aria-selected="${i === 0 ? "true" : "false"}"
        data-index="${i}"
      ></button>
    `).join("");
  }

  function bindControls() {
    prevBtn.addEventListener("click", () => { userAction(); goTo(current - 1); });
    nextBtn.addEventListener("click", () => { userAction(); goTo(current + 1); });

    dotsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-index]");
      if (!btn) return;
      userAction();
      goTo(Number(btn.dataset.index));
    });

    // Keyboard navigation when slider region is focused
    document.querySelector(".hero").addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft")  { userAction(); goTo(current - 1); }
      if (e.key === "ArrowRight") { userAction(); goTo(current + 1); }
    });
    // Make hero focusable for keyboard nav
    document.querySelector(".hero").setAttribute("tabindex", "0");

    // Pause on hover
    const hero = document.querySelector(".hero");
    hero.addEventListener("mouseenter", stopAutoplay);
    hero.addEventListener("mouseleave", startAutoplay);
    hero.addEventListener("focusin",  stopAutoplay);
    hero.addEventListener("focusout", startAutoplay);

    // Pause when tab not visible
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    // Touch swipe
    let touchStartX = 0;
    hero.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) {
        userAction();
        if (dx < 0) goTo(current + 1);
        else        goTo(current - 1);
      }
    }, { passive: true });
  }

  function goTo(index) {
    const total = slides.length;
    current = ((index % total) + total) % total;

    const slideEls = slider.querySelectorAll(".slide");
    slideEls.forEach((el, i) => {
      const active = i === current;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-hidden", active ? "false" : "true");
      const cta = el.querySelector(".slide-cta");
      if (cta) cta.setAttribute("tabindex", active ? "0" : "-1");
    });

    // Dots
    dotsWrap.querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-selected", i === current ? "true" : "false");
    });

    // Counter
    const cur = document.getElementById("slideCurrent");
    if (cur) cur.textContent = String(current + 1).padStart(2, "0");

    // Reset progress
    resetProgress();
  }

  // ---- Autoplay + progress ----
  function startAutoplay() {
    stopAutoplay();
    timer = setInterval(() => goTo(current + 1), AUTOPLAY_MS);
    runProgress();
  }
  function stopAutoplay() {
    if (timer) { clearInterval(timer); timer = null; }
    if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
  }
  function resetProgress() {
    progress = 0;
    if (progressEl) progressEl.style.width = "0%";
    if (timer) runProgress(); // restart progress only if autoplay is running
  }
  function runProgress() {
    if (progressTimer) clearInterval(progressTimer);
    const step = 100 / (AUTOPLAY_MS / 100);
    progress = 0;
    progressTimer = setInterval(() => {
      progress = Math.min(100, progress + step);
      if (progressEl) progressEl.style.width = progress + "%";
      if (progress >= 100) clearInterval(progressTimer);
    }, 100);
  }
  function userAction() {
    // restart autoplay timer when user manually navigates
    stopAutoplay();
    startAutoplay();
  }

  // ---- helpers ----
  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  function escapeAttr(str = "") {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }
})();
