"use strict";

/**
 * Portfolio Interactivity Module (Phase 2 + 2026 UI/UX Upgrades)
 * 1. Persistent Dark/Light Theme Switcher (with OS fallback)
 * 2. Live Project Search & Counter (pages/projects.html)
 * 3. Contact Form Validation & Fetch API (pages/contact.html)
 * 4. One-Click Email Copy (pages/contact.html)
 * 5. Global Ctrl+K / Cmd+K Command Palette (All pages)
 * 6. Cursor-Tracking Spotlight Hover on Cards (Desktop)
 * 7. Reading Progress Bar & Staggered Scroll Reveals (All pages)
 * 8. Interactive Mini-CLI inside Hero Card (index.html)
 * 9. Click-to-Zoom Photo Lightbox (pages/about.html)
 */

let toggleThemeAction = () => {};

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initProjectSearch();
  initContactForm();
  initCopyEmail();
  initCommandPalette();
  initSpotlightCards();
  initScrollProgress();
  initScrollReveal();
  initHeroCLI();
  initGalleryLightbox();
  initAmbientGrid();
  initMagneticButtons();
  initTelemetryCounters();
  initTextScramble();
  initTimelineSpine();
});

/* 1. Theme Toggle (localStorage + prefers-color-scheme) */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle");
  const iconEl = toggleBtn
    ? toggleBtn.querySelector(".material-symbols-outlined")
    : null;
  const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");

  const getActiveTheme = () => {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "light" || saved === "dark") return saved;
    return mediaQuery.matches ? "light" : "dark";
  };

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    const isLight = theme === "light";

    if (iconEl) {
      iconEl.textContent = isLight ? "dark_mode" : "light_mode";
    }
    if (toggleBtn) {
      toggleBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode",
      );
      toggleBtn.setAttribute(
        "title",
        isLight ? "Switch to dark mode" : "Switch to light mode",
      );
    }
  };

  toggleThemeAction = () => {
    const nextTheme = getActiveTheme() === "light" ? "dark" : "light";
    localStorage.setItem("portfolio-theme", nextTheme);
    applyTheme(nextTheme);
    return nextTheme;
  };

  applyTheme(getActiveTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener("click", toggleThemeAction);
  }

  mediaQuery.addEventListener("change", (event) => {
    if (!localStorage.getItem("portfolio-theme")) {
      applyTheme(event.matches ? "light" : "dark");
    }
  });
}

/* 2. Live Project Search & Counter (pages/projects.html) */
function initProjectSearch() {
  const searchInput = document.getElementById("project-search");
  const projectItems = document.querySelectorAll(".project-item");
  const filterRadios = document.querySelectorAll(".filter-radio");
  const countDisplay = document.getElementById("projects-count");
  const emptyState = document.getElementById("projects-empty");

  if (!searchInput || !projectItems.length) return;

  const updateProjectVisibility = () => {
    const query = searchInput.value.trim().toLowerCase();
    const activeRadio = document.querySelector(".filter-radio:checked");
    const activeFilter = activeRadio
      ? activeRadio.id.replace("filter-", "")
      : "all";

    let visibleCount = 0;

    projectItems.forEach((item) => {
      const categories = (item.getAttribute("data-category") || "").split(" ");
      const matchesCategory =
        activeFilter === "all" || categories.includes(activeFilter);
      const matchesSearch =
        !query || item.textContent.toLowerCase().includes(query);

      item.classList.toggle("is-search-hidden", !matchesSearch);

      if (matchesCategory && matchesSearch) {
        visibleCount += 1;
      }
    });

    if (countDisplay) {
      countDisplay.textContent = `Showing ${visibleCount} of ${projectItems.length} projects`;
    }

    if (emptyState) {
      emptyState.classList.toggle("d-none", visibleCount > 0);
    }
  };

  searchInput.addEventListener("input", updateProjectVisibility);
  filterRadios.forEach((radio) =>
    radio.addEventListener("change", updateProjectVisibility),
  );
  updateProjectVisibility();
}

