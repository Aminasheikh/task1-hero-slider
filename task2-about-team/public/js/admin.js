/* ==========================================================
   Admin Panel — CRUD for team members
   ========================================================== */

(function () {
  "use strict";

  const form       = document.getElementById("memberForm");
  const idEl       = document.getElementById("memberId");
  const nameEl     = document.getElementById("name");
  const roleEl     = document.getElementById("role");
  const bioEl      = document.getElementById("bio");
  const imgUrlEl   = document.getElementById("imageUrl");
  const imgFileEl  = document.getElementById("imageFile");
  const linkedinEl = document.getElementById("linkedin");
  const githubEl   = document.getElementById("github");
  const submitBtn  = document.getElementById("submitBtn");
  const submitLbl  = document.getElementById("submitLabel");
  const cancelBtn  = document.getElementById("cancelBtn");
  const formMsg    = document.getElementById("formMsg");
  const tbody      = document.getElementById("memberRows");
  const yearEl     = document.getElementById("year");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Load + render ----
  async function load() {
    const res  = await fetch("/api/members");
    const list = await res.json();
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; color:var(--ink-soft)">No team members yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(m => `
      <tr>
        <td><img src="${escapeAttr(m.image)}" alt="${escapeAttr(m.name)}" /></td>
        <td><strong>${escapeHtml(m.name)}</strong></td>
        <td>${escapeHtml(m.role)}</td>
        <td class="cell-bio">${escapeHtml(m.bio)}</td>
        <td>
          <button class="btn-edit"   data-edit="${m.id}">Edit</button>
          <button class="btn-danger" data-del="${m.id}">Delete</button>
        </td>
      </tr>
    `).join("");
  }

  // ---- Submit (create or update) ----
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formMsg.textContent = "";
    formMsg.className   = "form-msg";

    const fd = new FormData();
    fd.append("name",     nameEl.value.trim());
    fd.append("role",     roleEl.value.trim());
    fd.append("bio",      bioEl.value.trim());
    fd.append("imageUrl", imgUrlEl.value.trim());
    fd.append("linkedin", linkedinEl.value.trim());
    fd.append("github",   githubEl.value.trim());
    if (imgFileEl.files[0]) fd.append("imageFile", imgFileEl.files[0]);

    const id  = idEl.value;
    const url = id ? `/api/members/${id}` : "/api/members";
    const method = id ? "PUT" : "POST";

    submitBtn.disabled = true;
    submitLbl.textContent = id ? "Saving…" : "Adding…";

    try {
      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      formMsg.textContent = id ? "✓ Member updated." : "✓ Member added.";
      formMsg.classList.add("ok");
      resetForm();
      load();
    } catch (err) {
      formMsg.textContent = "✕ " + err.message;
      formMsg.classList.add("error");
    } finally {
      submitBtn.disabled = false;
      submitLbl.textContent = idEl.value ? "Save changes" : "Add member";
    }
  });

  // ---- Table actions ----
  tbody.addEventListener("click", async (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const delBtn  = e.target.closest("[data-del]");

    if (editBtn) {
      const id  = editBtn.dataset.edit;
      const res = await fetch(`/api/members/${id}`);
      const m   = await res.json();
      idEl.value       = m.id;
      nameEl.value     = m.name;
      roleEl.value     = m.role;
      bioEl.value      = m.bio;
      imgUrlEl.value   = m.image.startsWith("/uploads/") ? "" : m.image;
      linkedinEl.value = m.linkedin || "";
      githubEl.value   = m.github   || "";
      submitLbl.textContent  = "Save changes";
      cancelBtn.hidden = false;
      formMsg.textContent = "";
      formMsg.className = "form-msg";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (delBtn) {
      if (!confirm("Delete this team member? This cannot be undone.")) return;
      const id  = delBtn.dataset.del;
      const res = await fetch(`/api/members/${id}`, { method: "DELETE" });
      if (res.ok) load();
      else alert("Could not delete member.");
    }
  });

  cancelBtn.addEventListener("click", resetForm);

  function resetForm() {
    form.reset();
    idEl.value = "";
    submitLbl.textContent = "Add member";
    cancelBtn.hidden = true;
  }

  function escapeHtml(str = "") {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escapeAttr(str = "") {
    return escapeHtml(str).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // ---- Boot ----
  load();
})();
