(() => {
  'use strict';

  /**
   * Central contact settings — replace with your real Zaygo phone/WhatsApp number.
   * whatsappNumber: international digits only (no "+" or spaces), e.g. "212612345678"
   */
  const ZAYGO_CONTACT = {
    whatsappNumber: '212600000000',
    whatsappDisplay: '+212 6 00 00 00 00'
  };

  const STORAGE_KEY = 'zaygo_lang';
  const DEFAULT_LANG = 'fr';

  const PRICING = {
    food: { base: 15, etaBase: 25, labelKey: 'hero.catFood', sample: { fr: 'Menu Big Mac — McDonald’s', en: 'Big Mac Meal — McDonald’s' } },
    pharmacy: { base: 18, etaBase: 25, labelKey: 'hero.catPharmacy', sample: { fr: 'Médicaments — Pharmacie de quartier', en: 'Pharmacy essentials — Local pharmacy' } },
    groceries: { base: 22, etaBase: 35, labelKey: 'hero.catGroceries', sample: { fr: 'Courses de la semaine — Marjane', en: 'Weekly groceries — Marjane' } },
    parcels: { base: 20, etaBase: 30, labelKey: 'hero.catParcels', sample: { fr: 'Récupération et livraison de colis express', en: 'Express city parcel pickup & drop-off' } },
    flowers: { base: 20, etaBase: 30, labelKey: 'hero.catFlowers', sample: { fr: 'Bouquet de fleurs fraîches', en: 'Fresh seasonal flower bouquet' } },
    custom: { base: 20, etaBase: 30, labelKey: 'hero.catCustom', sample: { fr: 'Achat sur mesure en boutique à Marrakech', en: 'Custom shop pickup in Marrakech' } }
  };

  const DISTANCE_ADDON = {
    near: { fee: 0, etaAdd: 0 },
    mid: { fee: 8, etaAdd: 10 },
    far: { fee: 16, etaAdd: 20 }
  };

  const state = {
    lang: DEFAULT_LANG,
    category: 'food',
    distance: 'near'
  };

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  function t(key) {
    const dict = window.ZAYGO_I18N && window.ZAYGO_I18N[state.lang];
    return getByPath(dict, key) || getByPath(window.ZAYGO_I18N[DEFAULT_LANG], key) || key;
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${ZAYGO_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function computeEstimate(category, distance) {
    const cat = PRICING[category] || PRICING.food;
    const dist = DISTANCE_ADDON[distance] || DISTANCE_ADDON.near;
    const fee = cat.base + dist.fee;
    const minEta = cat.etaBase + dist.etaAdd;
    const maxEta = minEta + 15;
    return {
      feeText: `${fee} MAD`,
      etaText: `${minEta} – ${maxEta} min`
    };
  }

  function syncContactLinks() {
    const greetingUrl = buildWhatsAppUrl(t('hero.whatsappGreeting'));
    ['header-whatsapp-cta', 'hero-whatsapp-btn', 'concierge-whatsapp-btn', 'faq-whatsapp-link', 'cta-whatsapp-btn', 'drawer-whatsapp-btn', 'footer-whatsapp-link'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.hasAttribute('data-wa-message-key') && !el.hasAttribute('data-service-whatsapp')) {
        el.setAttribute('href', greetingUrl);
      }
    });

    const serviceTitleKeys = {
      mcdonalds: 'services.mcdonaldsTitle',
      kfc: 'services.kfcTitle',
      pizzahut: 'services.pizzahutTitle',
      groceries: 'services.groceriesTitle',
      pharmacy: 'services.pharmacyTitle',
      flowers: 'services.flowersTitle'
    };

    document.querySelectorAll('[data-service-whatsapp]').forEach((link) => {
      const slug = link.getAttribute('data-service-whatsapp');
      const titleKey = serviceTitleKeys[slug];
      const msg = titleKey ? `${t('services.waPrefix')} ${t(titleKey)}.` : t('hero.whatsappGreeting');
      link.setAttribute('href', buildWhatsAppUrl(msg));
    });

    document.querySelectorAll('[data-wa-message-key]').forEach((link) => {
      const msgKey = link.getAttribute('data-wa-message-key');
      const msg = msgKey ? t(msgKey) : t('hero.whatsappGreeting');
      link.setAttribute('href', buildWhatsAppUrl(msg));
    });

    const footerWa = document.getElementById('footer-whatsapp-link');
    if (footerWa) footerWa.textContent = `WhatsApp : ${ZAYGO_CONTACT.whatsappDisplay}`;
  }

  function updateModalEstimateUI() {
    const { feeText, etaText } = computeEstimate(state.category, state.distance);
    const modalFee = document.getElementById('modal-fee-val');
    const modalEta = document.getElementById('modal-eta-val');

    if (modalFee) modalFee.textContent = feeText;
    if (modalEta) modalEta.textContent = etaText;
  }

  function setSelectedCategory(category) {
    if (!PRICING[category]) return;
    state.category = category;

    document.querySelectorAll('.chip[data-category]').forEach((chip) => {
      const isSelected = chip.dataset.category === category;
      chip.classList.toggle('is-selected', isSelected);
      chip.setAttribute('aria-pressed', String(isSelected));
    });

    updateModalEstimateUI();
  }

  function applyTranslations(lang) {
    state.lang = lang === 'en' ? 'en' : 'fr';
    try {
      localStorage.setItem(STORAGE_KEY, state.lang);
    } catch {
      // Storage may be unavailable in restricted contexts
    }

    document.documentElement.lang = state.lang;
    const pageMetaKey = document.body?.dataset?.pageMeta;
    const titleKey = pageMetaKey ? `${pageMetaKey}.metaTitle` : 'meta.title';
    const descKey = pageMetaKey ? `${pageMetaKey}.metaDesc` : 'meta.description';

    document.title = t(titleKey);
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t(descKey));
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n'));
      if (val !== null) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-placeholder'));
      if (val !== null) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-aria'));
      if (val !== null) el.setAttribute('aria-label', val);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-title'));
      if (val !== null) el.setAttribute('title', val);
    });

    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-alt'));
      if (val !== null) el.setAttribute('alt', val);
    });

    const currentCode = document.getElementById('lang-current-code');
    if (currentCode) {
      currentCode.textContent = state.lang.toUpperCase();
    }

    document.querySelectorAll('.lang-option').forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    syncContactLinks();
    updateModalEstimateUI();
  }

  function closeLangDropdown() {
    const dropdown = document.getElementById('lang-dropdown');
    const trigger = document.getElementById('lang-trigger');
    if (dropdown) dropdown.classList.remove('is-open');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function initHeader() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');

    const onScroll = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toggle && drawer) {
      const setOpen = (open) => {
        if (open) closeLangDropdown();
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        header?.classList.toggle('is-menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', t(open ? 'a11y.closeMenu' : 'a11y.openMenu'));
        document.body.style.overflow = open ? 'hidden' : '';
      };

      toggle.addEventListener('click', () => {
        setOpen(!drawer.classList.contains('is-open'));
      });

      drawer.querySelectorAll('a, button, [data-close-drawer]').forEach((item) => {
        item.addEventListener('click', () => setOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          setOpen(false);
          toggle.focus();
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 899 && drawer.classList.contains('is-open')) {
          setOpen(false);
        }
      });
    }
  }

  function initLanguageSwitcher() {
    const dropdown = document.getElementById('lang-dropdown');
    const trigger = document.getElementById('lang-trigger');

    let saved = DEFAULT_LANG;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'fr' || stored === 'en') saved = stored;
    } catch {
      // Ignore storage errors
    }

    if (dropdown && trigger) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !dropdown.classList.contains('is-open');
        dropdown.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
      });

      document.addEventListener('click', (e) => {
        if (dropdown.classList.contains('is-open') && !dropdown.contains(e.target)) {
          closeLangDropdown();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && dropdown.classList.contains('is-open')) {
          closeLangDropdown();
          trigger.focus();
        }
      });
    }

    document.querySelectorAll('.lang-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTranslations(btn.dataset.lang);
        closeLangDropdown();
      });
    });

    applyTranslations(saved);
  }

  function initOrderModal() {
    const modal = document.getElementById('order-modal');
    const modalClose = document.getElementById('modal-close');
    const form = document.getElementById('modal-order-form');
    const itemInput = document.getElementById('order-item-input');
    const addressInput = document.getElementById('order-address-input');
    const itemError = document.getElementById('order-item-error');
    const addressError = document.getElementById('order-address-error');
    let lastTrigger = null;

    const clearErrors = () => {
      if (itemError) itemError.textContent = '';
      if (addressError) addressError.textContent = '';
    };

    const BRAND_SAMPLES = {
      mcdonalds: { fr: 'Menu Big Mac — McDonald’s', en: 'Big Mac Meal — McDonald’s' },
      kfc: { fr: 'Bucket Tenders — KFC', en: 'Tenders Bucket — KFC' },
      pizzahut: { fr: 'Pizza Pan — Pizza Hut', en: 'Pan Pizza — Pizza Hut' }
    };

    const openModal = (category, prefillSample = false, triggerEl = null, brandKey = null) => {
      if (!modal) return;
      lastTrigger = triggerEl;
      if (category) setSelectedCategory(category);
      clearErrors();
      updateModalEstimateUI();

      if (prefillSample && itemInput) {
        const brandSample = brandKey && BRAND_SAMPLES[brandKey]?.[state.lang];
        const sample = brandSample || PRICING[state.category]?.sample[state.lang];
        if (sample && (!itemInput.value.trim() || brandSample)) {
          itemInput.value = sample;
        }
      }

      modal.hidden = false;
      itemInput?.focus();
    };

    const closeModal = () => {
      if (!modal) return;
      modal.hidden = true;
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    document.querySelectorAll('[data-open-order]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(state.category, false, btn));
    });

    document.querySelectorAll('[data-select-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-select-service');
        const brand = btn.getAttribute('data-prefill-brand');
        openModal(cat, true, btn, brand);
      });
    });

    document.querySelectorAll('.chip[data-category]').forEach((chip) => {
      chip.addEventListener('click', () => {
        setSelectedCategory(chip.dataset.category);
      });
    });

    itemInput?.addEventListener('input', () => {
      if (itemError) itemError.textContent = '';
    });
    addressInput?.addEventListener('input', () => {
      if (addressError) addressError.textContent = '';
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      let valid = true;
      if (!itemInput.value.trim()) {
        if (itemError) itemError.textContent = t('hero.errItem');
        itemInput.focus();
        valid = false;
      }
      if (!addressInput.value.trim()) {
        if (addressError) addressError.textContent = t('hero.errAddress');
        if (valid) addressInput.focus();
        valid = false;
      }
      if (!valid) return;

      const { feeText } = computeEstimate(state.category, state.distance);
      const catLabel = t(PRICING[state.category].labelKey);
      const msg =
        state.lang === 'en'
          ? `Hello Zaygo,\nCategory: ${catLabel}\nOrder: ${itemInput.value.trim()}\nAddress: ${addressInput.value.trim()}\nEstimated delivery fee: ${feeText}`
          : `Bonjour Zaygo,\nCatégorie : ${catLabel}\nCommande : ${itemInput.value.trim()}\nAdresse : ${addressInput.value.trim()}\nFrais estimés : ${feeText}`;

      window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
      closeModal();
    });

    modalClose?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
    });

    return { openModal };
  }

  function initFaq() {
    const triggers = Array.from(document.querySelectorAll('.faq-trigger'));
    if (!triggers.length) return;

    function setItemState(trigger, open) {
      const item = trigger.closest('.faq-item');
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute('aria-expanded', String(open));
      if (item) item.classList.toggle('is-open', open);
      if (panel) {
        panel.removeAttribute('hidden');
        panel.setAttribute('aria-hidden', String(!open));
      }
    }

    // Sync initial visual/accessibility state on load
    triggers.forEach((trigger) => {
      setItemState(trigger, trigger.getAttribute('aria-expanded') === 'true');
    });

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => {
        const willOpen = trigger.getAttribute('aria-expanded') !== 'true';

        triggers.forEach((other) => {
          if (other !== trigger) setItemState(other, false);
        });

        setItemState(trigger, willOpen);
      });

      trigger.addEventListener('keydown', (e) => {
        let nextIndex = null;
        if (e.key === 'ArrowDown') nextIndex = (index + 1) % triggers.length;
        else if (e.key === 'ArrowUp') nextIndex = (index - 1 + triggers.length) % triggers.length;
        else if (e.key === 'Home') nextIndex = 0;
        else if (e.key === 'End') nextIndex = triggers.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          triggers[nextIndex].focus();
        }
      });
    });
  }

  function initReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initTestimonialsWall() {
    const source = document.querySelector('[data-testimonials-source]');
    const track1 = document.getElementById('testimonials-track-1');
    const track2 = document.getElementById('testimonials-track-2');
    const track3 = document.getElementById('testimonials-track-3');
    if (!source || !track1) return;

    const cards = Array.from(source.children);
    if (!cards.length) return;

    const buildGroup = (orderedCards, hidden) => {
      const group = document.createElement('div');
      group.className = 'testimonials-group';
      if (hidden) group.setAttribute('aria-hidden', 'true');
      orderedCards.forEach((card) => group.appendChild(card.cloneNode(true)));
      return group;
    };

    const rotate = (arr, shift) => {
      const n = arr.length;
      const offset = ((shift % n) + n) % n;
      return [...arr.slice(offset), ...arr.slice(0, offset)];
    };

    // Seamless duplicate for Column 1
    track1.appendChild(buildGroup(cards, true));

    // Staggered seamless loops for Columns 2 & 3
    if (track2) {
      const col2Cards = rotate(cards, 2);
      track2.appendChild(buildGroup(col2Cards, true));
      track2.appendChild(buildGroup(col2Cards, true));
    }

    if (track3) {
      const col3Cards = rotate(cards, 4);
      track3.appendChild(buildGroup(col3Cards, true));
      track3.appendChild(buildGroup(col3Cards, true));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initTestimonialsWall();
    initLanguageSwitcher();
    initOrderModal();
    initFaq();
    initReveal();
  });
})();
