/* ==========================================================
   About page — fetches team from API, search/filter, modal,
   theme toggle, scroll-in animations.
   ========================================================== */

(function () {
  "use strict";

  const grid       = document.getElementById("teamGrid");
  const empty      = document.getElementById("emptyState");
  const searchEl   = document.getElementById("searchInput");
  const roleEl     = document.getElementById("roleFilter");
  const yearEl     = document.getElementById("year");
  const themeBtn   = document.getElementById("themeToggle");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Theme toggle (persisted) ----
  const savedTheme = localStorage.getItem("hk-theme");
  if (savedTheme === "light") document.documentElement.setAttribute("data-theme", "light");
  themeBtn?.addEventListener("click", () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("hk-theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("hk-theme", "light");
    }
  });

  // ---- AOS-lite ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("is-in"); });
  }, { threshold: 0.15 });
  document.querySelectorAll("[data-aos]").forEach((el) => io.observe(el));

  // ---- Fetch + render ----
  let allMembers = [];

  async function loadRoles() {
    try {
      const res   = await fetch("/api/roles");
      const roles = await res.json();
      roleEl.innerHTML = `<option value="all">All roles</option>` +
        roles.map(r => `<option value="${escapeAttr(r)}">${escapeHtml(r)}</option>`).join("");
    } catch (err) {
      console.warn("Could not load roles", err);
    }
  }

  async function loadMembers() {
    try {
      const params = new URLSearchParams();
      if (searchEl.value) params.set("search", searchEl.value);
      if (roleEl.value && roleEl.value !== "all") params.set("role", roleEl.value);

      const res = await fetch("/api/members?" + params.toString());
      allMembers = await res.json();
      renderMembers(allMembers);
    } catch (err) {
      grid.innerHTML = `<p class="empty-state">Could not load team. Make sure the server is running.</p>`;
    }
  }

  function renderMembers(list) {
    if (!list.length) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    grid.innerHTML = list.map((m) => cardHTML(m)).join("");

    // Stagger reveal
    grid.querySelectorAll(".member-card").forEach((card, i) => {
      setTimeout(() => card.classList.add("is-in"), 60 * i);
      card.addEventListener("click", (e) => {
        // Don't open modal if user clicked a social link
        if (e.target.closest("a")) return;
        openModal(JSON.parse(card.dataset.member));
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(JSON.parse(card.dataset.member));
        }
      });
    });
  }

  function cardHTML(m) {
    const data = encodeURIComponent(JSON.stringify(m));
    return `
      <article class="member-card" tabindex="0" data-member='${escapeAttr(JSON.stringify(m))}' aria-label="View ${escapeAttr(m.name)} profile">
        <div class="member-photo">
          <img src="${escapeAttr(m.image)}" alt="${escapeAttr(m.name)}, ${escapeAttr(m.role)}" loading="lazy" />
          <div class="member-overlay">
            ${m.linkedin ? socialLink(m.linkedin, "linkedin") : ""}
            ${m.github   ? socialLink(m.github,   "github")   : ""}
          </div>
        </div>
        <div class="member-meta">
          <p class="member-role">${escapeHtml(m.role)}</p>
          <h3 class="member-name">${escapeHtml(m.name)}</h3>
        </div>
      </article>
    `;
  }

  function socialLink(href, type) {
    const icons = {
      linkedin: `<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>`,
      github:   `<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>`
    };
    return `
      <a href="${escapeAttr(href)}" target="_blank" rel="noopener" aria-label="${type}" onclick="event.stopPropagation()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[type]}</svg>
      </a>
    `;
  }

  // ---- Search & filter ----
  let searchDebounce;
  searchEl.addEventListener("input", () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(loadMembers, 220);
  });
  roleEl.addEventListener("change", loadMembers);

  // ---- Modal ----
  const modal      = document.getElementById("modal");
  const modalImg   = document.getElementById("modalImage");
  const modalRole  = document.getElementById("modalRole");
  const modalName  = document.getElementById("modalName");
  const modalBio   = document.getElementById("modalBio");
  const modalLinks = document.getElementById("modalLinks");

  function openModal(m) {
    modalImg.src      = m.image;
    modalImg.alt      = `${m.name}, ${m.role}`;
    modalRole.textContent = m.role;
    modalName.textContent = m.name;
    modalBio.textContent  = m.bio;
    modalLinks.innerHTML = `
      ${m.linkedin ? socialLink(m.linkedin, "linkedin") : ""}
      ${m.github   ? socialLink(m.github,   "github")   : ""}
    `;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // ---- helpers ----
  function escapeHtml(str = "") {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escapeAttr(str = "") {
    return escapeHtml(str).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // ---- Boot ----
  loadRoles().then(loadMembers);
})();
