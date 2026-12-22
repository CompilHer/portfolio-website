'use strict';

/**
 * Portfolio Interactivity Module (Phase 2)
 * Features:
 * 1. Persistent Dark/Light Theme Switcher (with OS preference fallback)
 * 2. Live Project Search & Visible Counter (enhances pure-CSS filters)
 * 3. Contact Form Real-Time Validation & Async Fetch Submission
 * 4. One-Click Email Copy Utility
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initProjectSearch();
  initContactForm();
  initCopyEmail();
});

/* 1. Theme Toggle (localStorage + prefers-color-scheme) */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  const iconEl = toggleBtn.querySelector('.material-symbols-outlined');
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
    toggleBtn.setAttribute(
      'aria-label',
      isLight ? 'Switch to dark mode' : 'Switch to light mode'
    );
    toggleBtn.setAttribute(
      'title',
      isLight ? 'Switch to dark mode' : 'Switch to light mode'
    );
  };

  // Sync button UI with current theme on load
  applyTheme(getActiveTheme());

  // Manual toggle click
  toggleBtn.addEventListener('click', () => {
    const nextTheme = getActiveTheme() === 'light' ? 'dark' : 'light';
    localStorage.setItem('portfolio-theme', nextTheme);
    applyTheme(nextTheme);
  });

  // Follow OS theme changes live if user hasn't set a manual override
  mediaQuery.addEventListener('change', (event) => {
    if (!localStorage.getItem('portfolio-theme')) {
      applyTheme(event.matches ? 'light' : 'dark');
    }
  });
}

/* 2. Live Project Search & Counter (pages/projects.html)
   Works cleanly alongside the existing pure-CSS category radio filters */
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
      const matchesCategory =
        activeFilter === 'all' || categories.includes(activeFilter);
      const matchesSearch =
        !query || item.textContent.toLowerCase().includes(query);

      // Use a dedicated class so JS never conflicts with CSS radio rules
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
  filterRadios.forEach((radio) => {
    radio.addEventListener('change', updateProjectVisibility);
  });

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
      validate: (val) =>
        val.trim().length >= 2 ? '' : 'Please enter at least 2 characters.'
    },
    email: {
      el: document.getElementById('sender-email'),
      validate: (val) =>
        emailRegex.test(val.trim()) ? '' : 'Please enter a valid email address.'
    },
    message: {
      el: document.getElementById('message-body'),
      validate: (val) =>
        val.trim().length >= 10
          ? ''
          : 'Please share at least 10 characters about your inquiry.'
    }
  };

  const setFieldState = (fieldEl, errorMsg) => {
    if (!fieldEl) return true;
    const errorEl = document.getElementById(`${fieldEl.id}-error`);
    const isValid = errorMsg === '';

    fieldEl.classList.toggle('is-invalid-custom', !isValid);
    fieldEl.classList.toggle('is-valid-custom', isValid);
    fieldEl.setAttribute('aria-invalid', String(!isValid));

    if (errorEl) {
      errorEl.textContent = errorMsg;
    }
    return isValid;
  };

  const showBanner = (type, text) => {
    if (!statusBanner) return;
    statusBanner.className = `form-status form-status--${type}`;
    statusBanner.textContent = text;
  };

  // Validate individual fields on blur and re-validate live while typing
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
      if (!setFieldState(el, validate(el.value))) {
        allValid = false;
      }
    });

    if (!allValid) {
      showBanner('error', 'Please fix the highlighted fields before sending.');
      return;
    }

    const endpoint = form.getAttribute('action') || '';
    const isRealEndpoint =
      endpoint.startsWith('https://') && !endpoint.includes('YOUR_FORM_ID');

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

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        showBanner(
          'success',
          'Message sent successfully. Thanks for reaching out—I typically reply within 24 hours.'
        );
      } else {
        // Safe local fallback if Formspree endpoint is not configured yet
        showBanner(
          'success',
          'Validation passed! Connect your Formspree URL in form action to receive live emails.'
        );
      }

      form.reset();
      Object.values(fields).forEach(({ el }) => {
        if (!el) return;
        el.classList.remove('is-valid-custom', 'is-invalid-custom');
        el.removeAttribute('aria-invalid');
      });
    } catch (error) {
      showBanner(
        'error',
        'Could not send message right now. Please email ani.aragkar@gmail.com directly.'
      );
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