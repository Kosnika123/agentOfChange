/* ============================================
   AGENTS OF CHANGE INTERNATIONAL
   Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Mobile nav toggle ---- */
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navDonate = document.querySelector('.nav-donate');

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const isOpen = navLinks.classList.contains('open');
      toggle.setAttribute('aria-expanded', isOpen);
      if (navDonate) navDonate.style.display = isOpen ? 'inline-block' : '';
    });
  }

  /* ---- Scroll-triggered fade-up ---- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

 document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  /* ---- Animated stat counters ---- */
  const stats = document.querySelectorAll('[data-count]');

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(el => countObserver.observe(el));

  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1600;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      if (target >= 1000) {
        el.textContent = prefix + Math.round(current).toLocaleString() + suffix;
      } else {
        el.textContent = prefix + Math.round(current) + suffix;
      }

      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  /* ---- Sticky nav shadow on scroll ---- */
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      nav.style.boxShadow = '0 2px 20px rgba(0,0,0,0.07)';
    } else {
      nav.style.boxShadow = 'none';
    }
  }, { passive: true });

});

// ============================================
// DARK MODE TOGGLE
// ============================================
(function () {
  const toggle = document.getElementById('themeToggle');
  const html = document.documentElement;
  const STORAGE_KEY = 'aci-theme';

  // Determine initial theme
  function getPreferredTheme() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;
    // Respect OS preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    toggle.setAttribute('aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  // Apply on load (no flash)
  setTheme(getPreferredTheme());

  // Toggle on click
  toggle.addEventListener('click', function () {
    const current = html.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Listen for OS theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });
})();


