/* ==========================================================================
   ELVION LIGHTING — Interactive Application Controller
   Theme persistence, filtering, beam preview modal, compare matrix,
   enquiry shortlist drawer, sticky tray, and validated enquiry form.
   ========================================================================== */

(function () {
  const { categories, products, zones, faqs } = window.ELVION_DATA;
  const { renderFixtureSVG, renderBeamPreviewSVG, renderHeroStageSVG } = window.ELVION_SVG;

  const THEME_KEY = "elvion-lighting-theme";
  const SHORTLIST_KEY = "elvion-lighting-shortlist";
  const MAX_COMPARE = 4;

  const state = {
    theme: "dark",
    activeCategory: "all",
    searchQuery: "",
    finishFilter: "all",
    heroBeam: "24°",
    shortlist: loadShortlist(),
    compareIds: [],
    specModal: {
      open: false,
      productId: null,
      room: "dark",
      wattage: "",
      variant: "",
      finish: "",
      beam: "",
      qty: 1
    },
    lastFocusEl: null,
    lastSubmittedText: ""
  };

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      // Ignore storage quota/sandbox errors
    }
  }

  function loadShortlist() {
    const raw = safeStorageGet(SHORTLIST_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveShortlist() {
    safeStorageSet(SHORTLIST_KEY, JSON.stringify(state.shortlist));
  }

  /* ------------------------------------------------------------------------
     Theme Management (localStorage + prefers-color-scheme fallback)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const stored = safeStorageGet(THEME_KEY);
    if (stored === "light" || stored === "dark") {
      applyTheme(stored, false);
      return;
    }
    const prefersLight =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    applyTheme(prefersLight ? "light" : "dark", false);
  }

  function applyTheme(theme, persist = true) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) safeStorageSet(THEME_KEY, theme);

    const btn = document.getElementById("themeToggle");
    if (btn) {
      const isLight = theme === "light";
      btn.setAttribute("aria-pressed", String(isLight));
      btn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
      const label = btn.querySelector(".theme-label");
      const sun = btn.querySelector(".icon-sun");
      const moon = btn.querySelector(".icon-moon");
      if (label) label.textContent = isLight ? "Dark" : "Light";
      if (sun) sun.style.display = isLight ? "none" : "block";
      if (moon) moon.style.display = isLight ? "block" : "none";
    }
  }

  function toggleTheme() {
    applyTheme(state.theme === "dark" ? "light" : "dark", true);
  }

  /* ------------------------------------------------------------------------
     Toast Notification
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     Hero Spotlight & Interactive Beam Stage
     ------------------------------------------------------------------------ */
  function initHero() {
    const hero = document.getElementById("hero");
    if (hero) {
      hero.addEventListener("pointermove", (e) => {
        const rect = hero.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        hero.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
        hero.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
      });
    }

    const stage = document.getElementById("heroStageSvg");
    const caption = document.getElementById("heroStageCaption");
    const updateHeroStage = () => {
      if (stage) stage.innerHTML = renderHeroStageSVG(state.heroBeam);
      if (caption) {
        const desc =
          state.heroBeam === "15°"
            ? "Narrow Accent"
            : state.heroBeam === "24°"
            ? "Focused Wash"
            : "Wide Architectural";
        caption.textContent = `${state.heroBeam} · ${desc}`;
      }
    };

    updateHeroStage();

    document.querySelectorAll("[data-hero-beam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.heroBeam = btn.getAttribute("data-hero-beam");
        document.querySelectorAll("[data-hero-beam]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        updateHeroStage();
      });
    });

    // Quick jump links for all 6 product lines
    const qjContainer = document.getElementById("quickJumpBar");
    if (qjContainer) {
      const coreCats = categories.filter((c) => c.id !== "all");
      qjContainer.innerHTML = coreCats
        .map(
          (cat) => `
          <a href="#catalog" class="quick-jump-link" data-jump-category="${cat.id}">
            <span class="quick-jump-num">${cat.num}</span>
            <span class="quick-jump-label">${cat.label}</span>
          </a>
        `
        )
        .join("");

      qjContainer.querySelectorAll("[data-jump-category]").forEach((link) => {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          const catId = link.getAttribute("data-jump-category");
          setCategory(catId);
          document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Filtering & Catalog Rendering
     ------------------------------------------------------------------------ */
  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (state.activeCategory !== "all" && p.category !== state.activeCategory) {
        return false;
      }
      if (state.finishFilter !== "all") {
        const needle = state.finishFilter.toLowerCase();
        const matchesFinish = p.finishes.some((f) => {
          const fl = f.toLowerCase();
          if (needle === "metallic") return fl.includes("metal") || fl.includes("silver");
          return fl.includes(needle);
        });
        if (!matchesFinish) return false;
      }
      if (q) {
        const hay = [
          p.name,
          p.code,
          p.categoryLabel,
          p.summary,
          p.material,
          p.protection,
          ...p.wattages,
          ...p.variants,
          ...p.finishes,
          ...p.beams,
          ...p.applications
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderCategoryTabs() {
    const wrap = document.getElementById("categoryTabs");
    if (!wrap) return;
    wrap.innerHTML = categories
      .map((cat) => {
        const count =
          cat.id === "all"
            ? products.length
            : products.filter((p) => p.category === cat.id).length;
        const active = state.activeCategory === cat.id;
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${active}"
            class="filter-tab ${active ? "is-active" : ""}"
            data-cat="${cat.id}"
          >
            <span>${cat.short}</span>
            <span class="tab-count">${count}</span>
          </button>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCategory(btn.getAttribute("data-cat"));
      });
    });
  }

  function setCategory(catId) {
    state.activeCategory = catId || "all";
    renderCategoryTabs();
    renderCatalog();
  }

  function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    const countEl = document.getElementById("resultCount");
    if (!grid) return;

    const list = getFilteredProducts();
    if (countEl) {
      countEl.textContent = `${list.length} ${list.length === 1 ? "fixture" : "fixtures"}`;
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No matching fixtures found</h3>
          <p>Try clearing your search query or switching to another product line or finish.</p>
          <button type="button" class="btn btn-primary" id="resetFiltersBtn">Reset Filters</button>
        </div>
      `;
      document.getElementById("resetFiltersBtn")?.addEventListener("click", () => {
        state.activeCategory = "all";
        state.searchQuery = "";
        state.finishFilter = "all";
        const si = document.getElementById("catalogSearch");
        const sc = document.getElementById("searchClear");
        const ff = document.getElementById("finishFilter");
        if (si) si.value = "";
        if (sc) sc.classList.remove("is-visible");
        if (ff) ff.value = "all";
        renderCategoryTabs();
        renderCatalog();
      });
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const isCompared = state.compareIds.includes(p.id);
        const thirdKey = p.category === "outdoor-wall" ? "Protection" : "Finishes";
        const thirdVal =
          p.category === "outdoor-wall" ? "IP TBD per product" : p.finishes.join(", ");

        return `
          <article class="product-card" data-product-id="${p.id}">
            <div class="card-visual" role="button" tabindex="0" data-open-spec="${p.id}" aria-label="View specifications and beam preview for ${p.name}">
              <span class="card-index">${p.index}</span>
              <span class="card-category-tag">${p.categoryLabel.replace(" Lights", "").replace("LED ", "")}</span>
              ${renderFixtureSVG(p.illustration, { finish: p.defaultFinish, variant: p.defaultVariant })}
            </div>
            <div class="card-body">
              <div class="card-title-row">
                <h3 class="card-title">${p.name}</h3>
                <span class="card-code">${p.code}</span>
              </div>
              <p class="card-summary">${p.summary}</p>
              <div class="card-spec-rows">
                <div class="card-spec-row">
                  <span class="card-spec-key">Wattage</span>
                  <span class="card-spec-val">${p.wattages.join(" · ")}</span>
                </div>
                <div class="card-spec-row">
                  <span class="card-spec-key">${p.variantsLabel}</span>
                  <span class="card-spec-val">${p.variants.join(", ")}</span>
                </div>
                <div class="card-spec-row">
                  <span class="card-spec-key">${thirdKey}</span>
                  <span class="card-spec-val">${thirdVal}</span>
                </div>
              </div>
              <div class="card-actions">
                <button type="button" class="btn btn-subtle btn-sm" data-open-spec="${p.id}">
                  Specs &amp; Beam
                </button>
                <button type="button" class="btn btn-subtle btn-sm compare-toggle ${isCompared ? "is-active" : ""}" data-toggle-compare="${p.id}" aria-pressed="${isCompared}">
                  ${isCompared ? "Comparing ✓" : "Compare"}
                </button>
                <button type="button" class="btn btn-primary btn-sm card-action-full" data-quick-add="${p.id}">
                  Add to Enquiry
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    // Bind card interactions
    grid.querySelectorAll("[data-open-spec]").forEach((el) => {
      el.addEventListener("click", (e) => {
        openSpecModal(el.getAttribute("data-open-spec"), e.currentTarget);
      });
      if (el.getAttribute("role") === "button") {
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openSpecModal(el.getAttribute("data-open-spec"), el);
          }
        });
      }
    });

    grid.querySelectorAll("[data-toggle-compare]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleCompare(btn.getAttribute("data-toggle-compare"));
      });
    });

    grid.querySelectorAll("[data-quick-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const product = products.find((x) => x.id === btn.getAttribute("data-quick-add"));
        if (!product) return;
        addToShortlist({
          productId: product.id,
          code: product.code,
          name: product.name,
          categoryLabel: product.categoryLabel,
          wattage: product.defaultWattage,
          variant: product.defaultVariant,
          finish: product.defaultFinish,
          beam: product.defaultBeam,
          qty: 1
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Application Zones & FAQ
     ------------------------------------------------------------------------ */
  function renderZones() {
    const grid = document.getElementById("zonesGrid");
    if (!grid) return;
    grid.innerHTML = zones
      .map(
        (z) => `
        <button type="button" class="zone-card" data-zone-cat="${z.filterCategory}">
          <span class="zone-num">${z.num}</span>
          <h3 class="zone-title">${z.title}</h3>
          <p class="zone-desc">${z.desc}</p>
          <span class="zone-fixtures">${z.fixtures}</span>
        </button>
      `
      )
      .join("");

    grid.querySelectorAll("[data-zone-cat]").forEach((card) => {
      card.addEventListener("click", () => {
        setCategory(card.getAttribute("data-zone-cat"));
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderFaqs() {
    const wrap = document.getElementById("faqList");
    if (!wrap) return;
    wrap.innerHTML = faqs
      .map(
        (f, i) => `
        <div class="faq-item ${i === 0 ? "is-open" : ""}">
          <button
            type="button"
            class="faq-trigger"
            aria-expanded="${i === 0}"
            aria-controls="faq-panel-${i}"
            id="faq-trigger-${i}"
          >
            <span>${f.q}</span>
            <span class="faq-icon" aria-hidden="true">+</span>
          </button>
          <div class="faq-panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-trigger-${i}">
            ${f.a}
          </div>
        </div>
      `
      )
      .join("");

    wrap.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  /* ------------------------------------------------------------------------
     Product Specification Modal + Interactive Beam & Mood Preview
     ------------------------------------------------------------------------ */
  function openSpecModal(productId, triggerEl) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    state.lastFocusEl = triggerEl || document.activeElement;
    state.specModal = {
      open: true,
      productId: product.id,
      room: state.theme === "light" ? "light" : "dark",
      wattage: product.defaultWattage,
      variant: product.defaultVariant,
      finish: product.defaultFinish,
      beam: product.defaultBeam,
      qty: 1
    };

    renderSpecModalContent();
    const overlay = document.getElementById("specModalOverlay");
    overlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
    document.getElementById("closeSpecModal")?.focus();
  }

  function closeSpecModal() {
    const overlay = document.getElementById("specModalOverlay");
    if (!overlay || !overlay.classList.contains("is-open")) return;
    overlay.classList.remove("is-open");
    state.specModal.open = false;
    document.body.style.overflow = "";
    state.lastFocusEl?.focus?.();
  }

  function renderSpecModalContent() {
    const m = state.specModal;
    const product = products.find((p) => p.id === m.productId);
    if (!product) return;

    document.getElementById("specModalTitle").textContent = product.name;
    document.getElementById("specModalSubtitle").textContent = `${product.code} · ${product.categoryLabel}`;

    const body = document.getElementById("specModalBody");
    body.innerHTML = `
      <div class="spec-layout">
        <div class="beam-preview-pane">
          <div class="beam-stage-header">
            <span class="beam-stage-label">Interactive Beam &amp; Mood Preview</span>
            <div class="backdrop-toggle" role="group" aria-label="Room backdrop">
              <button type="button" data-room="dark" class="${m.room === "dark" ? "is-active" : ""}" aria-pressed="${m.room === "dark"}">Dark Room</button>
              <button type="button" data-room="light" class="${m.room === "light" ? "is-active" : ""}" aria-pressed="${m.room === "light"}">Light Room</button>
            </div>
          </div>

          <div class="beam-canvas ${m.room === "dark" ? "room-dark" : "room-light"}" id="beamCanvas">
            ${renderBeamPreviewSVG(product, m)}
          </div>

          <div class="beam-metrics-bar">
            <div class="beam-metric">
              <div class="beam-metric-label">Beam Spread</div>
              <div class="beam-metric-val">${m.beam}</div>
            </div>
            <div class="beam-metric">
              <div class="beam-metric-label">Power Option</div>
              <div class="beam-metric-val">${m.wattage}</div>
            </div>
            <div class="beam-metric">
              <div class="beam-metric-label">Finish</div>
              <div class="beam-metric-val">${m.finish}</div>
            </div>
          </div>
          <p class="form-note" style="max-width:none;">
            Conceptual architectural light spread in neutral silver-grey tones. Final photometrics, cut-out sizing, and optics are confirmed per model code.
          </p>
        </div>

        <div class="spec-controls-pane">
          <p class="card-summary" style="font-size:0.9rem;color:var(--text-secondary);">${product.summary}</p>

          <div>
            <span class="option-group-label">Wattage</span>
            <div class="pill-group" role="group" aria-label="Wattage options">
              ${product.wattages
                .map(
                  (w) => `
                  <button type="button" class="option-pill ${m.wattage === w ? "is-active" : ""}" data-spec-wattage="${w}" aria-pressed="${m.wattage === w}">${w}</button>
                `
                )
                .join("")}
            </div>
          </div>

          <div>
            <span class="option-group-label">${product.variantsLabel}</span>
            <div class="pill-group" role="group" aria-label="${product.variantsLabel}">
              ${product.variants
                .map(
                  (v) => `
                  <button type="button" class="option-pill ${m.variant === v ? "is-active" : ""}" data-spec-variant="${v}" aria-pressed="${m.variant === v}">${v}</button>
                `
                )
                .join("")}
            </div>
          </div>

          <div>
            <span class="option-group-label">Finish</span>
            <div class="pill-group" role="group" aria-label="Finish options">
              ${product.finishes
                .map(
                  (f) => `
                  <button type="button" class="option-pill ${m.finish === f ? "is-active" : ""}" data-spec-finish="${f}" aria-pressed="${m.finish === f}">${f}</button>
                `
                )
                .join("")}
            </div>
          </div>

          <div>
            <span class="option-group-label">Beam Angle <span style="text-transform:none;letter-spacing:0;opacity:0.75;">(${product.beamNote})</span></span>
            <div class="pill-group" role="group" aria-label="Beam angle options">
              ${product.beams
                .map(
                  (b) => `
                  <button type="button" class="option-pill ${m.beam === b ? "is-active" : ""}" data-spec-beam="${b}" aria-pressed="${m.beam === b}">${b}</button>
                `
                )
                .join("")}
            </div>
          </div>

          <table class="spec-table" aria-label="Technical summary">
            <tbody>
              <tr>
                <th>Material</th>
                <td>${product.material}</td>
              </tr>
              <tr>
                <th>Protection</th>
                <td>${product.protection}</td>
              </tr>
              <tr>
                <th>Applications</th>
                <td>${product.applications.join(", ")}</td>
              </tr>
            </tbody>
          </table>

          <div class="spec-add-row">
            <div class="qty-stepper" aria-label="Estimated quantity">
              <button type="button" id="specQtyMinus" aria-label="Decrease quantity">−</button>
              <input type="number" id="specQtyInput" min="1" max="9999" value="${m.qty}" aria-label="Quantity" />
              <button type="button" id="specQtyPlus" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn-primary" id="specAddBtn" style="flex:1;min-width:190px;">
              Add to Enquiry Shortlist
            </button>
          </div>
        </div>
      </div>
    `;

    // Interactive listeners inside modal (restore focus after re-render for keyboard UX)
    const rerenderKeepingFocus = (selector) => {
      renderSpecModalContent();
      body.querySelector(selector)?.focus();
    };

    body.querySelectorAll("[data-room]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-room");
        state.specModal.room = val;
        rerenderKeepingFocus(`[data-room="${val}"]`);
      });
    });
    body.querySelectorAll("[data-spec-wattage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-spec-wattage");
        state.specModal.wattage = val;
        rerenderKeepingFocus(`[data-spec-wattage="${val}"]`);
      });
    });
    body.querySelectorAll("[data-spec-variant]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-spec-variant");
        state.specModal.variant = val;
        rerenderKeepingFocus(`[data-spec-variant="${val}"]`);
      });
    });
    body.querySelectorAll("[data-spec-finish]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-spec-finish");
        state.specModal.finish = val;
        rerenderKeepingFocus(`[data-spec-finish="${val}"]`);
      });
    });
    body.querySelectorAll("[data-spec-beam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-spec-beam");
        state.specModal.beam = val;
        rerenderKeepingFocus(`[data-spec-beam="${val}"]`);
      });
    });

    const qtyInput = document.getElementById("specQtyInput");
    document.getElementById("specQtyMinus")?.addEventListener("click", () => {
      state.specModal.qty = Math.max(1, state.specModal.qty - 1);
      if (qtyInput) qtyInput.value = state.specModal.qty;
    });
    document.getElementById("specQtyPlus")?.addEventListener("click", () => {
      state.specModal.qty = Math.min(9999, state.specModal.qty + 1);
      if (qtyInput) qtyInput.value = state.specModal.qty;
    });
    qtyInput?.addEventListener("change", () => {
      const val = Math.max(1, Math.min(9999, parseInt(qtyInput.value, 10) || 1));
      state.specModal.qty = val;
      qtyInput.value = val;
    });

    document.getElementById("specAddBtn")?.addEventListener("click", () => {
      addToShortlist({
        productId: product.id,
        code: product.code,
        name: product.name,
        categoryLabel: product.categoryLabel,
        wattage: state.specModal.wattage,
        variant: state.specModal.variant,
        finish: state.specModal.finish,
        beam: state.specModal.beam,
        qty: state.specModal.qty
      });
      closeSpecModal();
    });
  }

  /* ------------------------------------------------------------------------
     Compare Matrix Modal
     ------------------------------------------------------------------------ */
  function toggleCompare(productId) {
    const idx = state.compareIds.indexOf(productId);
    if (idx > -1) {
      state.compareIds.splice(idx, 1);
      showToast("Removed from comparison list");
    } else {
      if (state.compareIds.length >= MAX_COMPARE) {
        showToast(`You can compare up to ${MAX_COMPARE} fixtures at a time`);
        return;
      }
      state.compareIds.push(productId);
      showToast(`Added to compare (${state.compareIds.length}/${MAX_COMPARE})`);
    }
    renderCatalog();
    updateCompareUI();
  }

  function updateCompareUI() {
    const btn = document.getElementById("openCompareBtn");
    const label = document.getElementById("openCompareLabel");
    const trayBtn = document.getElementById("trayCompareBtn");
    const trayLabel = document.getElementById("trayCompareLabel");
    const n = state.compareIds.length;

    if (label) label.textContent = `Compare (${n})`;
    if (trayLabel) trayLabel.textContent = `Compare (${n})`;
    if (btn) btn.style.display = n > 0 ? "inline-flex" : "none";
    if (trayBtn) trayBtn.style.display = n > 0 ? "inline-flex" : "none";
    updateTrayVisibility();
  }

  function openCompareModal(triggerEl) {
    state.lastFocusEl = triggerEl || document.activeElement;
    renderCompareModal();
    document.getElementById("compareModalOverlay")?.classList.add("is-open");
    document.body.style.overflow = "hidden";
    document.getElementById("closeCompareModal")?.focus();
  }

  function closeCompareModal() {
    const overlay = document.getElementById("compareModalOverlay");
    if (!overlay || !overlay.classList.contains("is-open")) return;
    overlay.classList.remove("is-open");
    document.body.style.overflow = "";
    state.lastFocusEl?.focus?.();
  }

  function renderCompareModal() {
    const wrap = document.getElementById("compareModalBody");
    if (!wrap) return;
    const items = state.compareIds
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);

    if (items.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state" style="border:0;background:transparent;">
          <h3>No fixtures selected for comparison</h3>
          <p>Use the "Compare" button on up to ${MAX_COMPARE} fixtures in the catalog to view specifications side by side.</p>
          <button type="button" class="btn btn-primary" id="emptyCompareClose">Browse Catalog</button>
        </div>
      `;
      document.getElementById("emptyCompareClose")?.addEventListener("click", closeCompareModal);
      return;
    }

    wrap.innerHTML = `
      <div class="compare-scroll">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Specification</th>
              ${items
                .map(
                  (p) => `
                  <th>
                    <div class="compare-thumb">
                      ${renderFixtureSVG(p.illustration, { finish: p.defaultFinish, variant: p.defaultVariant })}
                    </div>
                    <div style="font-size:0.95rem;">${p.name}</div>
                    <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--muted);margin-top:2px;">${p.code}</div>
                  </th>
                `
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Line</th>
              ${items.map((p) => `<td>${p.categoryLabel}</td>`).join("")}
            </tr>
            <tr>
              <th>Wattages</th>
              ${items.map((p) => `<td class="tabular">${p.wattages.join(" / ")}</td>`).join("")}
            </tr>
            <tr>
              <th>Types / Styles</th>
              ${items.map((p) => `<td>${p.variants.join(", ")}</td>`).join("")}
            </tr>
            <tr>
              <th>Beam Options</th>
              ${items.map((p) => `<td class="tabular">${p.beams.join(", ")} <br/><span style="color:var(--muted);font-size:0.75rem;">${p.beamNote}</span></td>`).join("")}
            </tr>
            <tr>
              <th>Finishes</th>
              ${items.map((p) => `<td>${p.finishes.join(", ")}</td>`).join("")}
            </tr>
            <tr>
              <th>Material</th>
              ${items.map((p) => `<td>${p.material}</td>`).join("")}
            </tr>
            <tr>
              <th>Protection</th>
              ${items.map((p) => `<td>${p.protection}</td>`).join("")}
            </tr>
            <tr>
              <th>Applications</th>
              ${items.map((p) => `<td>${p.applications.join(", ")}</td>`).join("")}
            </tr>
            <tr>
              <th>Actions</th>
              ${items
                .map(
                  (p) => `
                  <td>
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      <button type="button" class="btn btn-primary btn-sm" data-cmp-add="${p.id}">Add to Enquiry</button>
                      <button type="button" class="btn btn-subtle btn-sm" data-cmp-remove="${p.id}">Remove</button>
                    </div>
                  </td>
                `
                )
                .join("")}
            </tr>
          </tbody>
        </table>
      </div>
    `;

    wrap.querySelectorAll("[data-cmp-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = products.find((x) => x.id === btn.getAttribute("data-cmp-add"));
        if (!p) return;
        addToShortlist({
          productId: p.id,
          code: p.code,
          name: p.name,
          categoryLabel: p.categoryLabel,
          wattage: p.defaultWattage,
          variant: p.defaultVariant,
          finish: p.defaultFinish,
          beam: p.defaultBeam,
          qty: 1
        });
      });
    });

    wrap.querySelectorAll("[data-cmp-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-cmp-remove");
        state.compareIds = state.compareIds.filter((x) => x !== id);
        renderCompareModal();
        renderCatalog();
        updateCompareUI();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Enquiry Shortlist State, Drawer, Inline Preview & Sticky Tray
     ------------------------------------------------------------------------ */
  function makeItemKey(item) {
    return `${item.productId}|${item.wattage}|${item.variant}|${item.finish}|${item.beam}`;
  }

  function addToShortlist(entry) {
    const key = makeItemKey(entry);
    const existing = state.shortlist.find((i) => i.key === key);
    if (existing) {
      existing.qty += entry.qty || 1;
    } else {
      state.shortlist.push({ ...entry, key, qty: entry.qty || 1 });
    }
    saveShortlist();
    syncShortlistUI();
    showToast(`Added ${entry.name} (${entry.wattage}) to shortlist`);
  }

  function updateShortlistQty(key, qty) {
    const item = state.shortlist.find((i) => i.key === key);
    if (!item) return;
    item.qty = Math.max(1, Math.min(9999, parseInt(qty, 10) || 1));
    saveShortlist();
    syncShortlistUI();
  }

  function removeFromShortlist(key) {
    state.shortlist = state.shortlist.filter((i) => i.key !== key);
    saveShortlist();
    syncShortlistUI();
  }

  function clearShortlist() {
    state.shortlist = [];
    saveShortlist();
    syncShortlistUI();
    showToast("Enquiry shortlist cleared");
  }

  function totalUnits() {
    return state.shortlist.reduce((sum, item) => sum + (item.qty || 1), 0);
  }

  function updateTrayVisibility() {
    const tray = document.getElementById("enquiryTray");
    if (!tray) return;
    const hasItems = state.shortlist.length > 0 || state.compareIds.length > 0;
    tray.classList.toggle("is-visible", hasItems);
  }

  function syncShortlistUI() {
    const lines = state.shortlist.length;
    const units = totalUnits();
    const lineWord = lines === 1 ? "line" : "lines";
    const unitWord = units === 1 ? "est. unit" : "est. units";

    const headerCount = document.getElementById("headerShortlistCount");
    const trayStats = document.getElementById("trayStats");
    const inlineCount = document.getElementById("inlineShortlistCount");

    if (headerCount) headerCount.textContent = lines;
    if (trayStats) trayStats.innerHTML = `<strong id="trayShortlistLines">${lines}</strong> ${lineWord} · <strong id="trayShortlistUnits">${units}</strong> ${unitWord}`;
    if (inlineCount) inlineCount.textContent = `${lines} ${lineWord}`;

    updateTrayVisibility();
    renderShortlistDrawer();
    renderInlineShortlist();
  }

  function renderShortlistDrawer() {
    const body = document.getElementById("drawerBody");
    const footer = document.getElementById("drawerFooter");
    if (!body || !footer) return;

    if (state.shortlist.length === 0) {
      body.innerHTML = `
        <div class="shortlist-empty-inline" style="padding:48px 16px;">
          <p style="margin:0 0 8px;color:var(--text);font-weight:500;">Your enquiry shortlist is empty</p>
          <p style="margin:0;color:var(--muted);">Browse the catalog and add fixtures with your preferred wattage, finish, and type.</p>
        </div>
      `;
      footer.innerHTML = `
        <button type="button" class="btn btn-primary" id="drawerBrowseBtn">Explore Fixtures</button>
      `;
      document.getElementById("drawerBrowseBtn")?.addEventListener("click", () => {
        closeShortlistDrawer();
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }

    body.innerHTML = state.shortlist
      .map(
        (item) => `
        <div class="drawer-item">
          <div class="drawer-item-top">
            <div>
              <h4 class="drawer-item-title">${item.name}</h4>
              <p class="drawer-item-sub">${item.code} · ${item.wattage} · ${item.variant} · ${item.finish} · ${item.beam}</p>
            </div>
            <button type="button" class="btn btn-subtle btn-sm" data-remove-key="${encodeURIComponent(item.key)}" aria-label="Remove ${item.name}">Remove</button>
          </div>
          <div class="drawer-item-bottom">
            <span style="font-size:0.76rem;color:var(--muted);">Estimated Qty</span>
            <div class="qty-stepper qty-stepper-sm">
              <button type="button" data-step-key="${encodeURIComponent(item.key)}" data-step="-1" aria-label="Decrease quantity">−</button>
              <input type="number" min="1" max="9999" value="${item.qty}" data-input-key="${encodeURIComponent(item.key)}" aria-label="Quantity for ${item.name}" />
              <button type="button" data-step-key="${encodeURIComponent(item.key)}" data-step="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    const dLines = state.shortlist.length;
    const dUnits = totalUnits();
    footer.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:0.84rem;color:var(--text-secondary);padding-bottom:4px;">
        <span>Total Shortlisted</span>
        <span class="tabular"><strong>${dLines}</strong> ${dLines === 1 ? "line" : "lines"} · <strong>${dUnits}</strong> ${dUnits === 1 ? "est. unit" : "est. units"}</span>
      </div>
      <button type="button" class="btn btn-primary btn-lg" id="proceedToEnquiryBtn">Proceed to Project Enquiry</button>
      <button type="button" class="btn btn-subtle btn-sm" id="clearShortlistDrawerBtn">Clear All Items</button>
    `;

    body.querySelectorAll("[data-remove-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeFromShortlist(decodeURIComponent(btn.getAttribute("data-remove-key")));
      });
    });

    body.querySelectorAll("[data-step-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = decodeURIComponent(btn.getAttribute("data-step-key"));
        const delta = parseInt(btn.getAttribute("data-step"), 10);
        const target = state.shortlist.find((i) => i.key === key);
        if (target) updateShortlistQty(key, target.qty + delta);
      });
    });

    body.querySelectorAll("[data-input-key]").forEach((inp) => {
      inp.addEventListener("change", () => {
        updateShortlistQty(decodeURIComponent(inp.getAttribute("data-input-key")), inp.value);
      });
    });

    document.getElementById("proceedToEnquiryBtn")?.addEventListener("click", () => {
      closeShortlistDrawer();
      document.getElementById("enquiry")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => document.getElementById("enqName")?.focus(), 400);
    });

    document.getElementById("clearShortlistDrawerBtn")?.addEventListener("click", clearShortlist);
  }

  function renderInlineShortlist() {
    const wrap = document.getElementById("inlineShortlist");
    if (!wrap) return;
    if (state.shortlist.length === 0) {
      wrap.innerHTML = `
        <div class="shortlist-empty-inline">
          No fixtures shortlisted yet. You can still submit a general enquiry, or <a href="#catalog" style="text-decoration:underline;color:var(--text);">select fixtures from the catalog</a>.
        </div>
      `;
      return;
    }

    wrap.innerHTML = state.shortlist
      .map(
        (item) => `
        <div class="shortlist-inline-item">
          <div style="min-width:0;">
            <div class="shortlist-item-name">${item.name}</div>
            <div class="shortlist-item-meta">${item.wattage} · ${item.variant} · ${item.finish} · ${item.beam} · Qty ${item.qty}</div>
          </div>
          <button type="button" class="btn btn-subtle btn-sm" data-inline-remove="${encodeURIComponent(item.key)}" aria-label="Remove ${item.name}">×</button>
        </div>
      `
      )
      .join("");

    wrap.querySelectorAll("[data-inline-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeFromShortlist(decodeURIComponent(btn.getAttribute("data-inline-remove")));
      });
    });
  }

  function openShortlistDrawer(triggerEl) {
    state.lastFocusEl = triggerEl || document.activeElement;
    renderShortlistDrawer();
    document.getElementById("shortlistDrawerOverlay")?.classList.add("is-open");
    document.body.style.overflow = "hidden";
    document.getElementById("closeShortlistDrawer")?.focus();
  }

  function closeShortlistDrawer() {
    const overlay = document.getElementById("shortlistDrawerOverlay");
    if (!overlay || !overlay.classList.contains("is-open")) return;
    overlay.classList.remove("is-open");
    document.body.style.overflow = "";
    state.lastFocusEl?.focus?.();
  }

  /* ------------------------------------------------------------------------
     Project Enquiry Form Validation, Submission & Copy-to-Clipboard Summary
     ------------------------------------------------------------------------ */
  function initEnquiryForm() {
    const form = document.getElementById("enquiryForm");
    const submitBtn = document.getElementById("submitEnquiryBtn");
    const confirmationCard = document.getElementById("confirmationCard");
    if (!form) return;

    const setFieldError = (id, msg) => {
      const input = document.getElementById(id);
      const field = input?.closest(".form-field");
      const err = field?.querySelector(".field-error");
      if (!field) return;
      if (msg) {
        field.classList.add("has-error");
        input.setAttribute("aria-invalid", "true");
        if (err) err.textContent = msg;
      } else {
        field.classList.remove("has-error");
        input.removeAttribute("aria-invalid");
        if (err) err.textContent = "";
      }
    };

    ["enqName", "enqCompany", "enqEmail", "enqPhone", "enqProjectType", "enqCity", "enqNotes"].forEach(
      (id) => {
        document.getElementById(id)?.addEventListener("input", () => setFieldError(id, ""));
      }
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("enqName").value.trim();
      const company = document.getElementById("enqCompany").value.trim();
      const email = document.getElementById("enqEmail").value.trim();
      const phone = document.getElementById("enqPhone").value.trim();
      const projectType = document.getElementById("enqProjectType").value;
      const city = document.getElementById("enqCity").value.trim();
      const notes = document.getElementById("enqNotes").value.trim();

      let valid = true;
      if (!name) {
        setFieldError("enqName", "Please enter your full name.");
        valid = false;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError("enqEmail", "Please provide a valid email address.");
        valid = false;
      }
      if (!phone || phone.replace(/\D/g, "").length < 7) {
        setFieldError("enqPhone", "Please provide a reachable contact number.");
        valid = false;
      }
      if (!projectType) {
        setFieldError("enqProjectType", "Select a project type.");
        valid = false;
      }
      if (!city) {
        setFieldError("enqCity", "Please specify the project city or location.");
        valid = false;
      }

      if (!valid) {
        showToast("Please review highlighted enquiry fields");
        return;
      }

      // Simulated loading state
      submitBtn.disabled = true;
      const origHtml = submitBtn.innerHTML;
      submitBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Preparing Summary...`;

      setTimeout(() => {
        const refId = `ELV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const itemsCopy = [...state.shortlist];

        const linesText =
          itemsCopy.length > 0
            ? itemsCopy
                .map(
                  (i, idx) =>
                    `${idx + 1}. ${i.name} (${i.code}) — ${i.wattage}, ${i.variant}, ${i.finish}, ${i.beam} | Est. Qty: ${i.qty}`
                )
                .join("\n")
            : "No specific fixtures shortlisted (general project consultation).";

        state.lastSubmittedText = [
          `ELVION LIGHTING — PROJECT ENQUIRY SUMMARY`,
          `Reference: ${refId}`,
          `Name: ${name}`,
          `Company / Studio: ${company || "—"}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `Project Type: ${projectType}`,
          `City / Location: ${city}`,
          `Notes: ${notes || "—"}`,
          ``,
          `Shortlisted Fixtures:`,
          linesText,
          ``,
          `Note: Specifications, lumen outputs, beam angles, and IP ratings are subject to final model confirmation.`
        ].join("\n");

        document.getElementById("confRef").textContent = refId;
        document.getElementById("confName").textContent = name;
        document.getElementById("confCompany").textContent = company || "—";
        document.getElementById("confContact").textContent = `${email} · ${phone}`;
        document.getElementById("confProject").textContent = `${projectType} — ${city}`;
        document.getElementById("confNotes").textContent = notes || "None provided";

        const itemsBox = document.getElementById("confItems");
        if (itemsCopy.length > 0) {
          itemsBox.innerHTML = `
            <strong style="font-size:0.78rem;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);">Shortlisted Fixtures (${itemsCopy.length} ${itemsCopy.length === 1 ? "line" : "lines"})</strong>
            <ul>
              ${itemsCopy
                .map(
                  (i) =>
                    `<li><strong>${i.name}</strong> (${i.code}) — ${i.wattage}, ${i.variant}, ${i.finish}, ${i.beam} · Qty ${i.qty}</li>`
                )
                .join("")}
            </ul>
          `;
        } else {
          itemsBox.innerHTML = `<span style="color:var(--muted);">No specific fixtures shortlisted — general enquiry recorded.</span>`;
        }

        form.style.display = "none";
        confirmationCard.classList.add("is-visible");
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
        showToast("Enquiry summary generated");
        confirmationCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 650);
    });

    document.getElementById("copySummaryBtn")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(state.lastSubmittedText);
        showToast("Enquiry summary copied to clipboard");
      } catch {
        // Fallback for restricted iframe contexts
        const ta = document.createElement("textarea");
        ta.value = state.lastSubmittedText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("Enquiry summary copied to clipboard");
      }
    });

    document.getElementById("newEnquiryBtn")?.addEventListener("click", () => {
      form.reset();
      form.style.display = "";
      confirmationCard.classList.remove("is-visible");
      document.getElementById("enqName")?.focus();
    });
  }

  /* ------------------------------------------------------------------------
     Global Event Wiring
     ------------------------------------------------------------------------ */
  function initControls() {
    document.getElementById("themeToggle")?.addEventListener("click", toggleTheme);

    // Search
    const searchInput = document.getElementById("catalogSearch");
    const searchClear = document.getElementById("searchClear");
    searchInput?.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      searchClear?.classList.toggle("is-visible", searchInput.value.length > 0);
      renderCatalog();
    });
    searchClear?.addEventListener("click", () => {
      state.searchQuery = "";
      if (searchInput) searchInput.value = "";
      searchClear.classList.remove("is-visible");
      renderCatalog();
      searchInput?.focus();
    });

    // Finish filter
    document.getElementById("finishFilter")?.addEventListener("change", (e) => {
      state.finishFilter = e.target.value;
      renderCatalog();
    });

    // Mobile menu
    const menuBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");
    menuBtn?.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileNav?.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        menuBtn?.setAttribute("aria-expanded", "false");
      });
    });

    // Drawer & Modal triggers
    document.getElementById("headerShortlistBtn")?.addEventListener("click", (e) =>
      openShortlistDrawer(e.currentTarget)
    );
    document.getElementById("trayOpenDrawerBtn")?.addEventListener("click", (e) =>
      openShortlistDrawer(e.currentTarget)
    );
    document.getElementById("closeShortlistDrawer")?.addEventListener("click", closeShortlistDrawer);

    document.getElementById("openCompareBtn")?.addEventListener("click", (e) =>
      openCompareModal(e.currentTarget)
    );
    document.getElementById("trayCompareBtn")?.addEventListener("click", (e) =>
      openCompareModal(e.currentTarget)
    );
    document.getElementById("closeCompareModal")?.addEventListener("click", closeCompareModal);
    document.getElementById("closeSpecModal")?.addEventListener("click", closeSpecModal);

    // Click backdrop to close overlays
    document.getElementById("specModalOverlay")?.addEventListener("click", (e) => {
      if (e.target.id === "specModalOverlay") closeSpecModal();
    });
    document.getElementById("shortlistDrawerOverlay")?.addEventListener("click", (e) => {
      if (e.target.id === "shortlistDrawerOverlay") closeShortlistDrawer();
    });
    document.getElementById("compareModalOverlay")?.addEventListener("click", (e) => {
      if (e.target.id === "compareModalOverlay") closeCompareModal();
    });

    // Scroll to enquiry from tray
    document.getElementById("trayEnquiryBtn")?.addEventListener("click", () => {
      document.getElementById("enquiry")?.scrollIntoView({ behavior: "smooth" });
    });

    // Clear inline shortlist
    document.getElementById("clearInlineShortlistBtn")?.addEventListener("click", clearShortlist);

    // Footer category filter links
    document.querySelectorAll("[data-footer-cat]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        setCategory(link.getAttribute("data-footer-cat"));
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    // Escape key closes open modal/drawer/menu
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeSpecModal();
        closeShortlistDrawer();
        closeCompareModal();
        mobileNav?.classList.remove("is-open");
        menuBtn?.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Initialize App */
  function boot() {
    initTheme();
    initHero();
    renderCategoryTabs();
    renderCatalog();
    renderZones();
    renderFaqs();
    syncShortlistUI();
    updateCompareUI();
    initEnquiryForm();
    initControls();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
