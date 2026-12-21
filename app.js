/* ContentForge AI — application logic (UI, history, dashboard, editor) */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const countWords = (t) => (String(t || "").trim().match(/\S+/g) || []).length;

  /* ---------------- generator metadata ---------------- */
  const ICONS = {
    blog: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
    product: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/></svg>',
    email: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
    ad: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l14-6v14L3 13z"/><path d="M7 13v5a2 2 0 0 0 4 0v-3.5"/><path d="M20 9a4 4 0 0 1 0 6"/></svg>',
  };

  const TONE_OPTIONS = [
    { value: "professional", label: "Professional" },
    { value: "friendly", label: "Friendly" },
    { value: "witty", label: "Witty" },
    { value: "bold", label: "Bold" },
    { value: "empathetic", label: "Empathetic" },
  ];
  const LENGTH_OPTIONS = [
    { value: "short", label: "Short" },
    { value: "medium", label: "Medium" },
    { value: "long", label: "Long" },
  ];

  const GENERATORS = {
    blog: {
      name: "Blog Post", plural: "Blog posts", cta: "Generate blog post",
      blurb: "SEO-friendly article with headings, checklist and a strong close.",
      quick: "Full articles with structure, subheadings and FAQs.",
      color: "#7c6cff",
      fields: [
        { key: "topic", label: "Blog topic", type: "text", required: true, placeholder: "e.g. morning routines for remote workers", def: "morning routines for remote workers" },
        { key: "keyword", label: "Focus keyword", type: "text", optional: true, placeholder: "e.g. productive morning routine", def: "productive morning routine" },
        { key: "audience", label: "Target audience", type: "text", placeholder: "e.g. remote professionals", def: "remote professionals" },
        { key: "angle", label: "Article angle", type: "select", options: [
          { value: "how-to", label: "How-to guide" }, { value: "listicle", label: "Listicle" },
          { value: "beginner", label: "Beginner guide" }, { value: "trends", label: "Trend analysis" }], def: "how-to" },
        { key: "tone", label: "Tone of voice", type: "segmented", options: TONE_OPTIONS, def: "friendly" },
        { key: "length", label: "Length", type: "segmented", options: LENGTH_OPTIONS, def: "medium", hint: "Short ≈ 400 words · Medium ≈ 850 · Long ≈ 1,250" },
        { key: "includeFaq", label: "Include FAQ section", sub: "Adds 3 reader questions at the end", type: "toggle", def: true },
      ],
    },
    instagram: {
      name: "Instagram Caption", plural: "Instagram captions", cta: "Generate caption",
      blurb: "Scroll-stopping hook, story lines, CTA and ready hashtags.",
      quick: "Hooks, CTAs and hashtags tuned for engagement.",
      color: "#ff6eb4",
      fields: [
        { key: "topic", label: "Post topic / product", type: "text", required: true, placeholder: "e.g. handmade soy candles for Diwali gifting", def: "handmade soy candles for Diwali gifting" },
        { key: "audience", label: "Audience", type: "text", placeholder: "e.g. gift shoppers and home-decor lovers", def: "gift shoppers and home-decor lovers" },
        { key: "goal", label: "Post goal", type: "select", options: [
          { value: "engagement", label: "Boost engagement" }, { value: "sales", label: "Drive sales" },
          { value: "announcement", label: "Announcement" }, { value: "education", label: "Educate / save-worthy" }], def: "sales" },
        { key: "category", label: "Niche", type: "select", options: [
          { value: "lifestyle", label: "Lifestyle" }, { value: "business", label: "Business" },
          { value: "food", label: "Food" }, { value: "fitness", label: "Fitness" },
          { value: "fashion", label: "Fashion" }, { value: "tech", label: "Tech" }], def: "lifestyle" },
        { key: "tone", label: "Tone of voice", type: "segmented", options: TONE_OPTIONS, def: "witty" },
        { key: "length", label: "Caption length", type: "segmented", options: LENGTH_OPTIONS, def: "medium" },
        { key: "hashtags", label: "Hashtags", type: "range", min: 0, max: 30, def: 14 },
        { key: "emoji", label: "Use emojis", sub: "Adds expressive emojis to the caption", type: "toggle", def: true },
      ],
    },
    product: {
      name: "Product Description", plural: "Product descriptions", cta: "Generate description",
      blurb: "Benefit-led copy that turns features into reasons to buy.",
      quick: "Headlines and feature-to-benefit bullets that sell.",
      color: "#3ddc97",
      fields: [
        { key: "topic", label: "Product name", type: "text", required: true, placeholder: "e.g. AeroBrew Pour-Over Coffee Set", def: "AeroBrew Pour-Over Coffee Set" },
        { key: "category", label: "Category", type: "text", optional: true, placeholder: "e.g. Kitchen & Dining", def: "Kitchen & Dining" },
        { key: "features", label: "Key features (comma separated)", type: "textarea", placeholder: "e.g. borosilicate glass carafe, precision gooseneck kettle…", def: "borosilicate glass carafe, precision gooseneck kettle, reusable steel filter, walnut collar grip, 600 ml capacity" },
        { key: "audience", label: "Target audience", type: "text", placeholder: "e.g. home coffee lovers", def: "home coffee lovers" },
        { key: "price", label: "Price", type: "text", optional: true, placeholder: "e.g. ₹2,499", def: "₹2,499" },
        { key: "tone", label: "Tone of voice", type: "segmented", options: TONE_OPTIONS, def: "friendly" },
        { key: "length", label: "Length", type: "segmented", options: LENGTH_OPTIONS, def: "medium" },
      ],
    },
    email: {
      name: "Email", plural: "Emails", cta: "Generate email",
      blurb: "Subject-line options, preheader and a ready-to-send body.",
      quick: "Subject lines plus a complete, send-ready email.",
      color: "#ffd166",
      fields: [
        { key: "topic", label: "Email topic / purpose", type: "text", required: true, placeholder: "e.g. Diwali sale announcement for a clothing brand", def: "Diwali sale announcement for a clothing brand" },
        { key: "audience", label: "Audience", type: "text", placeholder: "e.g. loyal customers", def: "loyal customers" },
        { key: "recipient", label: "Recipient name", type: "text", optional: true, placeholder: "e.g. Priya (or leave as “there”)", def: "Priya" },
        { key: "sender", label: "Sender / sign-off name", type: "text", placeholder: "e.g. Team Aaranya Clothing", def: "Team Aaranya Clothing" },
        { key: "cta", label: "Call-to-action button text", type: "text", optional: true, placeholder: "e.g. Shop the Diwali Sale", def: "Shop the Diwali Sale" },
        { key: "tone", label: "Tone of voice", type: "segmented", options: TONE_OPTIONS, def: "friendly" },
        { key: "length", label: "Length", type: "segmented", options: LENGTH_OPTIONS, def: "medium" },
      ],
    },
    ad: {
      name: "Ad Copy", plural: "Ad copy", cta: "Generate ad copy",
      blurb: "Multiple testable variants with hooks, headlines and CTAs.",
      quick: "A/B-ready variants for Meta, Google and LinkedIn.",
      color: "#5ac8ff",
      fields: [
        { key: "topic", label: "Product / offer", type: "text", required: true, placeholder: "e.g. online fitness coaching for busy professionals", def: "online fitness coaching for busy professionals" },
        { key: "audience", label: "Target audience", type: "text", placeholder: "e.g. working professionals aged 28–40", def: "working professionals aged 28–40" },
        { key: "benefit", label: "Key benefit", type: "text", optional: true, placeholder: "e.g. visible results in 8 weeks, no gym required", def: "visible results in 8 weeks, no gym required" },
        { key: "platform", label: "Platform", type: "select", options: [
          { value: "Meta (Facebook / Instagram)", label: "Meta (Facebook / Instagram)" },
          { value: "Google Ads", label: "Google Ads" },
          { value: "LinkedIn Ads", label: "LinkedIn Ads" }], def: "Meta (Facebook / Instagram)" },
        { key: "cta", label: "Call to action", type: "text", optional: true, placeholder: "e.g. Start Free Trial", def: "Start Free Trial" },
        { key: "tone", label: "Tone of voice", type: "segmented", options: TONE_OPTIONS, def: "bold" },
        { key: "length", label: "Detail level", type: "segmented", options: LENGTH_OPTIONS, def: "medium", hint: "Long adds testing notes for your campaign." },
      ],
    },
  };
  const TYPE_KEYS = Object.keys(GENERATORS);

  /* ---------------- state + storage ---------------- */
  const STORAGE_KEY = "contentforge.history.v1";
  let history = [];
  let currentType = "blog";
  let currentId = null;
  let formCache = {}; // type -> inputs, preserved while switching tabs

  function saveHistory() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch (e) { /* storage full/blocked */ }
  }
  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        history = seedHistory();
        saveHistory();
      } else {
        history = JSON.parse(raw) || [];
      }
    } catch (e) {
      history = seedHistory();
    }
  }

  /* Seed realistic prior work so the studio feels alive on first open.
     Content is produced by the same engine, backdated across 13 days. */
  function seedHistory() {
    const seeds = [
      // [daysAgo, hour, type, inputs]
      [0, 9, "instagram", { topic: "handmade soy candles for Diwali gifting", audience: "gift shoppers and home-decor lovers", goal: "sales", category: "lifestyle", tone: "witty", length: "medium", hashtags: 14, emoji: true }],
      [0, 11, "blog", { topic: "morning routines for remote workers", keyword: "productive morning routine", audience: "remote professionals", angle: "how-to", tone: "friendly", length: "medium", includeFaq: true }],
      [1, 16, "ad", { topic: "online fitness coaching for busy professionals", audience: "working professionals aged 28–40", benefit: "visible results in 8 weeks, no gym required", platform: "Meta (Facebook / Instagram)", cta: "Start Free Trial", tone: "bold", length: "medium" }],
      [2, 10, "product", { topic: "AeroBrew Pour-Over Coffee Set", category: "Kitchen & Dining", features: "borosilicate glass carafe, precision gooseneck kettle, reusable steel filter, walnut collar grip, 600 ml capacity", audience: "home coffee lovers", price: "₹2,499", tone: "friendly", length: "medium" }],
      [2, 15, "email", { topic: "Diwali sale announcement for a clothing brand", audience: "loyal customers", recipient: "Priya", sender: "Team Aaranya Clothing", cta: "Shop the Diwali Sale", tone: "friendly", length: "medium" }],
      [3, 12, "blog", { topic: "personal finance basics for first-time earners", keyword: "budgeting for beginners", audience: "young professionals", angle: "beginner", tone: "professional", length: "long", includeFaq: true }],
      [4, 18, "instagram", { topic: "sourdough baking workshop in Bengaluru", audience: "home bakers", goal: "announcement", category: "food", tone: "friendly", length: "short", hashtags: 12, emoji: true }],
      [5, 9, "product", { topic: "TrailMax Insulated Steel Bottle 1L", category: "Outdoor & Travel", features: "24-hour cold retention, leak-proof cap, powder-coat grip, fits car cup holders", audience: "trekkers and gym-goers", price: "₹1,199", tone: "bold", length: "short" }],
      [5, 14, "email", { topic: "welcome email for a new SaaS invoicing tool", audience: "freelancers and small agencies", recipient: "there", sender: "Team BillNest", cta: "Create Your First Invoice", tone: "professional", length: "short" }],
      [6, 11, "blog", { topic: "content marketing for small businesses", keyword: "small business marketing", audience: "small business owners", angle: "listicle", tone: "witty", length: "medium", includeFaq: false }],
      [7, 17, "ad", { topic: "IELTS coaching with band 7+ guarantee", audience: "students planning to study abroad", benefit: "small batches and weekly mock tests", platform: "Google Ads", cta: "Book Free Demo", tone: "professional", length: "medium" }],
      [8, 10, "instagram", { topic: "monsoon skincare routine with natural ingredients", audience: "skincare enthusiasts", goal: "education", category: "lifestyle", tone: "empathetic", length: "long", hashtags: 18, emoji: true }],
      [9, 13, "product", { topic: "ErgoFlow Laptop Stand", category: "Work From Home", features: "six height settings, aluminium body, folds flat for travel, supports up to 10 kg", audience: "remote workers", price: "₹1,799", tone: "professional", length: "medium" }],
      [10, 15, "email", { topic: "re-engagement email for a fitness app", audience: "inactive subscribers", recipient: "Rohan", sender: "Team FitTrack", cta: "Resume My Plan", tone: "empathetic", length: "medium" }],
      [11, 9, "blog", { topic: "the future of AI tools for creators", keyword: "AI content tools", audience: "content creators", angle: "trends", tone: "bold", length: "medium", includeFaq: true }],
      [12, 16, "ad", { topic: "cloud accounting software for Indian startups", audience: "startup founders and CAs", benefit: "GST-ready invoices in under a minute", platform: "LinkedIn Ads", cta: "Request a Demo", tone: "professional", length: "long" }],
      [13, 11, "instagram", { topic: "street-style outfits for college fest season", audience: "college students", goal: "engagement", category: "fashion", tone: "witty", length: "medium", hashtags: 16, emoji: true }],
      [13, 14, "product", { topic: "AromaStone Essential Oil Diffuser", category: "Home & Living", features: "ultrasonic mist, 7 ambient light modes, auto shut-off, whisper-quiet operation", audience: "wellness lovers", price: "₹1,499", tone: "empathetic", length: "medium" }],
    ];
    const now = new Date();
    return seeds.map(([daysAgo, hour, type, inputs], i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, 12 + (i * 7) % 40);
      const out = window.ContentForgeEngine.generate(type, inputs);
      return {
        id: "seed-" + i + "-" + d.getTime().toString(36),
        type, title: out.title, text: out.text, inputs,
        topic: inputs.topic, tone: inputs.tone, length: inputs.length,
        words: countWords(out.text), createdAt: d.getTime(), seeded: true,
      };
    }).sort((a, b) => b.createdAt - a.createdAt);
  }

  /* ---------------- toast + modal ---------------- */
  function toast(message, isError) {
    const el = document.createElement("div");
    el.className = "toast" + (isError ? " is-error" : "");
    el.innerHTML = `<span class="toast-icon">${isError
      ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
      : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M4 12.5l5 5L20 6.5"/></svg>'}</span><span>${esc(message)}</span>`;
    $("#toastWrap").appendChild(el);
    setTimeout(() => { el.classList.add("is-leaving"); setTimeout(() => el.remove(), 320); }, 3400);
  }

  let modalResolve = null;
  function confirmModal(title, text, confirmLabel) {
    $("#modalTitle").textContent = title;
    $("#modalText").textContent = text;
    $("#modalConfirm").textContent = confirmLabel || "Delete";
    $("#modalBackdrop").hidden = false;
    $("#modalConfirm").focus();
    return new Promise((resolve) => { modalResolve = resolve; });
  }
  function closeModal(result) {
    $("#modalBackdrop").hidden = true;
    if (modalResolve) { modalResolve(result); modalResolve = null; }
  }
  $("#modalCancel").addEventListener("click", () => closeModal(false));
  $("#modalConfirm").addEventListener("click", () => closeModal(true));
  $("#modalBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modalBackdrop").hidden) closeModal(false); });

  /* ---------------- view routing ---------------- */
  const VIEW_TITLES = {
    dashboard: ["Dashboard", "Your content studio at a glance"],
    history: ["History", "Every draft you have generated, saved locally"],
    create: ["Create content", "Brief it, generate it, make it yours"],
  };
  function showView(view) {
    $$(".view").forEach((v) => v.classList.toggle("is-active", v.id === "view-" + view));
    $$(".nav-item[data-view]").forEach((n) => n.classList.toggle("is-active", n.dataset.view === view));
    $$(".nav-item[data-generator]").forEach((n) =>
      n.classList.toggle("is-active", view === "create" && n.dataset.generator === currentType));
    const [title, sub] = VIEW_TITLES[view];
    $("#pageTitle").textContent = view === "create" ? GENERATORS[currentType].name + " Generator" : title;
    $("#pageSubtitle").textContent = view === "create" ? GENERATORS[currentType].blurb : sub;
    $("#sidebar").classList.remove("is-open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------------- form rendering ---------------- */
  function defaultInputs(type) {
    const out = {};
    GENERATORS[type].fields.forEach((f) => { out[f.key] = f.def; });
    return out;
  }

  function renderForm(type, values) {
    const meta = GENERATORS[type];
    const vals = Object.assign(defaultInputs(type), values || {});
    $("#formIcon").innerHTML = ICONS[type];
    $("#formTitle").textContent = meta.name + " Generator";
    $("#formBlurb").textContent = meta.blurb;
    $("#generateBtnText").textContent = meta.cta;
    $("#outputTypeBadge").textContent = meta.name;
    $("#outputTypeBadge").dataset.type = type;

    $$("#generatorTabs .gen-tab").forEach((t) => t.classList.toggle("is-active", t.dataset.type === type));

    const wrap = $("#formFields");
    wrap.innerHTML = meta.fields.map((f) => {
      const v = vals[f.key];
      const label = `<label for="field-${f.key}">${esc(f.label)}${f.optional ? ' <span class="optional">(optional)</span>' : ""}</label>`;
      const hint = f.hint ? `<p class="hint">${esc(f.hint)}</p>` : "";
      if (f.type === "text") {
        return `<div class="field">${label}<input type="text" id="field-${f.key}" data-key="${f.key}" value="${esc(v)}" placeholder="${esc(f.placeholder || "")}" autocomplete="off">${hint}</div>`;
      }
      if (f.type === "textarea") {
        return `<div class="field">${label}<textarea id="field-${f.key}" data-key="${f.key}" placeholder="${esc(f.placeholder || "")}">${esc(v)}</textarea>${hint}</div>`;
      }
      if (f.type === "select") {
        const opts = f.options.map((o) =>
          `<option value="${esc(o.value)}" ${o.value === v ? "selected" : ""}>${esc(o.label)}</option>`).join("");
        return `<div class="field">${label}<select id="field-${f.key}" data-key="${f.key}">${opts}</select>${hint}</div>`;
      }
      if (f.type === "segmented") {
        const btns = f.options.map((o) =>
          `<button type="button" data-value="${esc(o.value)}" class="${o.value === v ? "is-active" : ""}" aria-pressed="${o.value === v}">${esc(o.label)}</button>`).join("");
        return `<div class="field"><label>${esc(f.label)}</label><div class="segmented" data-key="${f.key}" data-value="${esc(v)}">${btns}</div>${hint}</div>`;
      }
      if (f.type === "range") {
        return `<div class="field"><label for="field-${f.key}">${esc(f.label)} · <span class="range-value" id="rangeVal-${f.key}">${esc(v)}</span></label>
          <input type="range" id="field-${f.key}" data-key="${f.key}" min="${f.min}" max="${f.max}" step="1" value="${esc(v)}">${hint}</div>`;
      }
      if (f.type === "toggle") {
        return `<div class="field"><div class="toggle-row">
          <div><strong>${esc(f.label)}</strong><span>${esc(f.sub || "")}</span></div>
          <span class="switch"><input type="checkbox" id="field-${f.key}" data-key="${f.key}" ${v ? "checked" : ""} aria-label="${esc(f.label)}"><span class="track"></span></span>
        </div></div>`;
      }
      return "";
    }).join("");

    $$(".segmented", wrap).forEach((seg) => {
      seg.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        seg.dataset.value = btn.dataset.value;
        $$("button", seg).forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", b === btn);
        });
      });
    });
    $$('input[type="range"]', wrap).forEach((r) => {
      r.addEventListener("input", () => {
        const label = $("#rangeVal-" + r.dataset.key);
        if (label) label.textContent = r.value;
      });
    });
    $$("input, textarea, select", wrap).forEach((el) => {
      el.addEventListener("input", () => el.classList.remove("field-error"));
    });
  }

  function collectInputs() {
    const inputs = {};
    GENERATORS[currentType].fields.forEach((f) => {
      if (f.type === "segmented") {
        const seg = $(`.segmented[data-key="${f.key}"]`);
        inputs[f.key] = seg ? seg.dataset.value : f.def;
      } else if (f.type === "toggle") {
        const el = $("#field-" + f.key);
        inputs[f.key] = el ? el.checked : f.def;
      } else if (f.type === "range") {
        const el = $("#field-" + f.key);
        inputs[f.key] = el ? Number(el.value) : f.def;
      } else {
        const el = $("#field-" + f.key);
        inputs[f.key] = el ? el.value.trim() : f.def;
      }
    });
    return inputs;
  }

  function openGenerator(type, inputs, opts) {
    formCache[currentType] = collectInputsSafe();
    currentType = type;
    renderForm(type, inputs || formCache[type]);
    if (!opts || !opts.keepEditor) {
      /* keep editor content when merely switching tabs mid-draft */
    }
    showView("create");
  }
  function collectInputsSafe() {
    try { return $("#formFields").children.length ? collectInputs() : formCache[currentType]; }
    catch (e) { return formCache[currentType]; }
  }

  /* ---------------- editor ---------------- */
  function countSyllables(word) {
    const w = word.toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return 0;
    if (w.length <= 3) return 1;
    const groups = w.replace(/(?:[^laeiouy]e|ed|es)$/, "").match(/[aeiouy]{1,2}/g);
    return Math.max(1, groups ? groups.length : 1);
  }
  function readability(text) {
    const cleanText = text.replace(/[#*•\[\]—-]/g, " ");
    const sentences = Math.max(1, (cleanText.match(/[.!?…]+/g) || []).length);
    const words = cleanText.trim().split(/\s+/).filter(Boolean);
    if (words.length < 10) return null;
    const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
    const score = 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllables / words.length);
    return Math.max(0, Math.min(100, Math.round(score)));
  }
  function readabilityLabel(score) {
    if (score === null) return "Readability";
    if (score >= 80) return "Very easy to read";
    if (score >= 65) return "Easy to read";
    if (score >= 50) return "Fairly easy";
    if (score >= 35) return "Moderately complex";
    return "Complex — simplify";
  }

  function updateEditorStats() {
    const text = $("#outputText").value;
    const words = countWords(text);
    $("#statWords").textContent = words.toLocaleString("en-IN");
    $("#statChars").textContent = text.length.toLocaleString("en-IN");
    const seconds = Math.round((words / 200) * 60);
    $("#statReading").textContent = words === 0 ? "0 sec"
      : seconds < 60 ? seconds + " sec"
      : Math.floor(seconds / 60) + " min " + (seconds % 60 ? (seconds % 60) + " sec" : "");
    const score = readability(text);
    $("#statReadability").textContent = score === null ? "—" : score;
    $("#readabilityLabel").textContent = readabilityLabel(score);
    $("#readabilityFill").style.width = (score === null ? 0 : score) + "%";
  }

  let saveTimer = null;
  function markEdited() {
    updateEditorStats();
    const indicator = $("#savedIndicator");
    if (!currentId) {
      indicator.textContent = $("#outputText").value.trim() ? "Unsaved draft" : "Not generated yet";
      indicator.classList.remove("is-saved");
      return;
    }
    indicator.textContent = "Editing…";
    indicator.classList.remove("is-saved");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const item = history.find((h) => h.id === currentId);
      if (item) {
        item.text = $("#outputText").value;
        item.title = $("#outputTitle").value.trim() || item.title;
        item.words = countWords(item.text);
        saveHistory();
        renderDashboard();
        renderHistory();
      }
      indicator.textContent = "Saved to history ✓";
      indicator.classList.add("is-saved");
    }, 600);
  }
  $("#outputText").addEventListener("input", markEdited);
  $("#outputTitle").addEventListener("input", markEdited);

  function setEditor(item) {
    currentId = item ? item.id : null;
    $("#outputTitle").value = item ? item.title : "";
    $("#outputText").value = item ? item.text : "";
    const indicator = $("#savedIndicator");
    indicator.textContent = item ? "Saved to history ✓" : "Not generated yet";
    indicator.classList.toggle("is-saved", !!item);
    updateEditorStats();
  }

  /* ---------------- generation ---------------- */
  let generating = false;
  function runGeneration() {
    if (generating) return;
    const inputs = collectInputs();
    const required = GENERATORS[currentType].fields.find((f) => f.required);
    if (required && !String(inputs[required.key] || "").trim()) {
      const el = $("#field-" + required.key);
      if (el) { el.classList.add("field-error"); el.focus(); }
      toast(`Please add a ${required.label.toLowerCase()} first.`, true);
      return;
    }
    formCache[currentType] = inputs;
    generating = true;
    const btn = $("#generateBtn");
    btn.disabled = true;
    $("#generateBtnText").textContent = "Forging…";
    const phrases = ["Forging your draft…", "Shaping the hook…", "Tuning the tone…", "Polishing the close…"];
    let pi = 0;
    $("#generatingText").textContent = phrases[0];
    $("#generatingOverlay").hidden = false;
    const phraseTimer = setInterval(() => {
      pi = (pi + 1) % phrases.length;
      $("#generatingText").textContent = phrases[pi];
    }, 260);

    setTimeout(() => {
      clearInterval(phraseTimer);
      const out = window.ContentForgeEngine.generate(currentType, inputs);
      const item = {
        id: uid(), type: currentType, title: out.title, text: out.text, inputs,
        topic: inputs.topic, tone: inputs.tone, length: inputs.length,
        words: countWords(out.text), createdAt: Date.now(),
      };
      history.unshift(item);
      saveHistory();
      setEditor(item);
      $("#generatingOverlay").hidden = true;
      btn.disabled = false;
      $("#generateBtnText").textContent = GENERATORS[currentType].cta;
      generating = false;
      renderDashboard();
      renderHistory();
      toast(`${GENERATORS[currentType].name} generated — ${item.words} words, saved to history.`);
    }, 780);
  }
  $("#generatorForm").addEventListener("submit", (e) => { e.preventDefault(); runGeneration(); });
  $("#regenerateBtn").addEventListener("click", () => {
    if (!$("#outputText").value.trim() && !currentId) {
      toast("Generate a first draft, then regenerate for a fresh version.", true);
      return;
    }
    runGeneration();
  });

  /* copy + download */
  async function copyOutput() {
    const text = $("#outputText").value;
    if (!text.trim()) { toast("Nothing to copy yet — generate a draft first.", true); return; }
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard.");
    } catch (e) {
      const ta = $("#outputText");
      ta.focus(); ta.select();
      const ok = document.execCommand && document.execCommand("copy");
      toast(ok ? "Copied to clipboard." : "Select the text and press Ctrl+C to copy.", !ok);
    }
  }
  $("#copyBtn").addEventListener("click", copyOutput);

  function downloadOutput(ext) {
    const text = $("#outputText").value;
    if (!text.trim()) { toast("Nothing to download yet — generate a draft first.", true); return; }
    const title = $("#outputTitle").value.trim() || "contentforge-draft";
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "contentforge-draft";
    const body = ext === "md" && !text.trimStart().startsWith("#")
      ? `# ${title}\n\n${text}\n` : text + "\n";
    const blob = new Blob([body], { type: ext === "md" ? "text/markdown" : "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
    toast(`Downloaded ${slug}.${ext}`);
  }
  $("#downloadTxtBtn").addEventListener("click", () => downloadOutput("txt"));
  $("#downloadMdBtn").addEventListener("click", () => downloadOutput("md"));

  /* ---------------- dashboard ---------------- */
  function stats() {
    const total = history.length;
    const words = history.reduce((s, h) => s + (h.words || countWords(h.text)), 0);
    const byType = {};
    TYPE_KEYS.forEach((t) => { byType[t] = 0; });
    history.forEach((h) => { if (byType[h.type] !== undefined) byType[h.type]++; });
    const mostUsed = TYPE_KEYS.slice().sort((a, b) => byType[b] - byType[a])[0];
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const thisWeek = history.filter((h) => h.createdAt >= weekAgo).length;
    return { total, words, byType, mostUsed, thisWeek };
  }

  const STAT_ICONS = {
    total: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
    words: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h9"/></svg>',
    week: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    top: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a1 1 0 0 0 1 4h2M17 6h3a1 1 0 0 1-1 4h-2"/></svg>',
  };

  function renderDashboard() {
    const s = stats();
    $("#historyBadge").textContent = s.total;
    $("#statGrid").innerHTML = `
      <div class="stat-card"><div class="stat-icon">${STAT_ICONS.total}</div>
        <strong>${s.total}</strong><span>Total generations</span>
        <em>${s.thisWeek} in the last 7 days</em></div>
      <div class="stat-card"><div class="stat-icon">${STAT_ICONS.words}</div>
        <strong>${s.words.toLocaleString("en-IN")}</strong><span>Words generated</span>
        <em>≈ ${Math.max(1, Math.round(s.words / 450))} pages of copy</em></div>
      <div class="stat-card"><div class="stat-icon">${STAT_ICONS.week}</div>
        <strong>${s.thisWeek}</strong><span>Generations this week</span>
        <em>${s.thisWeek >= 5 ? "Strong creative streak" : "Keep the streak going"}</em></div>
      <div class="stat-card"><div class="stat-icon">${STAT_ICONS.top}</div>
        <strong style="font-size:21px;padding-top:4px">${s.total ? esc(GENERATORS[s.mostUsed].name) : "—"}</strong>
        <span>Most-used generator</span>
        <em>${s.total ? s.byType[s.mostUsed] + " drafts created" : "Generate your first draft"}</em></div>`;

    renderChart();
    renderMix(s);
    renderQuick(s);
    renderRecent();
  }

  function renderChart() {
    const days = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const next = new Date(d.getTime() + 24 * 60 * 60 * 1000);
      const count = history.filter((h) => h.createdAt >= d.getTime() && h.createdAt < next.getTime()).length;
      days.push({ date: d, count });
    }
    const total14 = days.reduce((sum, d) => sum + d.count, 0);
    $("#chartTotalPill").textContent = total14 + " generations";
    const max = Math.max(2, ...days.map((d) => d.count));
    const W = 720, H = 240, padL = 30, padB = 34, padT = 26;
    const innerW = W - padL - 12, innerH = H - padB - padT;
    const step = innerW / days.length;
    const barW = Math.min(34, step * 0.58);
    let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart of generations per day for the last 14 days">
      <defs><linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9d8fff"/><stop offset="100%" stop-color="#5f4bf0"/>
      </linearGradient></defs>`;
    for (let g = 0; g <= max; g++) {
      const y = padT + innerH - (g / max) * innerH;
      svg += `<line class="chart-grid-line" x1="${padL}" y1="${y}" x2="${W - 12}" y2="${y}"/>
              <text class="chart-label" x="${padL - 8}" y="${y + 4}" text-anchor="end">${g}</text>`;
    }
    days.forEach((d, i) => {
      const h = Math.max(3, (d.count / max) * innerH);
      const x = padL + i * step + (step - barW) / 2;
      const y = padT + innerH - h;
      const label = d.date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      const dow = d.date.toLocaleDateString("en-IN", { weekday: "narrow" });
      svg += `<rect class="chart-bar" x="${x}" y="${y}" width="${barW}" height="${h}" rx="5" opacity="${d.count ? 1 : 0.22}">
                <title>${label}: ${d.count} generation${d.count === 1 ? "" : "s"}</title></rect>`;
      if (d.count) svg += `<text class="chart-value" x="${x + barW / 2}" y="${y - 7}" text-anchor="middle">${d.count}</text>`;
      svg += `<text class="chart-label" x="${x + barW / 2}" y="${H - 18}" text-anchor="middle">${dow}</text>
              <text class="chart-label" x="${x + barW / 2}" y="${H - 5}" text-anchor="middle">${d.date.getDate()}</text>`;
    });
    svg += "</svg>";
    $("#activityChart").innerHTML = svg;
  }

  function renderMix(s) {
    const R = 62, C = 2 * Math.PI * R;
    let offset = 0;
    let circles = `<circle cx="80" cy="80" r="${R}" fill="none" stroke="#1f2538" stroke-width="20"/>`;
    TYPE_KEYS.forEach((t) => {
      const frac = s.total ? s.byType[t] / s.total : 0;
      if (!frac) return;
      const len = frac * C;
      circles += `<circle cx="80" cy="80" r="${R}" fill="none" stroke="${GENERATORS[t].color}" stroke-width="20"
        stroke-dasharray="${Math.max(0, len - 3)} ${C - len + 3}" stroke-dashoffset="${-offset}"
        transform="rotate(-90 80 80)" stroke-linecap="round">
        <title>${esc(GENERATORS[t].name)}: ${s.byType[t]}</title></circle>`;
      offset += len;
    });
    $("#mixDonut").innerHTML = `<svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Donut chart of generator mix">
      ${circles}
      <text class="donut-center" x="80" y="80" text-anchor="middle">${s.total}</text>
      <text class="donut-sub" x="80" y="98" text-anchor="middle">total drafts</text></svg>`;
    $("#mixLegend").innerHTML = TYPE_KEYS.map((t) => {
      const pct = s.total ? Math.round((s.byType[t] / s.total) * 100) : 0;
      return `<li><span class="dot" style="background:${GENERATORS[t].color}"></span>${esc(GENERATORS[t].plural)}<b>${s.byType[t]} · ${pct}%</b></li>`;
    }).join("");
  }

  function renderQuick(s) {
    $("#quickGrid").innerHTML = TYPE_KEYS.map((t) => `
      <button class="quick-card" data-open-generator="${t}">
        <span class="q-icon">${ICONS[t]}</span>
        <strong>${esc(GENERATORS[t].name)}</strong>
        <span>${esc(GENERATORS[t].quick)}</span>
        <span class="q-meta">${s.byType[t]} created →</span>
      </button>`).join("");
  }

  function formatDate(ts) {
    const d = new Date(ts);
    const now = new Date();
    const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diffDays = Math.round((startOf(now) - startOf(d)) / 86400000);
    const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    if (diffDays === 0) return "Today, " + time;
    if (diffDays === 1) return "Yesterday, " + time;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined }) + ", " + time;
  }
  const excerpt = (text) => text.replace(/[#*•]/g, "").replace(/\s+/g, " ").trim().slice(0, 180);

  function renderRecent() {
    const wrap = $("#recentList");
    if (!history.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:14px;padding:6px 2px">No generations yet. Pick a generator above and create your first draft.</p>`;
      return;
    }
    wrap.innerHTML = history.slice(0, 5).map((h) => `
      <button class="recent-row" data-open-item="${h.id}">
        <span class="type-badge" data-type="${h.type}">${esc(GENERATORS[h.type].name)}</span>
        <span class="recent-main"><strong>${esc(h.title)}</strong><span>${esc(excerpt(h.text))}</span></span>
        <span class="recent-meta">${h.words} words<br>${esc(formatDate(h.createdAt))}</span>
      </button>`).join("");
  }

  /* ---------------- history view ---------------- */
  function filteredHistory() {
    const q = $("#historySearch").value.trim().toLowerCase();
    const type = $("#historyFilter").value;
    const sort = $("#historySort").value;
    let items = history.filter((h) => {
      if (type !== "all" && h.type !== type) return false;
      if (!q) return true;
      return (h.title + " " + h.topic + " " + h.text).toLowerCase().includes(q);
    });
    if (sort === "oldest") items = items.slice().sort((a, b) => a.createdAt - b.createdAt);
    else if (sort === "longest") items = items.slice().sort((a, b) => b.words - a.words);
    else items = items.slice().sort((a, b) => b.createdAt - a.createdAt);
    return items;
  }

  function renderHistory() {
    const items = filteredHistory();
    const q = $("#historySearch").value.trim();
    const type = $("#historyFilter").value;
    $("#historySummary").textContent = history.length === 0
      ? "Your history is empty."
      : `Showing ${items.length} of ${history.length} generation${history.length === 1 ? "" : "s"}${type !== "all" ? " · " + GENERATORS[type].plural : ""}${q ? ` · matching “${q}”` : ""}`;
    $("#clearHistoryBtn").disabled = history.length === 0;
    $("#clearHistoryBtn").style.opacity = history.length === 0 ? ".45" : "1";

    const empty = $("#historyEmpty");
    if (!items.length) {
      $("#historyList").innerHTML = "";
      empty.hidden = false;
      if (history.length && (q || type !== "all")) {
        $("#historyEmptyTitle").textContent = "No matches found";
        $("#historyEmptyText").textContent = "Try a different search term, or clear the filter to see everything.";
        $("#historyEmptyBtn").textContent = "Clear search & filters";
      } else {
        $("#historyEmptyTitle").textContent = "Nothing here yet";
        $("#historyEmptyText").textContent = "Generate your first piece of content and it will be saved here automatically.";
        $("#historyEmptyBtn").textContent = "Create content";
      }
      return;
    }
    empty.hidden = true;
    $("#historyList").innerHTML = items.map((h) => `
      <article class="history-item">
        <div class="history-main">
          <div class="history-top">
            <span class="type-badge" data-type="${h.type}">${esc(GENERATORS[h.type].name)}</span>
            <strong>${esc(h.title)}</strong>
          </div>
          <p class="history-excerpt">${esc(excerpt(h.text))}</p>
          <div class="history-meta">
            <span>${esc(formatDate(h.createdAt))}</span>
            <span>${h.words} words</span>
            <span>Tone: ${esc((h.tone || "").replace(/^./, (c) => c.toUpperCase()))}</span>
            <span>Length: ${esc((h.length || "").replace(/^./, (c) => c.toUpperCase()))}</span>
          </div>
        </div>
        <div class="history-actions">
          <button class="btn btn-primary btn-sm" data-open-item="${h.id}">Open in editor</button>
          <button class="btn btn-ghost btn-sm" data-reuse-item="${h.id}">Reuse brief</button>
          <button class="btn btn-danger-soft btn-sm" data-delete-item="${h.id}">Delete</button>
        </div>
      </article>`).join("");
  }

  $("#historySearch").addEventListener("input", renderHistory);
  $("#historyFilter").addEventListener("change", renderHistory);
  $("#historySort").addEventListener("change", renderHistory);
  $("#historyEmptyBtn").addEventListener("click", () => {
    if (history.length && ($("#historySearch").value || $("#historyFilter").value !== "all")) {
      $("#historySearch").value = "";
      $("#historyFilter").value = "all";
      renderHistory();
    } else {
      openGenerator(currentType);
    }
  });
  $("#clearHistoryBtn").addEventListener("click", async () => {
    if (!history.length) return;
    const ok = await confirmModal("Clear all history?",
      `This permanently deletes all ${history.length} saved generation${history.length === 1 ? "" : "s"} from this browser. This cannot be undone.`,
      "Clear all");
    if (!ok) return;
    history = [];
    saveHistory();
    setEditor(null);
    renderDashboard();
    renderHistory();
    toast("History cleared.");
  });

  /* open / reuse / delete (event delegation for dashboard + history) */
  document.addEventListener("click", async (e) => {
    const openGen = e.target.closest("[data-open-generator]");
    if (openGen) { openGenerator(openGen.dataset.openGenerator); return; }

    const openItem = e.target.closest("[data-open-item]");
    if (openItem) {
      const item = history.find((h) => h.id === openItem.dataset.openItem);
      if (!item) return;
      openGenerator(item.type, item.inputs);
      setEditor(item);
      toast("Draft opened in the editor.");
      return;
    }
    const reuse = e.target.closest("[data-reuse-item]");
    if (reuse) {
      const item = history.find((h) => h.id === reuse.dataset.reuseItem);
      if (!item) return;
      openGenerator(item.type, item.inputs);
      setEditor(null);
      toast("Brief loaded — tweak anything, then generate a fresh version.");
      return;
    }
    const del = e.target.closest("[data-delete-item]");
    if (del) {
      const item = history.find((h) => h.id === del.dataset.deleteItem);
      if (!item) return;
      const ok = await confirmModal("Delete this draft?",
        `“${item.title}” will be permanently removed from your history.`, "Delete draft");
      if (!ok) return;
      history = history.filter((h) => h.id !== item.id);
      saveHistory();
      if (currentId === item.id) setEditor(null);
      renderDashboard();
      renderHistory();
      toast("Draft deleted.");
    }
  });

  /* ---------------- navigation wiring ---------------- */
  function buildNav() {
    $("#generatorNav").innerHTML = TYPE_KEYS.map((t) => `
      <button class="nav-item" data-generator="${t}">${ICONS[t]}${esc(GENERATORS[t].name)}</button>`).join("");
    $("#generatorTabs").innerHTML = TYPE_KEYS.map((t) => `
      <button type="button" class="gen-tab" data-type="${t}" role="tab">${ICONS[t]}${esc(GENERATORS[t].name)}</button>`).join("");
    $$("#generatorNav .nav-item").forEach((n) =>
      n.addEventListener("click", () => openGenerator(n.dataset.generator)));
    $$("#generatorTabs .gen-tab").forEach((t) =>
      t.addEventListener("click", () => openGenerator(t.dataset.type)));
    $$(".nav-item[data-view]").forEach((n) =>
      n.addEventListener("click", () => showView(n.dataset.view)));
  }

  $("#newGenerationBtn").addEventListener("click", () => { setEditor(null); openGenerator(currentType); });
  $("#topCreateBtn").addEventListener("click", () => openGenerator(currentType));
  $("#topHistoryBtn").addEventListener("click", () => showView("history"));
  $("#viewAllHistoryBtn").addEventListener("click", () => showView("history"));
  $("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("is-open"));

  /* ---------------- init ---------------- */
  loadHistory();
  buildNav();
  renderForm(currentType);
  renderDashboard();
  renderHistory();
  updateEditorStats();
  showView("dashboard");
})();