/* 3. Contact Form Live Validation & Fetch API (pages/contact.html) */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const submitBtn = document.getElementById("submit-btn");
  const statusBanner = document.getElementById("form-status");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const fields = {
    name: {
      el: document.getElementById("sender-name"),
      validate: (val) =>
        val.trim().length >= 2 ? "" : "Please enter at least 2 characters.",
    },
    email: {
      el: document.getElementById("sender-email"),
      validate: (val) =>
        emailRegex.test(val.trim())
          ? ""
          : "Please enter a valid email address.",
    },
    message: {
      el: document.getElementById("message-body"),
      validate: (val) =>
        val.trim().length >= 10
          ? ""
          : "Please share at least 10 characters about your inquiry.",
    },
  };

  const setFieldState = (fieldEl, errorMsg) => {
    if (!fieldEl) return true;
    const errorEl = document.getElementById(`${fieldEl.id}-error`);
    const isValid = errorMsg === "";

    fieldEl.classList.toggle("is-invalid-custom", !isValid);
    fieldEl.classList.toggle("is-valid-custom", isValid);
    fieldEl.setAttribute("aria-invalid", String(!isValid));

    if (errorEl) errorEl.textContent = errorMsg;
    return isValid;
  };

  const showBanner = (type, text) => {
    if (!statusBanner) return;
    statusBanner.className = `form-status form-status--${type}`;
    statusBanner.textContent = text;
  };

  Object.values(fields).forEach(({ el, validate }) => {
    if (!el) return;
    el.addEventListener("blur", () => setFieldState(el, validate(el.value)));
    el.addEventListener("input", () => {
      if (el.classList.contains("is-invalid-custom")) {
        setFieldState(el, validate(el.value));
      }
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    let allValid = true;
    Object.values(fields).forEach(({ el, validate }) => {
      if (!setFieldState(el, validate(el.value))) allValid = false;
    });

    if (!allValid) {
      showBanner("error", "Please fix the highlighted fields before sending.");
      return;
    }

    const endpoint = form.getAttribute("action") || "";
    const isRealEndpoint =
      endpoint.startsWith("https://") && !endpoint.includes("YOUR_FORM_ID");

    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = "<span>Sending...</span>";

    try {
      if (isRealEndpoint) {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        showBanner(
          "success",
          "Message sent successfully. Thanks for reaching out—I typically reply within 24 hours.",
        );
      } else {
        showBanner(
          "success",
          "Validation passed! Connect your Formspree URL in form action to receive live emails.",
        );
      }

      form.reset();
      Object.values(fields).forEach(({ el }) => {
        if (!el) return;
        el.classList.remove("is-valid-custom", "is-invalid-custom");
        el.removeAttribute("aria-invalid");
      });
    } catch {
      showBanner(
        "error",
        "Could not send message right now. Please email ani.aragkar@gmail.com directly.",
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  });
}

/* 4. One-Click Copy Email (pages/contact.html) */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  if (!copyBtn) return;

  const email = copyBtn.getAttribute("data-email") || "ani.aragkar@gmail.com";
  const labelEl = copyBtn.querySelector(".copy-label");

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      if (labelEl) labelEl.textContent = "Copied!";
      setTimeout(() => {
        if (labelEl) labelEl.textContent = "Copy";
      }, 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

/* 5. Global CTRL+K / CMD+K Command Palette (Linear / Raycast Pattern) */
function initCommandPalette() {
  const isSubPage = window.location.pathname.includes("/pages/");
  const prefix = isSubPage ? "../" : "";

  const commands = [
    {
      label: "Go to Home",
      tag: "Page",
      icon: "home",
      run: () => (window.location.href = `${prefix}index.html`),
    },
    {
      label: "Go to About & Field Log",
      tag: "Page",
      icon: "person",
      run: () => (window.location.href = `${prefix}pages/about.html`),
    },
    {
      label: "Go to Projects",
      tag: "Page",
      icon: "apps",
      run: () => (window.location.href = `${prefix}pages/projects.html`),
    },
    {
      label: "Go to Contact",
      tag: "Page",
      icon: "mail",
      run: () => (window.location.href = `${prefix}pages/contact.html`),
    },
    {
      label: "Project: Synapse Biometric System",
      tag: "Edge IoT",
      icon: "memory",
      run: () =>
        (window.location.href = `${prefix}pages/projects.html#synapse`),
    },
    {
      label: "Project: VAJRA CORE Auditor",
      tag: "Security",
      icon: "shield_lock",
      run: () =>
        (window.location.href = `${prefix}pages/projects.html#vajracore`),
    },
    {
      label: "Project: AWS DevSecOps & K3s Pipeline",
      tag: "Cloud",
      icon: "cloud_sync",
      run: () =>
        (window.location.href = `${prefix}pages/projects.html#devsecops`),
    },
    {
      label: "Project: VajraBhoomi Land Governance",
      tag: "Android",
      icon: "android",
      run: () =>
        (window.location.href = `${prefix}pages/projects.html#vajrabhoomi`),
    },
    {
      label: "Project: Blockchain Agri-Traceability",
      tag: "1st Place",
      icon: "token",
      run: () =>
        (window.location.href = `${prefix}pages/projects.html#agri-blockchain`),
    },
    {
      label: "Toggle Dark / Light Theme",
      tag: "Action",
      icon: "contrast",
      run: () => toggleThemeAction(),
    },
    {
      label: "Copy Email (ani.aragkar@gmail.com)",
      tag: "Action",
      icon: "content_copy",
      run: () => navigator.clipboard?.writeText("ani.aragkar@gmail.com"),
    },
    {
      label: "Open GitHub (@CompilHer)",
      tag: "External",
      icon: "open_in_new",
      run: () =>
        window.open(
          "https://github.com/CompilHer",
          "_blank",
          "noopener,noreferrer",
        ),
    },
    {
      label: "Open LinkedIn Profile",
      tag: "External",
      icon: "open_in_new",
      run: () =>
        window.open(
          "https://www.linkedin.com/in/aniket-aragkar/",
          "_blank",
          "noopener,noreferrer",
        ),
    },
  ];

  // Auto-inject dialog into DOM so HTML stays DRY across all 4 pages
  const dialog = document.createElement("dialog");
  dialog.id = "cmd-palette";
  dialog.className = "cmd-palette";
  dialog.setAttribute("aria-label", "Quick command palette");
  dialog.innerHTML = `
    <div class="cmd-header">
      <span class="material-symbols-outlined" style="color: var(--accent-primary);" aria-hidden="true">terminal</span>
      <input type="search" class="cmd-input" id="cmd-input" placeholder="Type a command or search pages & projects..." autocomplete="off">
      <span class="cmd-kbd">ESC</span>
    </div>
    <ul class="cmd-list" id="cmd-list" role="listbox"></ul>
    <div class="cmd-footer">
      <span>↑↓ Navigate · ↵ Select</span>
      <span>CompilHer Command Palette</span>
    </div>
  `;
  document.body.appendChild(dialog);

  const input = dialog.querySelector("#cmd-input");
  const list = dialog.querySelector("#cmd-list");
  let filtered = [...commands];
  let selectedIndex = 0;

  const renderList = () => {
    if (!filtered.length) {
      list.innerHTML = `<li class="text-center py-4" style="font-size: var(--fs-sm); color: var(--text-muted);">No matching commands</li>`;
      return;
    }

    list.innerHTML = filtered
      .map(
        (cmd, idx) => `
      <li>
        <button type="button" class="cmd-item ${idx === selectedIndex ? "is-selected" : ""}" data-idx="${idx}" role="option" aria-selected="${idx === selectedIndex}">
          <span class="cmd-item-left">
            <span class="material-symbols-outlined" aria-hidden="true">${cmd.icon}</span>
            <span>${cmd.label}</span>
          </span>
          <span class="cmd-item-tag">${cmd.tag}</span>
        </button>
      </li>`,
      )
      .join("");
  };

  const openPalette = () => {
    input.value = "";
    filtered = [...commands];
    selectedIndex = 0;
    renderList();
    dialog.showModal();
    input.focus();
  };

  const executeSelected = () => {
    const item = filtered[selectedIndex];
    if (!item) return;
    dialog.close();
    item.run();
  };

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q),
    );
    selectedIndex = 0;
    renderList();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % Math.max(filtered.length, 1);
      renderList();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIndex =
        (selectedIndex - 1 + Math.max(filtered.length, 1)) %
        Math.max(filtered.length, 1);
      renderList();
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeSelected();
    }
  });

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".cmd-item");
    if (!btn) return;
    selectedIndex = Number(btn.getAttribute("data-idx"));
    executeSelected();
  });

  // Close when clicking outside backdrop
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  // Global keyboard shortcut: Ctrl+K or Cmd+K
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else openPalette();
    }
  });

  // Optional navbar button trigger
  const triggerBtn = document.getElementById("cmd-palette-trigger");
  if (triggerBtn) {
    triggerBtn.addEventListener("click", openPalette);
  }
}

