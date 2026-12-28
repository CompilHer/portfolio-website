'use strict';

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

document.addEventListener('DOMContentLoaded', () => {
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
});

/* 1. Theme Toggle (localStorage + prefers-color-scheme) */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const iconEl = toggleBtn ? toggleBtn.querySelector('.material-symbols-outlined') : null;
  const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');

  const getActiveTheme = () => {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return mediaQuery.matches ? 'light' : 'dark';
  };

  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    const isLight = theme === 'light';

    if (iconEl) {
      iconEl.textContent = isLight ? 'dark_mode' : 'light_mode';
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      toggleBtn.setAttribute('title', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }
  };

  toggleThemeAction = () => {
    const nextTheme = getActiveTheme() === 'light' ? 'dark' : 'light';
    localStorage.setItem('portfolio-theme', nextTheme);
    applyTheme(nextTheme);
    return nextTheme;
  };

  applyTheme(getActiveTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleThemeAction);
  }

  mediaQuery.addEventListener('change', (event) => {
    if (!localStorage.getItem('portfolio-theme')) {
      applyTheme(event.matches ? 'light' : 'dark');
    }
  });
}

/* 2. Live Project Search & Counter (pages/projects.html) */
function initProjectSearch() {
  const searchInput = document.getElementById('project-search');
  const projectItems = document.querySelectorAll('.project-item');
  const filterRadios = document.querySelectorAll('.filter-radio');
  const countDisplay = document.getElementById('projects-count');
  const emptyState = document.getElementById('projects-empty');

  if (!searchInput || !projectItems.length) return;

  const updateProjectVisibility = () => {
    const query = searchInput.value.trim().toLowerCase();
    const activeRadio = document.querySelector('.filter-radio:checked');
    const activeFilter = activeRadio ? activeRadio.id.replace('filter-', '') : 'all';

    let visibleCount = 0;

    projectItems.forEach((item) => {
      const categories = (item.getAttribute('data-category') || '').split(' ');
      const matchesCategory = activeFilter === 'all' || categories.includes(activeFilter);
      const matchesSearch = !query || item.textContent.toLowerCase().includes(query);

      item.classList.toggle('is-search-hidden', !matchesSearch);

      if (matchesCategory && matchesSearch) {
        visibleCount += 1;
      }
    });

    if (countDisplay) {
      countDisplay.textContent = `Showing ${visibleCount} of ${projectItems.length} projects`;
    }

    if (emptyState) {
      emptyState.classList.toggle('d-none', visibleCount > 0);
    }
  };

  searchInput.addEventListener('input', updateProjectVisibility);
  filterRadios.forEach((radio) => radio.addEventListener('change', updateProjectVisibility));
  updateProjectVisibility();
}

