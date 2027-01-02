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

  const LANG = (document.documentElement.lang || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';

  const UI_COPY = {
    fr: {
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
      whatsappGreeting: 'Bonjour Zaygo Marrakech, je souhaite passer une commande de livraison.',
      waPrefix: 'Bonjour Zaygo Marrakech, je souhaite commander :',
      services: {
        mcdonalds: 'McDonald’s',
        kfc: 'KFC',
        pizzahut: 'Pizza Hut',
        groceries: 'Courses',
        pharmacy: 'Pharmacie',
        flowers: 'Fleurs'
      }
    },
    en: {
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      whatsappGreeting: 'Hello Zaygo Marrakech, I would like to place a delivery order.',
      waPrefix: 'Hello Zaygo Marrakech, I would like to order:',
      services: {
        mcdonalds: 'McDonald’s',
        kfc: 'KFC',
        pizzahut: 'Pizza Hut',
        groceries: 'Groceries',
        pharmacy: 'Pharmacy',
        flowers: 'Flowers'
      }
    }
  };

  const copy = UI_COPY[LANG];

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${ZAYGO_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function syncContactLinks() {
    const greetingUrl = buildWhatsAppUrl(copy.whatsappGreeting);
    [
      'header-whatsapp-cta',
      'hero-whatsapp-btn',
      'concierge-whatsapp-btn',
      'faq-whatsapp-link',
      'cta-whatsapp-btn',
      'drawer-whatsapp-btn',
      'footer-whatsapp-link'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.hasAttribute('data-service-whatsapp')) {
        el.setAttribute('href', greetingUrl);
      }
    });

    document.querySelectorAll('[data-service-whatsapp]').forEach((link) => {
      const slug = link.getAttribute('data-service-whatsapp');
      const title = copy.services[slug];
      const msg = title ? `${copy.waPrefix} ${title}.` : copy.whatsappGreeting;
      link.setAttribute('href', buildWhatsAppUrl(msg));
    });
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
        toggle.setAttribute('aria-label', open ? copy.closeMenu : copy.openMenu);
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

  function initLanguageDropdown() {
    const dropdown = document.getElementById('lang-dropdown');
    const trigger = document.getElementById('lang-trigger');
    if (!dropdown || !trigger) return;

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
    syncContactLinks();
    initHeader();
    initTestimonialsWall();
    initLanguageDropdown();
    initFaq();
    initReveal();
  });
})();