/* 6. Cursor-Tracking Spotlight Glow on Cards */
function initSpotlightCards() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const cards = document.querySelectorAll(
    ".surface-card, .project-card, .gallery-card",
  );
  cards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
  });
}

/* 7. Reading Progress Bar & Staggered Scroll Reveals */
function initScrollProgress() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);

  let ticking = false;
  const update = () => {
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
    bar.style.transform = `scaleX(${progress})`;
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true },
  );
  update();
}

function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(
    "main section:not(:first-of-type), .timeline-item, .gallery-card",
  );
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      let staggerIndex = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = staggerIndex * 65;
          staggerIndex += 1;

          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);

          // Clear delay after reveal so later hover animations remain instant
          window.setTimeout(() => {
            entry.target.style.transitionDelay = "";
          }, delay + 360);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
  );

  targets.forEach((el) => {
    el.classList.add("reveal-ready");
    observer.observe(el);
  });
}

/* 8. Interactive Hero Mini-CLI (index.html) */
function initHeroCLI() {
  const cliInput = document.getElementById("cli-input");
  const cliOutput = document.getElementById("cli-output");
  const cliTitle = document.getElementById("cli-filename");
  const chips = document.querySelectorAll(".cli-chip");

  if (!cliInput || !cliOutput) return;

  const defaultHTML = cliOutput.innerHTML;

  const responses = {
    help: `<span class="code-key">Available commands:</span>
  <span class="code-status">profile</span>   → Show profile.json
  <span class="code-status">whoami</span>    → Education & engineering focus
  <span class="code-status">projects</span>  → List 5 verified deployments
  <span class="code-status">stack</span>     → Core tech stack summary
  <span class="code-status">theme</span>     → Toggle Dark / Light palette
  <span class="code-status">clear</span>     → Reset terminal`,

    whoami: `<span class="code-key">user</span>      : <span class="code-str">Aniket Aragkar (@CompilHer)</span>
<span class="code-key">degree</span>    : <span class="code-str">B.E. IT · SCOE Kharghar (7.37 CGPA)</span>
<span class="code-key">location</span>  : <span class="code-str">Navi Mumbai, IN (IST)</span>
<span class="code-key">status</span>    : <span class="code-status">Open for Winter 2026 / Summer 2027 Internships</span>`,

    projects: `<span class="code-status">[FUNDED]</span>   Synapse — ESP32 / FreeRTOS Biometric System
<span class="code-key">[SIH 2026]</span> VAJRA CORE — Network Security Auditor
<span class="code-key">[CLOUD]</span>    AWS DevSecOps — Terraform · Jenkins · K3s
<span class="code-key">[SIH 2026]</span> VajraBhoomi — Land Governance Android UI
<span class="code-str">[1ST CSMU]</span> Blockchain Agri-Produce Traceability`,

    stack: `<span class="code-key">mobile</span>    : <span class="code-str">Kotlin · Jetpack Compose · Room · Hilt</span>
<span class="code-key">cloud</span>     : <span class="code-str">AWS · Terraform · Ansible · Jenkins · K3s</span>
<span class="code-key">embedded</span>  : <span class="code-str">ESP32 · C++ FreeRTOS · R307 · WebSockets</span>
<span class="code-key">web</span>       : <span class="code-str">HTML5 · CSS3 · Bootstrap 5 · Vanilla JS</span>`,
  };

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear" || cmd === "profile") {
      cliOutput.innerHTML = defaultHTML;
      if (cliTitle) cliTitle.textContent = "profile.json";
      return;
    }

    if (cmd === "theme") {
      const next = toggleThemeAction();
      if (cliTitle) cliTitle.textContent = "compilher@scoe:~";
      cliOutput.innerHTML = `<span class="code-status">✓</span> Switched theme to <span class="code-key">${next}</span> mode.`;
      return;
    }

    if (responses[cmd]) {
      if (cliTitle) cliTitle.textContent = `compilher@scoe:~$ ${cmd}`;
      cliOutput.innerHTML = responses[cmd];
    } else {
      if (cliTitle) cliTitle.textContent = "compilher@scoe:~";
      cliOutput.innerHTML = `<span class="code-key">bash:</span> ${cmd.replace(/[<>&]/g, "")}: command not found.\nType <span class="code-status">help</span> to see available commands.`;
    }
  };

  cliInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(cliInput.value);
      cliInput.value = "";
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      runCommand(chip.getAttribute("data-cmd") || "");
    });
  });
}