/* ============================================
   CONTACT PAGE JS
   Form validation & submission handling
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');

  if (!form) return;

  /* ---- Field validators ---- */
  const validators = {
    fullName: (val) => val.trim().length >= 2 ? null : 'Please enter your full name.',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? null : 'Please enter a valid email address.',
    country: (val) => val ? null : 'Please select your country.',
    subject: (val) => val ? null : 'Please select a subject.',
    message: (val) => val.trim().length >= 10 ? null : 'Please enter a message (at least 10 characters).',
  };

  /* ---- Show / clear field error ---- */
  function showError(field, message) {
    field.classList.add('error');
    const errorEl = field.parentElement.querySelector('.field-error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearError(field) {
    field.classList.remove('error');
    const errorEl = field.parentElement.querySelector('.field-error');
    if (errorEl) errorEl.textContent = '';
  }

  /* ---- Live validation on blur ---- */
  Object.keys(validators).forEach(name => {
    const field = form.elements[name];
    if (!field) return;

    field.addEventListener('blur', () => {
      const error = validators[name](field.value);
      if (error) {
        showError(field, error);
      } else {
        clearError(field);
      }
    });

    field.addEventListener('input', () => {
      if (field.classList.contains('error')) {
        const error = validators[name](field.value);
        if (!error) clearError(field);
      }
    });
  });

  /* ---- Submit ---- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let valid = true;

    Object.keys(validators).forEach(name => {
      const field = form.elements[name];
      if (!field) return;
      const error = validators[name](field.value);
      if (error) {
        showError(field, error);
        valid = false;
      } else {
        clearError(field);
      }
    });

    if (!valid) {
      // Focus first error field
      const firstError = form.querySelector('.error');
      if (firstError) firstError.focus();
      return;
    }

    // Simulate submission
    submitBtn.classList.add('loading');
    submitBtn.querySelector('.btn-text').textContent = 'Sending…';

    setTimeout(() => {
      form.style.display = 'none';
      formSuccess.hidden = false;
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1400);
  });

});


/* ============================================
   DONATE PAGE JS
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  const form = document.getElementById('donateForm');
  if (!form) return;

  const amountBtns = document.querySelectorAll('.amount-btn');
  const customAmountInput = document.getElementById('donationAmount');
  const methodCards = document.querySelectorAll('.method-card');
  const piTitle = document.getElementById('piTitle');
  const piDetail = document.getElementById('piDetail');
  const summaryAmount = document.getElementById('summaryAmount');
  const summaryMethod = document.getElementById('summaryMethod');

  const uploadZone = document.getElementById('uploadZone');
  const uploadInput = document.getElementById('proofUpload');
  const uploadPlaceholder = document.getElementById('uploadPlaceholder');
  const uploadPreview = document.getElementById('uploadPreview');
  const uploadFileName = document.getElementById('uploadFileName');
  const uploadRemove = document.getElementById('uploadRemove');
  const uploadError = document.getElementById('uploadError');

  const submitBtn = document.getElementById('donateSubmitBtn');
  const donateSuccess = document.getElementById('donateSuccess');

  const paymentDetails = {
    zelle: {
      title: 'Send via Zelle',
      detail: 'Kindly make payment to <strong>+1234567890</strong>, then upload your proof of payment below.'
    },
    cashapp: {
      title: 'Send via Cash App',
      detail: 'Kindly make payment to <strong>$AgentsOfChange</strong>, then upload your proof of payment below.'
    },
    venmo: {
      title: 'Send via Venmo',
      detail: 'Kindly make payment to <strong>@AgentsOfChange</strong>, then upload your proof of payment below.'
    }
  };

  /* ---- Amount preset buttons ---- */
  amountBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      amountBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      customAmountInput.value = btn.dataset.amount;
      updateSummary();
    });
  });

  customAmountInput.addEventListener('input', () => {
    amountBtns.forEach(b => b.classList.remove('active'));
    const matching = [...amountBtns].find(b => b.dataset.amount === customAmountInput.value);
    if (matching) matching.classList.add('active');
    updateSummary();
  });

  /* ---- Payment method switching ---- */
  methodCards.forEach(card => {
    const radio = card.querySelector('input[type="radio"]');
    card.addEventListener('click', () => {
      methodCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      radio.checked = true;
      const method = radio.value;
      const details = paymentDetails[method];
      if (details) {
        piTitle.textContent = details.title;
        piDetail.innerHTML = details.detail;
      }
      updateSummary();
    });
  });

  function updateSummary() {
    const amount = parseFloat(customAmountInput.value) || 0;
    summaryAmount.textContent = '$' + amount.toFixed(2);
    const checkedMethod = form.querySelector('input[name="paymentMethod"]:checked');
    const methodLabel = checkedMethod ? checkedMethod.closest('.method-card').querySelector('.method-name').textContent : '';
    summaryMethod.textContent = 'via ' + methodLabel;
  }

  updateSummary();

  /* ---- File upload ---- */
  function handleFile(file) {
    if (!file) return;

    const maxSize = 512 * 1024 * 1024; // 512MB
    if (file.size > maxSize) {
      uploadError.textContent = 'File is too large. Max size is 512MB.';
      return;
    }

    uploadError.textContent = '';
    uploadPlaceholder.hidden = true;
    uploadPreview.hidden = false;
    uploadFileName.textContent = file.name;
  }

  uploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    handleFile(file);
  });

  ['dragover', 'dragenter'].forEach(evt => {
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach(evt => {
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.remove('dragover');
    });
  });

  uploadZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file) {
      uploadInput.files = e.dataTransfer.files;
      handleFile(file);
    }
  });

  uploadZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      uploadInput.click();
    }
  });

  uploadRemove.addEventListener('click', (e) => {
    e.stopPropagation();
    uploadInput.value = '';
    uploadPlaceholder.hidden = false;
    uploadPreview.hidden = true;
  });

  /* ---- Validation ---- */
  const validators = {
    firstName: (val) => val.trim().length >= 1 ? null : 'Please enter your first name.',
    lastName: (val) => val.trim().length >= 1 ? null : 'Please enter your last name.',
    donorEmail: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? null : 'Please enter a valid email address.',
  };

  function showError(field, message) {
    field.classList.add('error');
    const errorEl = field.parentElement.querySelector('.field-error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearError(field) {
    field.classList.remove('error');
    const errorEl = field.parentElement.querySelector('.field-error');
    if (errorEl) errorEl.textContent = '';
  }

  Object.keys(validators).forEach(name => {
    const field = form.elements[name];
    if (!field) return;
    field.addEventListener('blur', () => {
      const error = validators[name](field.value);
      if (error) showError(field, error); else clearError(field);
    });
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) {
        const error = validators[name](field.value);
        if (!error) clearError(field);
      }
    });
  });

  /* ---- Submit ---- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let valid = true;

    Object.keys(validators).forEach(name => {
      const field = form.elements[name];
      if (!field) return;
      const error = validators[name](field.value);
      if (error) { showError(field, error); valid = false; }
      else clearError(field);
    });

    const amount = parseFloat(customAmountInput.value);
    if (!amount || amount <= 0) {
      const amountError = customAmountInput.closest('.form-group').querySelector('.field-error');
      if (amountError) amountError.textContent = 'Please enter a valid donation amount.';
      valid = false;
    }

    if (!uploadInput.files || uploadInput.files.length === 0) {
      uploadError.textContent = 'Please upload proof of payment.';
      valid = false;
    } else {
      uploadError.textContent = '';
    }

    if (!valid) {
      const firstError = form.querySelector('.error') || (uploadError.textContent ? uploadZone : null);
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    submitBtn.classList.add('loading');
    submitBtn.querySelector('.btn-text').textContent = 'Processing…';

    setTimeout(() => {
      form.style.display = 'none';
      donateSuccess.hidden = false;
      donateSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1400);
  });

});