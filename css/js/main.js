(function () {
  'use strict';

  /* ============================================================
     CONFIG — Replace with your Formspree endpoint after setup
     ============================================================ */
  const FORM_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

  /* ===== Elements ===== */
  const form = document.getElementById('leadForm');
  const steps = form ? form.querySelectorAll('.step') : [];
  const progressFill = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');
  const successBox = document.getElementById('formSuccess');
  const yearEl = document.getElementById('year');
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');

  let currentStep = 1;
  const totalSteps = steps.length;

  /* ===== Footer year ===== */
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ===== Mobile nav ===== */
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open);
    });
  }

  /* ===== Step navigation ===== */
  function showStep(n) {
    currentStep = n;
    steps.forEach((s) => {
      s.classList.toggle('is-active', Number(s.dataset.step) === n);
    });
    const pct = (n / totalSteps) * 100;
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressLabel) progressLabel.textContent = `Step ${n} of ${totalSteps}`;
  }

  function validateStep(n) {
    const step = form.querySelector(`.step[data-step="${n}"]`);
    if (!step) return true;

    let valid = true;
    const requiredFields = step.querySelectorAll('[required]');

    requiredFields.forEach((field) => {
      const errorEl = step.querySelector(`[data-error-for="${field.name}"]`);

      // Handle radio groups
      if (field.type === 'radio') {
        const group = step.querySelectorAll(`input[name="${field.name}"]`);
        const checked = Array.from(group).some((r) => r.checked);
        if (!checked) {
          valid = false;
          if (errorEl) errorEl.textContent = 'Please select an option.';
        } else if (errorEl) errorEl.textContent = '';
        return;
      }

      // Handle checkbox
      if (field.type === 'checkbox') {
        if (!field.checked) {
          valid = false;
          if (errorEl) errorEl.textContent = 'This is required.';
        } else if (errorEl) errorEl.textContent = '';
        return;
      }

      // Handle text/select/tel/email
      if (!field.value.trim()) {
        valid = false;
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) errorEl.textContent = 'This field is required.';
      } else if (field.type === 'tel' && !/^(\+27|0)[6-8][0-9]{8}$/.test(field.value.replace(/\s/g, ''))) {
        valid = false;
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) errorEl.textContent = 'Enter a valid SA cell number (e.g. 082 123 4567).';
      } else if (field.type === 'email' && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
        valid = false;
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) errorEl.textContent = 'Enter a valid email address.';
      } else {
        field.removeAttribute('aria-invalid');
        if (errorEl) errorEl.textContent = '';
      }
    });

    return valid;
  }

  /* ===== Button handlers ===== */
  if (form) {
    form.querySelectorAll('[data-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (validateStep(currentStep) && currentStep < totalSteps) {
          showStep(currentStep + 1);
        }
      });
    });

    form.querySelectorAll('[data-prev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (currentStep > 1) showStep(currentStep - 1);
      });
    });

    /* ===== Submit ===== */
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Honeypot check
      const hp = form.querySelector('[name="website"]');
      if (hp && hp.value) return; // bot detected — silently drop

      if (!validateStep(currentStep)) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      try {
        const data = new FormData(form);
        data.delete('website'); // remove honeypot from submission

        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data
        });

        if (res.ok) {
          form.querySelectorAll('.step').forEach((s) => (s.style.display = 'none'));
          if (progressFill) progressFill.parentElement.parentElement.style.display = 'none';
          if (successBox) successBox.hidden = false;
        } else {
          throw new Error('Form submission failed');
        }
      } catch (err) {
        console.error(err);
        alert('Sorry, something went wrong. Please call 066 222 7812 or email quotes@kznfleetcargoinsurance.co.za.');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Get My Free Quote →';
        }
      }
    });
  }
})();