/* 9. Click-to-Zoom Photo Lightbox (pages/about.html) */
function initGalleryLightbox() {
  const galleryCards = document.querySelectorAll(".gallery-card");
  if (!galleryCards.length) return;

  const dialog = document.createElement("dialog");
  dialog.id = "gallery-lightbox";
  dialog.className = "gallery-lightbox";
  dialog.setAttribute("aria-label", "Enlarged event photo");
  dialog.innerHTML = `
    <img src="" alt="" class="lightbox-img" id="lightbox-img">
    <div class="lightbox-bar">
      <div>
        <div class="fw-semibold" id="lightbox-title" style="font-size: var(--fs-sm);"></div>
        <div id="lightbox-desc" style="font-size: var(--fs-xs); color: var(--text-secondary);"></div>
      </div>
      <button type="button" class="btn-surface py-1 px-3" id="lightbox-close" style="font-size: var(--fs-xs);">
        Close (ESC)
      </button>
    </div>
  `;
  document.body.appendChild(dialog);

  const imgEl = dialog.querySelector("#lightbox-img");
  const titleEl = dialog.querySelector("#lightbox-title");
  const descEl = dialog.querySelector("#lightbox-desc");
  const closeBtn = dialog.querySelector("#lightbox-close");

  const openCard = (card) => {
    const img = card.querySelector("img");
    const title = card.querySelector("strong");
    const desc = card.querySelector(".project-desc");
    if (!img) return;

    imgEl.src = img.src;
    imgEl.alt = img.alt;
    titleEl.textContent = title ? title.textContent : "";
    descEl.textContent = desc ? desc.textContent : "";
    dialog.showModal();
  };

  galleryCards.forEach((card) => {
    const title = card.querySelector("strong")?.textContent?.trim() || "event photo";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gallery-trigger-btn";
    btn.setAttribute("aria-label", `Inspect photo: ${title}`);
    btn.addEventListener("click", () => openCard(card));
    card.appendChild(btn);
  });

  closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

/* 10. Unified Perspective Wave Dot-Matrix (Dark & Light Adaptive) */
function initAmbientGrid() {
  // Desktop fine-pointer devices only; keeps mobile Lighthouse TBT at 0ms
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const lightOSQuery = window.matchMedia("(prefers-color-scheme: light)");

  const canvas = document.createElement("canvas");
  canvas.className = "ambient-grid-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  document.body.classList.add("has-ambient-grid");

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  // Tunable Perspective & Wave Parameters
  const FOV = 460;
  const DEPTH_ROWS = 22;
  const Z_STEP = 95;
  const HOVER_RADIUS = 260;
  const BASE_AMP = 20; // Resting crest/trough height
  const HOVER_AMP = 60; // Extra wave amplitude rise on hover
  const HOVER_LIFT = 14; // Subtle upward swell directly under cursor
  const WAVE_SPEED = 0.05; // Ambient wave flow speed

  let width = 0;
  let height = 0;
  let horizonY = 0;
  let planeY = 0;
  let nodes = [];
  let phase = 0;
  let rafId = null;
  let lastTime = 0;

  const pointer = { x: -9999, y: -9999, active: false };

  const isLightTheme = () => {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light") return true;
    if (attr === "dark") return false;
    return lightOSQuery.matches;
  };

  const buildWavePlane = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Landscape-tilted ground plane stretching from bottom edge toward top horizon
    horizonY = -height * 0.14;
    planeY = height * 1.24;

    const spacingX = Math.max(104, width / 12.5);
    const maxZ = (DEPTH_ROWS - 1) * Z_STEP;
    nodes = [];

    for (let r = 0; r < DEPTH_ROWS; r++) {
      const wz = r * Z_STEP;
      const scale = FOV / (FOV + wz);
      const depthFade = Math.max(
        0.08,
        Math.min(1, 1 - (wz - 120) / (maxZ * 1.05)),
      );

      // Only allocate columns visible inside the frustum for this depth row
      const halfSpan = (width * 0.5 + 90) / scale;
      const halfCols = Math.ceil(halfSpan / spacingX);

      for (let c = -halfCols; c <= halfCols; c++) {
        const wx = c * spacingX;
        const restSx = width * 0.5 + wx * scale;
        const restSy = horizonY + planeY * scale;

        nodes.push({
          wx,
          wz,
          scale,
          depthFade,
          restSx,
          restSy,
          hover: 0,
        });
      }
    }
  };

  const drawFrame = (now) => {
    rafId = null;
    if (document.hidden) return;

    const dt = lastTime ? Math.min((now - lastTime) / 16.667, 2) : 1;
    lastTime = now;

    if (!reducedMotion) {
      phase += WAVE_SPEED * dt;
    }

    ctx.clearRect(0, 0, width, height);

    const light = isLightTheme();
    const hoverLerp = Math.min(1, 0.11 * dt);

    // Draw far-to-near (nodes are built near-to-far, so iterate backward for clean overlap)
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];

      // Smoothstep hover influence evaluated against stable resting screen coords
      let targetHover = 0;
      if (pointer.active && !reducedMotion) {
        const dx = pointer.x - n.restSx;
        const dy = pointer.y - n.restSy;
        const dist = Math.hypot(dx, dy);
        if (dist < HOVER_RADIUS) {
          const t = 1 - dist / HOVER_RADIUS;
          targetHover = t * t * (3 - 2 * t);
        }
      }

      n.hover += (targetHover - n.hover) * hoverLerp;

      // Dual-harmonic rolling wave (crests & troughs across tilted X/Z plane)
      const waveVal =
        Math.sin(n.wx * 0.0038 + phase) * 0.62 +
        Math.cos(n.wz * 0.0052 - phase * 0.72) * 0.52;

      // Amplitude rises dynamically on hover + subtle upward crest lift
      const amplitude = BASE_AMP + n.hover * HOVER_AMP;
      const elevation = waveVal * amplitude - n.hover * HOVER_LIFT;
      const sy = horizonY + (planeY - elevation) * n.scale;

      // Skip dots outside vertical bounds
      if (sy < -16 || sy > height + 16) continue;

      // Crest brightness cue (0 = trough, 1 = crest)
      const crestFactor = Math.max(0, Math.min(1, (waveVal + 1.15) / 2.3));
      const baseRadius =
        (1.1 + crestFactor * 0.75 + n.hover * 1.45) * (0.55 + n.scale * 0.85);
      const visibility = n.depthFade * (0.45 + crestFactor * 0.55);

      // Halo glow ring (same aesthetic across Dark & Light using each theme's accent)
      const haloStrength = Math.max(n.hover, crestFactor * 0.18);
      if (haloStrength > 0.05) {
        const haloRadius = baseRadius * (2.2 + n.hover * 1.8);
        const haloAlpha = Math.min(
          0.32,
          (light ? 0.16 : 0.24) * haloStrength * n.depthFade,
        );
        ctx.fillStyle = light
          ? `rgba(194, 65, 12, ${haloAlpha.toFixed(3)})`
          : `rgba(96, 165, 250, ${haloAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.restSx, sy, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Core dot fill (blends from subtle neutral into vibrant theme accent on hover/crests)
      const coreAlpha = Math.min(0.95, (0.24 + n.hover * 0.7) * visibility);
      if (light) {
        ctx.fillStyle =
          n.hover > 0.05
            ? `rgba(194, 65, 12, ${coreAlpha.toFixed(3)})`
            : `rgba(120, 113, 108, ${coreAlpha.toFixed(3)})`;
      } else {
        ctx.fillStyle =
          n.hover > 0.05
            ? `rgba(147, 197, 253, ${coreAlpha.toFixed(3)})`
            : `rgba(96, 165, 250, ${(coreAlpha * 0.72).toFixed(3)})`;
      }

      ctx.beginPath();
      ctx.arc(n.restSx, sy, baseRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion && !document.hidden) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  };

  const startLoop = () => {
    if (rafId || document.hidden) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(drawFrame);
  };

  const stopLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  // Defer initial build until browser is idle so LCP is untouched
  const boot = () => {
    buildWavePlane();
    startLoop();
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(boot, { timeout: 300 });
  } else {
    window.setTimeout(boot, 120);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    },
    { passive: true },
  );

  const resetPointer = () => {
    pointer.active = false;
  };
  document.addEventListener("pointerleave", resetPointer);
  window.addEventListener("blur", resetPointer);

  // Pause cleanly when tab is hidden; resume seamlessly when visible
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  // Repaint immediately on theme switch (important when reducedMotion is static)
  const repaintIfStatic = () => {
    if (reducedMotion) startLoop();
  };
  const themeObserver = new MutationObserver(repaintIfStatic);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  lightOSQuery.addEventListener("change", repaintIfStatic);

  // Debounced resize handler
  let resizeTimer = null;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        buildWavePlane();
        if (reducedMotion) startLoop();
      }, 150);
    },
    { passive: true },
  );
}

/* 11. Subtle Magnetic Pull on Primary Buttons (Desktop Pointer Only) */
function initMagneticButtons() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const buttons = document.querySelectorAll('.btn-accent, .btn-surface');
  const MAX_SHIFT = 5;

  buttons.forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;

      btn.classList.add('is-magnet-active');
      btn.style.transform = `translate3d(${(relX * MAX_SHIFT * 2).toFixed(2)}px, ${(relY * MAX_SHIFT * 2).toFixed(2)}px, 0)`;
    });

    const reset = () => {
      btn.classList.remove('is-magnet-active');
      btn.style.transform = '';
    };

    btn.addEventListener('pointerleave', reset);
    btn.addEventListener('blur', reset);
  });
}

/* 12. SEO-Safe Telemetry Stat Count-Up (.stat-value) */
function initTelemetryCounters() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  const stats = document.querySelectorAll('.stat-value');
  if (!stats.length) return;

  const animateStat = (el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    const [, prefix, numStr, suffix] = match;
    const target = Number(numStr);

    // Skip zero metrics ("0 Bugs") and ordinals ("1st Place") so they read naturally
    if (!target || /^(st|nd|rd|th)\b/i.test(suffix.trim())) return;

    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
    const duration = 680;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      const current = (target * eased).toFixed(decimals);
      el.textContent = `${prefix}${current}${suffix}`;

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = raw;
      }
    };

    window.requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateStat(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  stats.forEach((stat) => observer.observe(stat));
}

/* 13. Monospace Glyph Decode on Hover (.section-kicker & @CompilHer) */
function initTextScramble() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const targets = document.querySelectorAll(
    ".section-kicker, .navbar-brand-handle",
  );
  if (!targets.length) return;

  const GLYPHS = "01/_#<>$+*";

  targets.forEach((el) => {
    const original = el.textContent.trim();
    let isRunning = false;

    el.addEventListener("pointerenter", () => {
      if (isRunning) return;
      isRunning = true;

      let iteration = 0;
      const total = original.length;

      const tick = () => {
        el.textContent = original
          .split("")
          .map((char, idx) => {
            if (char === " ") return " ";
            if (idx < iteration) return original[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("");

        iteration += Math.max(0.55, total / 16);

        if (iteration < total) {
          window.requestAnimationFrame(tick);
        } else {
          el.textContent = original;
          isRunning = false;
        }
      };

      window.requestAnimationFrame(tick);
    });
  });
}

/* 14. Scroll-Synced Glowing Timeline Spine (pages/about.html) */
function initTimelineSpine() {
  const timeline = document.querySelector('.timeline');
  if (!timeline) return;

  const spine = document.createElement('div');
  spine.className = 'timeline-progress';
  spine.setAttribute('aria-hidden', 'true');
  timeline.prepend(spine);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    spine.style.transform = 'scaleY(1)';
    return;
  }

  let ticking = false;
  const updateSpine = () => {
    const rect = timeline.getBoundingClientRect();
    const triggerY = window.innerHeight * 0.72;
    const progress = Math.max(0, Math.min(1, (triggerY - rect.top) / rect.height));
    spine.style.transform = `scaleY(${progress.toFixed(4)})`;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateSpine);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateSpine();
}