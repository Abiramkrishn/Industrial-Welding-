/**
 * AJAX enquiry forms: <form data-ajax-form action="/send-enquiry.php">
 * - inline validation with friendly messages
 * - drag & drop file field ([data-dropzone])
 * - time-trap + honeypot fields for spam protection
 * - ?product=<slug> preselects the product/service select; ?type=<name> starts the message
 */
const MAX_FILE_MB = 10;
const ALLOWED_EXT = ['pdf', 'dwg', 'dxf', 'step', 'stp', 'jpg', 'jpeg', 'png', 'zip'];

function messageFor(field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
  const v = field.validity;
  const label = field.dataset.label || 'This field';
  if (v.valueMissing) return field.tagName === 'SELECT' ? `Please choose ${label.toLowerCase()}.` : `${label} is required.`;
  if (v.typeMismatch && field.type === 'email') return 'Please enter a valid email address.';
  if (v.patternMismatch) return field.dataset.patternMessage || `Please check ${label.toLowerCase()}.`;
  if (v.tooShort) return `${label} looks a little short.`;
  if (v.customError) return field.validationMessage;
  return '';
}

function showError(field: HTMLElement & { validity: ValidityState }, msg: string) {
  const wrap = field.closest<HTMLElement>('.field');
  const err = wrap?.querySelector<HTMLElement>('.field__error');
  wrap?.classList.toggle('has-error', !!msg);
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (err) err.textContent = msg;
}

