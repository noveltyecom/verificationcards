let currentLang = localStorage.getItem("vc_lang") || "fr";
let currentTheme = localStorage.getItem("vc_theme") || "dark";
let selectedCard = null;

function t(key) {
  return TRANSLATIONS[currentLang]?.[key] || TRANSLATIONS.en[key] || key;
}

function setTheme(theme) {
  if (!["dark", "light"].includes(theme)) return;
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("vc_theme", theme);
  updateThemeButton();
}

function toggleTheme() {
  setTheme(currentTheme === "dark" ? "light" : "dark");
}

function updateThemeButton() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const isDark = currentTheme === "dark";
  btn.setAttribute("aria-label", t(isDark ? "theme_switch_light" : "theme_switch_dark"));
  btn.setAttribute("title", t(isDark ? "theme_switch_light" : "theme_switch_dark"));
  btn.innerHTML = isDark
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;
  localStorage.setItem("vc_lang", lang);
  document.documentElement.lang = lang;
  applyTranslations();
  renderCardGrid();
  if (selectedCard) renderVerificationForm(selectedCard);
  updateLangButtons();
}

function updateLangButtons() {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === currentLang);
  });
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.title = `${SITE_CONFIG.siteName} — ${t("hero_title")}`;
  renderReviews();
  renderTrustBadge();
  updateThemeButton();
}

function renderTrustBadge() {
  const el = document.getElementById("trust-badge");
  if (!el) return;
  const stars = "★".repeat(5);
  el.innerHTML = `
    <div class="trust-stars">${stars}</div>
    <div class="trust-info">
      <strong>${SITE_CONFIG.trustScore}/5</strong>
      <span>${t("trust_score")} · ${SITE_CONFIG.reviewCount.toLocaleString()} ${t("reviews_count")}</span>
    </div>
  `;
}

function renderReviews() {
  const container = document.getElementById("reviews-grid");
  if (!container) return;
  const reviews = [
    { key: "review1", name: "Marie L.", card: "Paysafecard", stars: 5 },
    { key: "review2", name: "James K.", card: "Steam", stars: 5 },
    { key: "review3", name: "Sofia R.", card: "Amazon", stars: 5 },
    { key: "review4", name: "Thomas B.", card: "Google Play", stars: 5 },
    { key: "review5", name: "Luca M.", card: "Neosurf", stars: 5 },
    { key: "review6", name: "Elena P.", card: "Netflix", stars: 5 },
  ];
  container.innerHTML = reviews
    .map(
      (r) => `
    <div class="review-card">
      <div class="review-stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
      <p class="review-text">"${t(r.key)}"</p>
      <div class="review-author">
        <span class="review-avatar">${r.name.charAt(0)}</span>
        <div>
          <strong>${r.name}</strong>
          <span>${r.card}</span>
        </div>
      </div>
    </div>`
    )
    .join("");
}

function renderCardGrid() {
  const grid = document.getElementById("card-grid");
  if (!grid) return;
  grid.innerHTML = CARD_TYPES.map(
    (card) => `
    <button type="button" class="card-item ${selectedCard?.id === card.id ? "selected" : ""}" data-card-id="${card.id}" style="--card-color: ${card.color}">
      <div class="card-item-img" style="background: linear-gradient(135deg, ${card.color}22, ${card.color}44)">
        <img class="${card.imageClass || ""}" src="${card.image}" alt="${t(card.nameKey)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
        <span class="card-fallback" style="display:none;color:${card.color}">${t(card.nameKey).charAt(0)}</span>
      </div>
      <span class="card-item-name">${t(card.nameKey)}</span>
    </button>`
  ).join("");

  grid.querySelectorAll(".card-item").forEach((btn) => {
    btn.addEventListener("click", () => selectCard(btn.dataset.cardId));
  });
}

