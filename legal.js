// BrainGym — páginas legais: alternância PT/EN (e ES, onde houver) e nav com estado de scroll.
// Compartilha a chave `braingym.lang` com a landing, então o idioma escolhido
// na home continua valendo aqui.

(() => {
  const KEY = 'braingym.lang';
  const docs = document.querySelectorAll('[data-legal-doc]');
  const buttons = document.querySelectorAll('[data-legal-lang]');

  const LABELS = {
    pt: { '/': 'Início', '/privacy': 'Privacidade', '/terms': 'Termos de Uso', '/delete-account': 'Excluir conta', contact: 'Contato' },
    en: { '/': 'Home', '/privacy': 'Privacy', '/terms': 'Terms of Use', '/delete-account': 'Delete account', contact: 'Contact' },
    es: { '/': 'Inicio', '/privacy': 'Privacidad', '/terms': 'Términos de uso', '/delete-account': 'Eliminar cuenta', contact: 'Contacto' },
  };
  const available = [...docs].map((doc) => doc.dataset.legalDoc);

  function apply(lang) {
    docs.forEach((doc) => {
      doc.hidden = doc.dataset.legalDoc !== lang;
    });
    buttons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.legalLang === lang);
    });

    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;

    document.querySelectorAll('.nav__links a, .footer__links a').forEach((a) => {
      const href = a.getAttribute('href');
      const label = LABELS[lang][href.startsWith('mailto:') ? 'contact' : href];
      if (label) a.textContent = label;
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.legalLang;
      apply(lang);
      // The home page has no Spanish, so that choice stays here.
      if (lang !== 'es') { try { localStorage.setItem(KEY, lang); } catch (_) {} }
    });
  });

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (_) {}
  // A link can ask for a language (?lang=en); a page people reach from a store
  // (data-legal-auto) follows the browser until someone chooses.
  const asked = new URLSearchParams(location.search).get('lang');
  const browser = 'legalAuto' in document.documentElement.dataset
    ? (navigator.languages || []).map((l) => l.slice(0, 2)).find((l) => available.includes(l)) || 'en'
    : null;
  apply([asked, saved, browser].find((l) => available.includes(l)) || 'pt');

  const nav = document.querySelector('[data-nav]');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // The text is cut a little under the nav, so nothing passes behind it.
  const bar = document.querySelector('.nav__bar'), page = document.querySelector('.legal');
  if (bar && page) {
    let queued = false;
    const clip = () => {
      queued = false;
      const cut = Math.round(bar.getBoundingClientRect().bottom + 12 - page.getBoundingClientRect().top);
      page.style.clipPath = `inset(${cut}px -100vw -100vh -100vw)`;
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(clip); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    clip();
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