/* 3. Contact Form Live Validation & Fetch API (pages/contact.html) */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const submitBtn = document.getElementById('submit-btn');
  const statusBanner = document.getElementById('form-status');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const fields = {
    name: {
      el: document.getElementById('sender-name'),
      validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter at least 2 characters.')
    },
    email: {
      el: document.getElementById('sender-email'),
      validate: (val) => (emailRegex.test(val.trim()) ? '' : 'Please enter a valid email address.')
    },
    message: {
      el: document.getElementById('message-body'),
      validate: (val) =>
        val.trim().length >= 10 ? '' : 'Please share at least 10 characters about your inquiry.'
    }
  };

  const setFieldState = (fieldEl, errorMsg) => {
    if (!fieldEl) return true;
    const errorEl = document.getElementById(`${fieldEl.id}-error`);
    const isValid = errorMsg === '';

    fieldEl.classList.toggle('is-invalid-custom', !isValid);
    fieldEl.classList.toggle('is-valid-custom', isValid);
    fieldEl.setAttribute('aria-invalid', String(!isValid));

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
    el.addEventListener('blur', () => setFieldState(el, validate(el.value)));
    el.addEventListener('input', () => {
      if (el.classList.contains('is-invalid-custom')) {
        setFieldState(el, validate(el.value));
      }
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    let allValid = true;
    Object.values(fields).forEach(({ el, validate }) => {
      if (!setFieldState(el, validate(el.value))) allValid = false;
    });

    if (!allValid) {
      showBanner('error', 'Please fix the highlighted fields before sending.');
      return;
    }

    const endpoint = form.getAttribute('action') || '';
    const isRealEndpoint = endpoint.startsWith('https://') && !endpoint.includes('YOUR_FORM_ID');

    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Sending...</span>';

    try {
      if (isRealEndpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        showBanner('success', 'Message sent successfully. Thanks for reaching out—I typically reply within 24 hours.');
      } else {
        showBanner('success', 'Validation passed! Connect your Formspree URL in form action to receive live emails.');
      }

      form.reset();
      Object.values(fields).forEach(({ el }) => {
        if (!el) return;
        el.classList.remove('is-valid-custom', 'is-invalid-custom');
        el.removeAttribute('aria-invalid');
      });
    } catch {
      showBanner('error', 'Could not send message right now. Please email ani.aragkar@gmail.com directly.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  });
}

/* 4. One-Click Copy Email (pages/contact.html) */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (!copyBtn) return;

  const email = copyBtn.getAttribute('data-email') || 'ani.aragkar@gmail.com';
  const labelEl = copyBtn.querySelector('.copy-label');

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      if (labelEl) labelEl.textContent = 'Copied!';
      setTimeout(() => {
        if (labelEl) labelEl.textContent = 'Copy';
      }, 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

/* 5. Global CTRL+K / CMD+K Command Palette (Linear / Raycast Pattern) */
function initCommandPalette() {
  const isSubPage = window.location.pathname.includes('/pages/');
  const prefix = isSubPage ? '../' : '';

  const commands = [
    { label: 'Go to Home', tag: 'Page', icon: 'home', run: () => (window.location.href = `${prefix}index.html`) },
    { label: 'Go to About & Field Log', tag: 'Page', icon: 'person', run: () => (window.location.href = `${prefix}pages/about.html`) },
    { label: 'Go to Projects', tag: 'Page', icon: 'apps', run: () => (window.location.href = `${prefix}pages/projects.html`) },
    { label: 'Go to Contact', tag: 'Page', icon: 'mail', run: () => (window.location.href = `${prefix}pages/contact.html`) },
    { label: 'Project: Synapse Biometric System', tag: 'Edge IoT', icon: 'memory', run: () => (window.location.href = `${prefix}pages/projects.html#synapse`) },
    { label: 'Project: VAJRA CORE Auditor', tag: 'Security', icon: 'shield_lock', run: () => (window.location.href = `${prefix}pages/projects.html#vajracore`) },
    { label: 'Project: AWS DevSecOps & K3s Pipeline', tag: 'Cloud', icon: 'cloud_sync', run: () => (window.location.href = `${prefix}pages/projects.html#devsecops`) },
    { label: 'Project: VajraBhoomi Land Governance', tag: 'Android', icon: 'android', run: () => (window.location.href = `${prefix}pages/projects.html#vajrabhoomi`) },
    { label: 'Project: Blockchain Agri-Traceability', tag: '1st Place', icon: 'token', run: () => (window.location.href = `${prefix}pages/projects.html#agri-blockchain`) },
    { label: 'Toggle Dark / Light Theme', tag: 'Action', icon: 'contrast', run: () => toggleThemeAction() },
    {
      label: 'Copy Email (ani.aragkar@gmail.com)',
      tag: 'Action',
      icon: 'content_copy',
      run: () => navigator.clipboard?.writeText('ani.aragkar@gmail.com')
    },
    { label: 'Open GitHub (@CompilHer)', tag: 'External', icon: 'open_in_new', run: () => window.open('https://github.com/CompilHer', '_blank', 'noopener,noreferrer') },
    { label: 'Open LinkedIn Profile', tag: 'External', icon: 'open_in_new', run: () => window.open('https://www.linkedin.com/in/aniket-aragkar/', '_blank', 'noopener,noreferrer') }
  ];

  // Auto-inject dialog into DOM so HTML stays DRY across all 4 pages
  const dialog = document.createElement('dialog');
  dialog.id = 'cmd-palette';
  dialog.className = 'cmd-palette';
  dialog.setAttribute('aria-label', 'Quick command palette');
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

  const input = dialog.querySelector('#cmd-input');
  const list = dialog.querySelector('#cmd-list');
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
        <button type="button" class="cmd-item ${idx === selectedIndex ? 'is-selected' : ''}" data-idx="${idx}" role="option" aria-selected="${idx === selectedIndex}">
          <span class="cmd-item-left">
            <span class="material-symbols-outlined" aria-hidden="true">${cmd.icon}</span>
            <span>${cmd.label}</span>
          </span>
          <span class="cmd-item-tag">${cmd.tag}</span>
        </button>
      </li>`
      )
      .join('');
  };

  const openPalette = () => {
    input.value = '';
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

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    filtered = commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
    );
    selectedIndex = 0;
    renderList();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % Math.max(filtered.length, 1);
      renderList();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1);
      renderList();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeSelected();
    }
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.cmd-item');
    if (!btn) return;
    selectedIndex = Number(btn.getAttribute('data-idx'));
    executeSelected();
  });

  // Close when clicking outside backdrop
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  // Global keyboard shortcut: Ctrl+K or Cmd+K
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else openPalette();
    }
  });

  // Optional navbar button trigger
  const triggerBtn = document.getElementById('cmd-palette-trigger');
  if (triggerBtn) {
    triggerBtn.addEventListener('click', openPalette);
  }
}

/* 6. Cursor-Tracking Spotlight Glow on Cards */
function initSpotlightCards() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cards = document.querySelectorAll('.surface-card, .project-card, .gallery-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });
}

/* 7. Reading Progress Bar & Staggered Scroll Reveals */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  let ticking = false;
  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
    bar.style.transform = `scaleX(${progress})`;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
  update();
}

function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  // Reveal secondary sections & timeline/gallery cards cleanly without touching above-the-fold LCP
  const targets = document.querySelectorAll(
    'main section:not(:first-of-type), .timeline-item, .gallery-card'
  );
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach((el) => {
    el.classList.add('reveal-ready');
    observer.observe(el);
  });
}

/* 8. Interactive Hero Mini-CLI (index.html) */
function initHeroCLI() {
  const cliInput = document.getElementById('cli-input');
  const cliOutput = document.getElementById('cli-output');
  const cliTitle = document.getElementById('cli-filename');
  const chips = document.querySelectorAll('.cli-chip');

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
<span class="code-key">web</span>       : <span class="code-str">HTML5 · CSS3 · Bootstrap 5 · Vanilla JS</span>`
  };

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear' || cmd === 'profile') {
      cliOutput.innerHTML = defaultHTML;
      if (cliTitle) cliTitle.textContent = 'profile.json';
      return;
    }

    if (cmd === 'theme') {
      const next = toggleThemeAction();
      if (cliTitle) cliTitle.textContent = 'compilher@scoe:~';
      cliOutput.innerHTML = `<span class="code-status">✓</span> Switched theme to <span class="code-key">${next}</span> mode.`;
      return;
    }

    if (responses[cmd]) {
      if (cliTitle) cliTitle.textContent = `compilher@scoe:~$ ${cmd}`;
      cliOutput.innerHTML = responses[cmd];
    } else {
      if (cliTitle) cliTitle.textContent = 'compilher@scoe:~';
      cliOutput.innerHTML = `<span class="code-key">bash:</span> ${cmd.replace(/[<>&]/g, '')}: command not found.\nType <span class="code-status">help</span> to see available commands.`;
    }
  };

  cliInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(cliInput.value);
      cliInput.value = '';
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      runCommand(chip.getAttribute('data-cmd') || '');
    });
  });
}

/* 9. Click-to-Zoom Photo Lightbox (pages/about.html) */
function initGalleryLightbox() {
  const galleryCards = document.querySelectorAll('.gallery-card');
  if (!galleryCards.length) return;

  const dialog = document.createElement('dialog');
  dialog.id = 'gallery-lightbox';
  dialog.className = 'gallery-lightbox';
  dialog.setAttribute('aria-label', 'Enlarged event photo');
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

  const imgEl = dialog.querySelector('#lightbox-img');
  const titleEl = dialog.querySelector('#lightbox-title');
  const descEl = dialog.querySelector('#lightbox-desc');
  const closeBtn = dialog.querySelector('#lightbox-close');

  const openCard = (card) => {
    const img = card.querySelector('img');
    const title = card.querySelector('strong');
    const desc = card.querySelector('.project-desc');
    if (!img) return;

    imgEl.src = img.src;
    imgEl.alt = img.alt;
    titleEl.textContent = title ? title.textContent : '';
    descEl.textContent = desc ? desc.textContent : '';
    dialog.showModal();
  };

  galleryCards.forEach((card) => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('click', () => openCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCard(card);
      }
    });
  });

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
}