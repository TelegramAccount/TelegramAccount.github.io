/**
 * Multi-language support with browser auto-detect
 * Default: Russian (ru)
 * Supported: ru, en, zh
 */
(function () {
  const SUPPORTED = ['ru', 'en', 'zh'];
  const DEFAULT = 'ru';
  const STORAGE_KEY = 'sec_lang';

  function detectLang() {
    // 1. URL param ?lang=
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang && SUPPORTED.includes(urlLang)) return urlLang;

    // 2. localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED.includes(stored)) return stored;

    // 3. Browser language
    const nav = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('en')) return 'en';
    if (nav.startsWith('ru')) return 'ru';

    // 4. Default
    return DEFAULT;
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) lang = DEFAULT;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;

    // Update all [data-lang] blocks
    document.querySelectorAll('[data-lang]').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-lang') === lang);
    });

    // Inline spans
    document.querySelectorAll('.inline-lang').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-lang') === lang);
    });

    // Buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    // Update page title if data-title exists
    const titleEl = document.querySelector(`title[data-lang="${lang}"]`);
    if (titleEl) {
      document.title = titleEl.textContent;
    } else {
      // fallback: look for meta
      const metaTitle = document.querySelector(`meta[name="title-${lang}"]`);
      if (metaTitle) document.title = metaTitle.content;
    }

    // Update meta description
    const metaDesc = document.querySelector(`meta[name="description-${lang}"]`);
    if (metaDesc) {
      let desc = document.querySelector('meta[name="description"]');
      if (!desc) {
        desc = document.createElement('meta');
        desc.name = 'description';
        document.head.appendChild(desc);
      }
      desc.content = metaDesc.content;
    }
  }

  // Init
  const current = detectLang();
  setLang(current);

  // Bind buttons
  document.addEventListener('DOMContentLoaded', () => {
    setLang(current);
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        setLang(lang);
        // Update URL without reload
        const url = new URL(window.location);
        url.searchParams.set('lang', lang);
        window.history.replaceState({}, '', url);
      });
    });
  });

  // Expose
  window.SecI18n = { setLang, detectLang, current: () => localStorage.getItem(STORAGE_KEY) || DEFAULT };
})();