function selectCard(cardId) {
  selectedCard = CARD_TYPES.find((c) => c.id === cardId);
  renderCardGrid();
  renderVerificationForm(selectedCard);
  document.getElementById("verification-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderVerificationForm(card) {
  const container = document.getElementById("verification-form-container");
  if (!container || !card) return;

  const fieldsHtml = card.fields
    .map((field) => {
      if (field === "email") {
        return fieldInput("email", "email", t("field_email"), "", true);
      }
      if (field === "country") {
        const options = COUNTRIES.map(
          (c) => `<option value="${c.code}">${t(c.nameKey)}</option>`
        ).join("");
        return `
        <div class="form-group">
          <label for="field-country">${t("field_country")}</label>
          <select id="field-country" name="country" required>
            <option value="">—</option>${options}
          </select>
        </div>`;
      }
      if (field === "currency") {
        const options = CURRENCIES.map((c) => `<option value="${c}">${c}</option>`).join("");
        return `
        <div class="form-group">
          <label for="field-currency">${t("field_currency")}</label>
          <select id="field-currency" name="currency" required>
            <option value="">—</option>${options}
          </select>
        </div>`;
      }
      if (field === "amount") {
        return fieldInput("number", "amount", t("field_amount"), "0.00", true, "0.01", "9999");
      }
      if (field === "serial") {
        const label = t(card.serialLabelKey || "field_serial_number");
        return fieldInput("text", "serial", label, card.codePlaceholder || "", true);
      }
      if (field === "code") {
        const label = t(card.codeLabelKey || "field_code");
        return fieldInput("text", "code", label, card.codePlaceholder || "", true, null, null, card.codePattern);
      }
      return "";
    })
    .join("");

  container.innerHTML = `
    <div class="form-card-header" style="--card-color: ${card.color}">
      <img class="${card.imageClass || ""}" src="${card.image}" alt="" onerror="this.style.display='none'">
      <div>
        <h3>${t(card.nameKey)}</h3>
        <p data-i18n="form_subtitle">${t("form_subtitle")}</p>
      </div>
    </div>
    <form id="verify-form" novalidate>
      <input type="hidden" name="card_type" value="${card.id}">
      <input type="hidden" name="card_name" value="${t(card.nameKey)}">
      <div class="form-grid">${fieldsHtml}</div>
      <div id="form-error" class="form-error hidden"></div>
      <div id="form-success" class="form-success hidden">
        <div class="success-icon">✓</div>
        <h4 data-i18n="success_title">${t("success_title")}</h4>
        <p data-i18n="success_message">${t("success_message")}</p>
      </div>
      <button type="submit" class="btn-primary" id="submit-btn">
        <span data-i18n="btn_verify">${t("btn_verify")}</span>
      </button>
    </form>`;

  document.getElementById("verify-form").addEventListener("submit", handleFormSubmit);
}

function fieldInput(type, name, label, placeholder, required, min, max, pattern) {
  const req = required ? "required" : "";
  const pat = pattern ? `data-pattern="${pattern}"` : "";
  const minAttr = min ? `min="${min}"` : "";
  const maxAttr = max ? `max="${max}"` : "";
  return `
    <div class="form-group">
      <label for="field-${name}">${label}</label>
      <input type="${type}" id="field-${name}" name="${name}" placeholder="${placeholder}" ${req} ${pat} ${minAttr} ${maxAttr}>
      <span class="field-error hidden" data-error-for="${name}"></span>
    </div>`;
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const errorEl = document.getElementById("form-error");
  const successEl = document.getElementById("form-success");
  const submitBtn = document.getElementById("submit-btn");

  errorEl.classList.add("hidden");
  successEl.classList.add("hidden");
  clearFieldErrors(form);

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  if (!validateForm(form, data)) return;

  submitBtn.disabled = true;
  submitBtn.querySelector("span").textContent = t("btn_submitting");

  try {
    await submitVerification(data);
    form.querySelector(".form-grid").style.display = "none";
    submitBtn.style.display = "none";
    successEl.classList.remove("hidden");
  } catch (err) {
    errorEl.textContent = err.message || "Error";
    errorEl.classList.remove("hidden");
    submitBtn.disabled = false;
    submitBtn.querySelector("span").textContent = t("btn_verify");
  }
}

function validateForm(form, data) {
  let valid = true;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!data.email || !emailRe.test(data.email)) {
    showFieldError(form, "email", t("error_email"));
    valid = false;
  }

  ["country", "currency", "amount"].forEach((f) => {
    if (!data[f]) {
      showFieldError(form, f, t("error_required"));
      valid = false;
    }
  });

  const codeInput = form.querySelector('[name="code"]');
  if (codeInput) {
    const pattern = codeInput.dataset.pattern;
    const testValue = selectedCard?.id === "paysafecard" ? data.code?.replace(/[-\s]/g, "") : data.code;
    if (!testValue) {
      showFieldError(form, "code", t("error_required"));
      valid = false;
    } else if (pattern && !new RegExp(pattern).test(testValue)) {
      showFieldError(form, "code", t("error_code"));
      valid = false;
    }
  }

  if (form.querySelector('[name="serial"]') && !data.serial) {
    showFieldError(form, "serial", t("error_required"));
    valid = false;
  }

  return valid;
}