function validateField(field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean {
  if (field.type === 'file') return true;
  const msg = field.checkValidity() ? '' : messageFor(field);
  showError(field, msg);
  return !msg;
}

function initDropzone(form: HTMLFormElement) {
  const zone = form.querySelector<HTMLElement>('[data-dropzone]');
  const input = zone?.querySelector<HTMLInputElement>('input[type="file"]');
  if (!zone || !input) return () => {};
  const nameEl = zone.querySelector<HTMLElement>('[data-file-name]');
  const clearBtn = zone.querySelector<HTMLButtonElement>('[data-file-clear]');
  const errEl = zone.closest('.field')?.querySelector<HTMLElement>('.field__error');

  const setError = (msg: string) => {
    zone.closest('.field')?.classList.toggle('has-error', !!msg);
    if (errEl) errEl.textContent = msg;
  };
  const check = () => {
    const file = input.files?.[0];
    if (!file) {
      zone.classList.remove('has-file');
      if (nameEl) nameEl.textContent = '';
      setError('');
      return true;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXT.includes(ext)) {
      input.value = '';
      zone.classList.remove('has-file');
      setError(`Unsupported file type. Allowed: ${ALLOWED_EXT.join(', ').toUpperCase()}.`);
      return false;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      input.value = '';
      zone.classList.remove('has-file');
      setError(`File is too large. Maximum size is ${MAX_FILE_MB} MB.`);
      return false;
    }
    setError('');
    zone.classList.add('has-file');
    if (nameEl) nameEl.textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`;
    return true;
  };

  const prevent = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const onEnter = (e: DragEvent) => {
    prevent(e);
    zone.classList.add('is-drag');
  };
  const onLeave = (e: DragEvent) => {
    prevent(e);
    zone.classList.remove('is-drag');
  };
  const onDrop = (e: DragEvent) => {
    prevent(e);
    zone.classList.remove('is-drag');
    const files = e.dataTransfer?.files;
    if (files && files.length) {
      const dt = new DataTransfer();
      dt.items.add(files[0]);
      input.files = dt.files;
      check();
    }
  };
  const onClear = (e: Event) => {
    e.preventDefault();
    input.value = '';
    check();
  };

  zone.addEventListener('dragenter', onEnter);
  zone.addEventListener('dragover', onEnter);
  zone.addEventListener('dragleave', onLeave);
  zone.addEventListener('drop', onDrop);
  input.addEventListener('change', check);
  clearBtn?.addEventListener('click', onClear);
  (form as HTMLFormElement & { __checkFile?: () => boolean }).__checkFile = check;

  return () => {
    zone.removeEventListener('dragenter', onEnter);
    zone.removeEventListener('dragover', onEnter);
    zone.removeEventListener('dragleave', onLeave);
    zone.removeEventListener('drop', onDrop);
    input.removeEventListener('change', check);
    clearBtn?.removeEventListener('click', onClear);
  };
}

export function initForms(): () => void {
  const forms = [...document.querySelectorAll<HTMLFormElement>('form[data-ajax-form]')];
  const cleanups: Array<() => void> = [];

  // Preselect a product from ?product=
  const params = new URLSearchParams(location.search);
  const preselect = params.get('product');

  for (const form of forms) {
    form.noValidate = true;
    const started = form.querySelector<HTMLInputElement>('input[name="_started"]');
    if (started) started.value = String(Date.now());

    if (preselect) {
      const select = form.querySelector<HTMLSelectElement>('select[data-preselect]');
      const opt = select && [...select.options].find((o) => o.dataset.slug === preselect);
      if (select && opt) select.value = opt.value;
    }
    // ?type=<product type> (from the product-type gallery) starts the message
    const typeName = params.get('type');
    const message = form.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
    if (typeName && message && !message.value) message.value = `Product type: ${typeName.slice(0, 120)}\nSize, grade and quantity: `;

    const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      'input:not([type="hidden"]):not([tabindex="-1"]), textarea, select',
    )];
    const onBlur = (e: Event) => {
      const f = e.target as HTMLInputElement;
      if (f.value || f.closest('.field')?.classList.contains('has-error')) validateField(f);
    };
    const onInput = (e: Event) => {
      const f = e.target as HTMLInputElement;
      if (f.closest('.field')?.classList.contains('has-error')) validateField(f);
    };
    fields.forEach((f) => {
      f.addEventListener('blur', onBlur);
      f.addEventListener('input', onInput);
    });

    const cleanupDrop = initDropzone(form);
    const status = form.querySelector<HTMLElement>('[data-form-status]');
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');

    const setStatus = (type: 'idle' | 'loading' | 'success' | 'error', msg = '') => {
      form.dataset.state = type;
      if (status) {
        status.textContent = msg;
        status.dataset.type = type;
      }
      if (submit) {
        submit.disabled = type === 'loading';
        submit.setAttribute('aria-busy', String(type === 'loading'));
      }
    };

    const onSubmit = async (e: SubmitEvent) => {
      e.preventDefault();
      const results = fields.map(validateField);
      const fileOk = (form as HTMLFormElement & { __checkFile?: () => boolean }).__checkFile?.() ?? true;
      if (results.includes(false) || !fileOk) {
        const firstBad = fields[results.indexOf(false)];
        firstBad?.focus();
        setStatus('error', 'Please check the highlighted fields.');
        return;
      }

      setStatus('loading', 'Sending your enquiry…');
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        let data: { ok?: boolean; message?: string } = {};
        try {
          data = await res.json();
        } catch {
          /* non-JSON response */
        }
        if (!res.ok || !data.ok) throw new Error(data.message || 'Something went wrong.');
        form.reset();
        form.querySelector('[data-dropzone]')?.classList.remove('has-file');
        if (started) started.value = String(Date.now());
        setStatus('success', data.message || 'Thank you! Your enquiry has been sent. Our team will get in touch shortly.');
      } catch (err) {
        const msg = err instanceof Error && err.message !== 'Failed to fetch' ? err.message : '';
        setStatus(
          'error',
          `${msg ? msg + ' ' : ''}We couldn't send your enquiry right now. Please call or WhatsApp us on +971 56 822 9717, or email sales@aqaaeng.com or aqaasharjah@gmail.com.`,
        );
      }
    };

    form.addEventListener('submit', onSubmit);
    cleanups.push(() => {
      form.removeEventListener('submit', onSubmit);
      fields.forEach((f) => {
        f.removeEventListener('blur', onBlur);
        f.removeEventListener('input', onInput);
      });
      cleanupDrop();
    });
  }
  return () => cleanups.forEach((fn) => fn());
}
