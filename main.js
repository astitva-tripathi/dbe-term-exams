/* ==========================================================================
   IIMB BBA (DBE) Term 1 — Interactive Study Engine (main.js)
   Handles: Theme Toggle, Progress Persistence, Instant Search, Quiz Logic
   ========================================================================== */

(function () {
  "use strict";

  // 1. Dark / Light Theme Persistence
  const THEME_KEY = "iimb_dbe_theme";
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  }

  const themeBtn = document.getElementById("themeToggle");
  function syncThemeIcon() {
    if (!themeBtn) return;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
  }
  syncThemeIcon();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      syncThemeIcon();
    });
  }

  // 2. Mobile Sidebar Drawer
  const menuBtn = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
    sidebar.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => sidebar.classList.remove("open"));
    });
  }

  // 3. Module Completion Progress Tracker (localStorage)
  const PROG_KEY = "iimb_dbe_completed_modules";
  let completed = {};
  try {
    completed = JSON.parse(localStorage.getItem(PROG_KEY) || "{}");
  } catch (e) {
    completed = {};
  }

  const checkboxes = document.querySelectorAll(".mod-check");
  const progPctEl = document.getElementById("progressPercent");
  const progBarEl = document.getElementById("progressBarFill");
  const progCountEl = document.getElementById("progressCount");

  function updateProgressUI() {
    if (!checkboxes.length) return;
    let done = 0;
    checkboxes.forEach((cb) => {
      if (cb.checked) done++;
    });
    const pct = Math.round((done / checkboxes.length) * 100);
    if (progPctEl) progPctEl.textContent = pct + "%";
    if (progBarEl) progBarEl.style.width = pct + "%";
    if (progCountEl) progCountEl.textContent = `${done}/${checkboxes.length} modules`;
  }

  checkboxes.forEach((cb) => {
    const id = cb.getAttribute("data-mod-id");
    if (id && completed[id]) cb.checked = true;
    cb.addEventListener("click", (e) => e.stopPropagation());
    cb.addEventListener("change", () => {
      if (id) {
        completed[id] = cb.checked;
        localStorage.setItem(PROG_KEY, JSON.stringify(completed));
      }
      updateProgressUI();
    });
  });
  updateProgressUI();

  // 4. Expand / Collapse All Modules
  const expandAllBtn = document.getElementById("expandAllBtn");
  let allExpanded = false;
  if (expandAllBtn) {
    expandAllBtn.addEventListener("click", () => {
      allExpanded = !allExpanded;
      document.querySelectorAll("details.module-box").forEach((d) => {
        d.open = allExpanded;
      });
      expandAllBtn.textContent = allExpanded ? "Collapse All" : "Expand All Modules";
    });
  }

  // 5. Instant Client-Side Search across Sections, Modules, and Citations
  const searchInput = document.getElementById("globalSearch");
  const resultsBox = document.getElementById("searchResults");

  if (searchInput && resultsBox) {
    const indexItems = [];
    document.querySelectorAll("section[id], details.module-box[id]").forEach((el) => {
      const heading = el.querySelector("h2, summary");
      if (!heading) return;
      indexItems.push({
        id: el.id,
        title: heading.textContent.trim().replace(/\s+/g, " "),
        text: el.textContent.toLowerCase(),
        isDetails: el.tagName.toLowerCase() === "details"
      });
    });

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (q.length < 2) {
        resultsBox.classList.remove("open");
        resultsBox.innerHTML = "";
        return;
      }
      const matches = indexItems.filter((item) => item.text.includes(q)).slice(0, 10);
      if (!matches.length) {
        resultsBox.innerHTML = '<div class="search-item">No matching topics found.<small>Try searching: FIFO, Bayes, Maslow, SCAMPER, Corridor, OBC, Hostinger</small></div>';
      } else {
        resultsBox.innerHTML = matches
          .map(
            (m) =>
              `<a class="search-item" href="#${m.id}" data-open="${m.isDetails ? m.id : ""}"><strong>${m.title}</strong><small>Jump to #${m.id}</small></a>`
          )
          .join("");
      }
      resultsBox.classList.add("open");
    });

    resultsBox.addEventListener("click", (e) => {
      const link = e.target.closest("a.search-item");
      if (!link) return;
      const openId = link.getAttribute("data-open");
      if (openId) {
        const targetDetails = document.getElementById(openId);
        if (targetDetails) targetDetails.open = true;
      }
      resultsBox.classList.remove("open");
      searchInput.value = "";
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrap")) {
        resultsBox.classList.remove("open");
      }
    });

    // Keyboard shortcut Ctrl+K / Cmd+K
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  // 6. Interactive Practice Quiz Engine
  document.querySelectorAll(".quiz-q").forEach((qEl) => {
    const correctIdx = qEl.getAttribute("data-correct");
    const explanation = qEl.getAttribute("data-exp") || "";
    const feedbackEl = qEl.querySelector(".quiz-feedback");
    const options = qEl.querySelectorAll(".quiz-opt");

    options.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        options.forEach((b) => b.classList.remove("correct", "wrong"));
        if (String(idx) === String(correctIdx)) {
          btn.classList.add("correct");
          if (feedbackEl) {
            feedbackEl.innerHTML = `<strong>✅ Correct!</strong> ${explanation}`;
            feedbackEl.classList.add("show");
          }
        } else {
          btn.classList.add("wrong");
          if (options[Number(correctIdx)]) {
            options[Number(correctIdx)].classList.add("correct");
          }
          if (feedbackEl) {
            feedbackEl.innerHTML = `<strong>❌ Not quite.</strong> ${explanation}`;
            feedbackEl.classList.add("show");
          }
        }
      });
    });
  });

  // 7. Highlight active sidebar link on scroll
  const navLinks = document.querySelectorAll(".sidebar .nav-link[href^='#']");
  const sections = Array.from(navLinks)
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if (sections.length) {
    window.addEventListener(
      "scroll",
      () => {
        let currentId = sections[0].id;
        const pos = window.scrollY + 120;
        for (const sec of sections) {
          if (sec.offsetTop <= pos) currentId = sec.id;
        }
        navLinks.forEach((l) => {
          l.classList.toggle("active", l.getAttribute("href") === "#" + currentId);
        });
      },
      { passive: true }
    );
  }
})();