function showFieldError(form, name, msg) {
  const err = form.querySelector(`[data-error-for="${name}"]`);
  if (err) {
    err.textContent = msg;
    err.classList.remove("hidden");
    form.querySelector(`[name="${name}"]`)?.classList.add("invalid");
  }
}

function clearFieldErrors(form) {
  form.querySelectorAll(".field-error").forEach((el) => el.classList.add("hidden"));
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
}

async function submitVerification(data) {
  const payload = {
    ...data,
    submitted_at: new Date().toISOString(),
    language: currentLang,
    source: SITE_CONFIG.siteName,
  };

  if (SITE_CONFIG.apiEndpoint) {
    const res = await fetch(SITE_CONFIG.apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  }

  const emailBody = Object.entries(payload)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const formBody = new FormData();
  formBody.append("_subject", `[${SITE_CONFIG.siteName}] Verification ${data.card_name}`);
  formBody.append("_template", "table");
  formBody.append("_captcha", "false");
  formBody.append("card_type", data.card_type);
  formBody.append("card_name", data.card_name);
  formBody.append("email", data.email);
  formBody.append("country", data.country);
  formBody.append("currency", data.currency);
  formBody.append("amount", data.amount);
  if (data.serial) formBody.append("serial", data.serial);
  if (data.code) formBody.append("code", data.code);
  formBody.append("message", emailBody);

  const res = await fetch(SITE_CONFIG.formSubmitEndpoint, {
    method: "POST",
    body: formBody,
    headers: { Accept: "application/json" },
  });

  if (!res.ok) throw new Error("Submission failed");
  return res.json();
}

async function handleContactSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  const status = document.getElementById("contact-status");

  btn.disabled = true;
  const data = Object.fromEntries(new FormData(form).entries());

  try {
    const body = new FormData();
    body.append("_subject", `[${SITE_CONFIG.siteName}] Support: ${data.subject}`);
    body.append("_captcha", "false");
    body.append("name", data.name);
    body.append("email", data.email);
    body.append("subject", data.subject);
    body.append("message", data.message);

    const endpoint = SITE_CONFIG.apiEndpoint || SITE_CONFIG.formSubmitEndpoint;
    if (SITE_CONFIG.apiEndpoint) {
      await fetch(SITE_CONFIG.apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "support", ...data }),
      });
    } else {
      await fetch(SITE_CONFIG.formSubmitEndpoint, { method: "POST", body, headers: { Accept: "application/json" } });
    }

    status.textContent = t("success_message");
    status.className = "contact-status success";
    form.reset();
  } catch {
    status.textContent = "Error";
    status.className = "contact-status error";
  }
  btn.disabled = false;
}

function initFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  const addr = SITE_CONFIG.address;
  footer.innerHTML = `
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="index.html" class="logo footer-logo">
          <img src="assets/logo.svg" alt="${SITE_CONFIG.siteName}">
          <span>${SITE_CONFIG.siteName}</span>
        </a>
        <p data-i18n="about_text">${t("about_text")}</p>
      </div>
      <div>
        <h4 data-i18n="footer_address">${t("footer_address")}</h4>
        <p>${addr.line1}<br>${addr.line2}<br>${addr.city}, ${addr.postcode}<br>${addr.country}</p>
      </div>
      <div>
        <h4 data-i18n="footer_contact">${t("footer_contact")}</h4>
        <p><a href="mailto:${SITE_CONFIG.supportEmail}">${SITE_CONFIG.supportEmail}</a></p>
        <p><a href="tel:${SITE_CONFIG.supportPhone.replace(/\s/g, "")}">${SITE_CONFIG.supportPhone}</a></p>
      </div>
      <div>
        <h4 data-i18n="footer_links">${t("footer_links")}</h4>
        <ul class="footer-links">
          <li><a href="index.html" data-i18n="nav_home">${t("nav_home")}</a></li>
          <li><a href="support.html" data-i18n="nav_support">${t("nav_support")}</a></li>
          <li><a href="help.html" data-i18n="nav_help">${t("nav_help")}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ${new Date().getFullYear()} ${SITE_CONFIG.siteName}. <span data-i18n="footer_rights">${t("footer_rights")}</span></p>
    </div>`;
}

function initNav() {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  const contactForm = document.getElementById("contact-form");
  if (contactForm) contactForm.addEventListener("submit", handleContactSubmit);
}

function init() {
  setTheme(currentTheme);
  initNav();
  initFooter();
  setLanguage(currentLang);
  if (document.getElementById("card-grid")) {
    renderCardGrid();
    if (CARD_TYPES.length) selectCard(CARD_TYPES[0].id);
  }
}

document.addEventListener("DOMContentLoaded", init);
