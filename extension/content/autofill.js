// Fursa – on-demand form autofill. Injected ONLY when the user clicks "Fill this form" or presses the shortcut.
// It fills fields and highlights them. It NEVER clicks Submit or submits the form: the user reviews and submits.
(() => {
  if (globalThis.__fursaAutofill) return;

  const BLOCKED = [/(^|\.)linkedin\.com$/i, /(^|\.)indeed\.[a-z.]+$/i, /(^|\.)bayt\.com$/i, /(^|\.)gulftalent\.com$/i, /(^|\.)naukrigulf\.com$/i, /(^|\.)jadarat\.sa$/i, /(^|\.)hrsd\.gov\.sa$/i];

  // Field key -> descriptor regex (English + Arabic). Order matters: more specific keys first.
  const PATTERNS = [
    ['confirmEmail', /(confirm|re-?enter|repeat|verify).{0,12}e-?mail|تأكيد البريد/i],
    ['email', /e-?mail|البريد/i],
    ['firstName', /first.?name|given.?name|\bfname\b|forename|first_name|firstname|الاسم الأول|الاسم الاول|الإسم الأول/i],
    ['lastName', /last.?name|family.?name|surname|\blname\b|last_name|lastname|اسم العائلة|الاسم الأخير|اسم العائله|الاسم الاخير/i],
    ['middleName', /middle.?name|الاسم الأوسط|اسم الأب/i],
    ['linkedin', /linked.?in|لينكد/i],
    ['github', /git.?hub/i],
    ['website', /website|portfolio|personal.?(site|url|page)|other.?url|blog|الموقع الشخصي|معرض الأعمال/i],
    ['phone', /phone|mobile|\btel\b|telephone|cell|whats.?app|الجوال|الهاتف|الموبايل|رقم التواصل|الجوّال/i],
    ['salary', /salary|compensation|expected.?(pay|ctc)|desired.?pay|الراتب|الأجر/i],
    ['notice', /notice.?period|availability|available.?(to|from)|start.?date|when can you start|فترة الإشعار|مدة الإشعار|تاريخ المباشرة|متى يمكنك/i],
    ['nationality', /nationality|citizenship|الجنسية/i],
    ['idType', /iqama|national.?id|id.?type|residency.?(status|type)|نوع الهوية|نوع الإقامة|رقم الإقامة|رقم الهوية|الهوية الوطنية/i],
    ['gpa', /\bgpa\b|grade.?point|cgpa|المعدل/i],
    ['graduationYear', /graduation.?(year|date)|year.?of.?graduation|grad.?year|سنة التخرج|تاريخ التخرج/i],
    ['university', /university|college|school|institution|الجامعة|الكلية|المؤسسة التعليمية/i],
    ['degree', /degree|qualification|major|discipline|field.?of.?study|المؤهل|التخصص|الدرجة العلمية/i],
    ['relocate', /relocat|انتقال|willing to move/i],
    ['gender', /gender|\bsex\b|الجنس/i],
    ['country', /country|الدولة|البلد/i],
    ['city', /city|town|location|current.?location|where.*(live|based)|المدينة|مكان الإقامة|الموقع الحالي|المنطقة/i],
    ['coverLetter', /cover.?letter|motivation|why.*(join|work|interested|company|role)|additional.?information|message to|tell us about|introduce yourself|رسالة|خطاب التغطية|خطاب تعريفي|لماذا ترغب|معلومات إضافية/i],
    ['fullName', /full.?name|^\s*name\s*\*?\s*$|your.?name|candidate.?name|legal.?name|الاسم الكامل|^\s*الاسم\s*\*?\s*$|الاسم الثلاثي|الاسم الرباعي/i],
  ];

  // Platform-specific selectors (explicit, checked before heuristics).
  const PLATFORM_SELECTORS = {
    greenhouse: {
      firstName: '#first_name, input[name="job_application[first_name]"]', lastName: '#last_name, input[name="job_application[last_name]"]',
      email: '#email, input[name="job_application[email]"]', phone: '#phone, input[name="job_application[phone]"]',
      city: '#candidate-location, #job_application_location, input[name="job_application[location]"]',
      coverLetter: '#cover_letter_text, textarea[name="job_application[cover_letter_text]"]',
    },
    lever: {
      fullName: 'input[name="name"]', email: 'input[name="email"]', phone: 'input[name="phone"]', city: 'input[name="location"]',
      linkedin: 'input[name="urls[LinkedIn]"]', github: 'input[name="urls[GitHub]"]', website: 'input[name="urls[Portfolio]"], input[name="urls[Other]"]',
      coverLetter: 'textarea[name="comments"]',
    },
    workday: {
      firstName: '[data-automation-id="legalNameSection_firstName"]', lastName: '[data-automation-id="legalNameSection_lastName"]',
      email: '[data-automation-id="email"]', phone: '[data-automation-id="phone-number"]', city: '[data-automation-id="addressSection_city"]',
      linkedin: '[data-automation-id="linkedinQuestion"]', website: '[data-automation-id="website"]',
    },
    smartrecruiters: {
      firstName: '#first-name-input, input[name="firstName"]', lastName: '#last-name-input, input[name="lastName"]',
      email: '#email-input, input[name="email"]', confirmEmail: '#confirm-email-input, input[name="confirmEmail"]',
      phone: '#phone-number-input, input[name="phoneNumber"]', city: '#location-input, input[name="location"]',
      linkedin: '#linkedin-input, input[name="linkedin"]', website: '#website-input, input[name="website"]',
      coverLetter: 'textarea[name="message"], #hiring-manager-message-input',
    },
  };

  const AUTOCOMPLETE = { 'given-name': 'firstName', 'family-name': 'lastName', name: 'fullName', email: 'email', tel: 'phone', 'tel-national': 'phone', 'address-level2': 'city', 'country-name': 'country', country: 'country', url: 'website', 'additional-name': 'middleName' };

  function detectPlatform(doc) {
    const h = location.hostname;
    if (/greenhouse\.io$/.test(h) || doc.querySelector('#application_form, form#application-form, #grnhse_app, input[name^="job_application["]')) return 'greenhouse';
    if (/lever\.co$/.test(h) || doc.querySelector('form[action*="lever.co"], .application-form input[name="urls[LinkedIn]"], .lever-application')) return 'lever';
    if (/myworkdayjobs\.com$|workday\.com$/.test(h) || doc.querySelector('[data-automation-id="legalNameSection_firstName"], [data-automation-id^="formField-"]')) return 'workday';
    if (/smartrecruiters\.com$/.test(h) || doc.querySelector('oneclick-ui, spl-form-field, #first-name-input')) return 'smartrecruiters';
    return 'generic';
  }

  /** All form controls including those inside open shadow roots. */
  function allControls(root, out = []) {
    const walker = root.querySelectorAll('input, textarea, select, *');
    for (const el of walker) {
      if (el.matches('input, textarea, select')) out.push(el);
      if (el.shadowRoot) allControls(el.shadowRoot, out);
    }
    return out;
  }

  function textOf(el) { return (el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim(); }

  function describe(el) {
    const parts = [];
    const root = el.getRootNode();
    if (el.id && root.querySelector) {
      try { const l = root.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) parts.push(textOf(l)); } catch (_) { /* ignore */ }
    }
    const wrap = el.closest('label'); if (wrap) parts.push(textOf(wrap));
    const al = el.getAttribute('aria-label'); if (al) parts.push(al);
    const lb = el.getAttribute('aria-labelledby');
    if (lb && root.getElementById) lb.split(/\s+/).forEach((id) => { const n = root.getElementById(id); if (n) parts.push(textOf(n)); });
    ['placeholder', 'name', 'id', 'title', 'data-automation-id', 'data-qa', 'autocomplete'].forEach((a) => { const v = el.getAttribute(a); if (v) parts.push(v.replace(/[_\-[\]]+/g, ' ')); });
    if (parts.join('').length < 3) {
      // Fallback: nearest preceding label-ish text within the field container (Workday / custom UIs)
      const box = el.closest('[data-automation-id^="formField"], .field, .form-group, .application-question, li, fieldset, div');
      if (box) { const lab = box.querySelector('label, legend, .label, [class*="label"]'); if (lab) parts.push(textOf(lab)); }
    }
    return parts.join(' | ').slice(0, 300);
  }

  function visible(el) {
    if (el.disabled || el.readOnly) return false;
    const type = (el.getAttribute('type') || '').toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image', 'file', 'password', 'search'].includes(type)) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && (r.width > 0 || r.height > 0);
  }

  function setNativeValue(el, value) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    el.focus({ preventScroll: true });
    if (setter) setter.call(el, value); else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true, composed: true }));
  }

  const n = (s) => String(s || '').toLowerCase().normalize('NFKC').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();

  function chooseOption(select, value, key) {
    const want = n(value);
    if (!want) return false;
    const opts = [...select.options].filter((o) => o.value !== '' || o.text.trim());
    const syn = {
      yes: ['yes', 'نعم', 'true'], no: ['no', 'لا', 'false'], male: ['male', 'man', 'ذكر'], female: ['female', 'woman', 'انثى', 'أنثى'],
    };
    const wants = syn[want] || [want];
    let best = opts.find((o) => wants.includes(n(o.text)) || wants.includes(n(o.value)));
    if (!best) best = opts.find((o) => wants.some((w) => n(o.text).includes(w) || (w.length > 3 && w.includes(n(o.text)) && n(o.text).length > 3)));
    if (!best && key === 'country') best = opts.find((o) => /saudi|السعودي/.test(n(o.text)) && /saudi|سعود/.test(want));
    if (!best) return false;
    setNativeValue(select, best.value);
    return true;
  }

  function highlight(el) {
    el.setAttribute('data-fursa-filled', '1');
    el.style.setProperty('outline', '2px solid #10b981', 'important');
    el.style.setProperty('outline-offset', '1px');
    el.style.setProperty('background-color', '#ecfdf5', 'important');
  }

  function valuesFrom(p) {
    const full = p.name || [p.firstName, p.lastName].filter(Boolean).join(' ');
    const parts = full.trim().split(/\s+/);
    return {
      firstName: p.firstName || parts[0] || '',
      lastName: p.lastName || parts.slice(1).join(' ') || '',
      middleName: '',
      fullName: full,
      email: p.email || '', confirmEmail: p.email || '',
      phone: p.phone || '',
      city: p.city || '', country: p.country || '',
      linkedin: p.links?.linkedin || p.linkedin || '', github: p.links?.github || p.github || '', website: p.links?.portfolio || p.website || '',
      salary: p.expectedSalary ? String(p.expectedSalary) : '',
      notice: p.noticePeriod || '',
      nationality: p.nationality || '', idType: p.idType || '',
      gpa: p.gpa || '', graduationYear: p.graduationYear || '',
      university: p.university || '', degree: p.degree || '',
      relocate: p.relocate === true || p.relocate === 'yes' ? 'yes' : p.relocate === false || p.relocate === 'no' ? 'no' : '',
      gender: p.gender || '',
      coverLetter: p.coverLetter || '',
    };
  }

  function keyFor(el, desc) {
    const ac = (el.getAttribute('autocomplete') || '').toLowerCase().split(/\s+/).pop();
    if (AUTOCOMPLETE[ac]) return AUTOCOMPLETE[ac];
    const type = (el.getAttribute('type') || '').toLowerCase();
    if (type === 'email') return /(confirm|re-?enter|repeat|verify)/i.test(desc) ? 'confirmEmail' : 'email';
    if (type === 'tel') return 'phone';
    for (const [key, re] of PATTERNS) {
      if (!re.test(desc)) continue;
      if (key === 'coverLetter' && !(el instanceof HTMLTextAreaElement)) continue;
      if (key === 'city' && /country|الدولة/i.test(desc) && !/city|المدينة/i.test(desc)) continue;
      if (key === 'website' && /linked.?in|git.?hub/i.test(desc)) continue;
      return key;
    }
    if (el instanceof HTMLTextAreaElement && /cover|letter|message|additional|comments|رسالة/i.test(desc)) return 'coverLetter';
    return null;
  }

  function showToast(text, lang) {
    try {
      document.getElementById('fursa-toast-host')?.remove();
      const host = document.createElement('div');
      host.id = 'fursa-toast-host';
      host.style.cssText = 'position:fixed;z-index:2147483647;bottom:20px;left:50%;transform:translateX(-50%);';
      const sh = host.attachShadow({ mode: 'open' });
      const box = document.createElement('div');
      box.setAttribute('role', 'status');
      box.dir = lang === 'ar' ? 'rtl' : 'ltr';
      box.style.cssText = 'font:14px/1.4 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#064e3b;color:#fff;padding:12px 16px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center;max-width:90vw;';
      const msg = document.createElement('span');
      msg.textContent = text;
      const x = document.createElement('button');
      x.textContent = '×';
      x.setAttribute('aria-label', 'Close');
      x.style.cssText = 'background:transparent;border:0;color:#fff;font-size:18px;cursor:pointer;';
      x.onclick = () => host.remove();
      box.append('✦', msg, x);
      sh.append(box);
      (document.body || document.documentElement).append(host);
      setTimeout(() => host.remove(), 8000);
    } catch (_) { /* ignore */ }
  }

  /** Toast helper used by the extension after summing results across frames. */
  globalThis.__fursaToast = function (text, lang) { if (window === window.top) showToast(text, lang); };

  /**
   * Fill the current document. Returns a summary; never submits.
   * @param {object} profile – the user's Fursa profile
   * @param {{lang?:string, overwrite?:boolean, toast?:string, toastNone?:string, toastBlocked?:string, silent?:boolean}} opts
   */
  globalThis.__fursaAutofill = function (profile, opts = {}) {
    const lang = opts.lang || 'en';
    if (BLOCKED.some((re) => re.test(location.hostname))) {
      if (!opts.silent && window === window.top) showToast(opts.toastBlocked || 'Fursa does not autofill on this job board. Apply on the site yourself.', lang);
      return { blocked: true, filled: 0, fields: [], platform: 'blocked', url: location.href };
    }
    const platform = detectPlatform(document);
    const values = valuesFrom(profile || {});
    const used = new Set();
    const filled = [];
    const controls = allControls(document);

    const fill = (el, key) => {
      if (!el || used.has(el) || !visible(el)) return false;
      const val = values[key];
      if (!val) return false;
      used.add(el);
      const type = (el.getAttribute('type') || '').toLowerCase();
      if (type === 'checkbox') return false;
      if (type === 'radio') {
        const lbl = n(describe(el) + ' ' + el.value);
        const want = { yes: ['yes', 'نعم'], no: ['no', 'لا'], male: ['male', 'ذكر'], female: ['female', 'انثى'] }[n(val)] || [n(val)];
        if (want.some((w) => new RegExp(`(^|[^a-z])${w}($|[^a-z])`).test(lbl))) { el.click(); highlight(el); filled.push({ key, how: 'radio' }); return true; }
        return false;
      }
      if (!opts.overwrite && el.value && el.value.trim() && !(el instanceof HTMLSelectElement)) return false;
      if (el instanceof HTMLSelectElement) {
        if (!opts.overwrite && el.selectedIndex > 0) return false;
        if (!chooseOption(el, val, key)) return false;
      } else {
        let v = val;
        if (type === 'number') v = String(val).replace(/[^\d.]/g, '');
        if (el.maxLength > 0 && v.length > el.maxLength) v = v.slice(0, el.maxLength);
        setNativeValue(el, v);
      }
      highlight(el);
      filled.push({ key, name: el.name || el.id || '', how: 'value' });
      return true;
    };

    // 1) platform-specific selectors
    const sel = PLATFORM_SELECTORS[platform] || {};
    for (const [key, css] of Object.entries(sel)) {
      for (const el of document.querySelectorAll(css)) if (fill(el, key)) break;
    }
    // 2) generic heuristics for everything else
    for (const el of controls) {
      if (used.has(el)) continue;
      const desc = describe(el);
      const key = keyFor(el, desc);
      if (!key) continue;
      if (filled.some((f) => f.key === key) && !['coverLetter', 'confirmEmail'].includes(key) && key !== 'website') {
        // avoid filling the same value twice into unrelated duplicates, except radios groups
        if ((el.getAttribute('type') || '') !== 'radio') continue;
      }
      fill(el, key);
    }

    const count = filled.length;
    if (!opts.silent && window === window.top) {
      const tmpl = count ? (opts.toast || '{n} fields filled – please review and submit.') : (opts.toastNone || 'No fillable fields found on this page.');
      showToast(tmpl.replace('{n}', String(count)), lang);
    }
    return { blocked: false, filled: count, fields: filled.map((f) => f.key), platform, url: location.href };
  };
})();
