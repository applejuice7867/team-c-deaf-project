/**
 * User Preferences Manager (Language, Theme, Font Size, optional Firebase sync)
 * Designed for elderly accessibility: instant application without intrusive popups.
 */
(function (global) {
  'use strict';

  const VALID_FONT_SIZES = ['normal', 'large', 'xlarge'];

  function getLang() {
    return localStorage.getItem('lang') === 'en' ? 'en' : 'zh-HK';
  }

  function getTheme() {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
  }

  function getFontSize() {
    const saved = localStorage.getItem('fontSize');
    return VALID_FONT_SIZES.includes(saved) ? saved : 'large';
  }

  function applyLanguage(lang, persist = true) {
    const finalLang = lang === 'en' ? 'en' : 'zh-HK';
    document.documentElement.lang = finalLang === 'en' ? 'en' : 'zh-HK';
    if (document.body) {
      document.body.classList.remove('lang-zh-HK', 'lang-en');
      document.body.classList.add(finalLang === 'en' ? 'lang-en' : 'lang-zh-HK');
    }
    if (persist) {
      try { localStorage.setItem('lang', finalLang); } catch (_) {}
    }
    const selectEl = document.getElementById('language-select');
    if (selectEl) selectEl.value = finalLang;

    const langPill = document.getElementById('quick-lang-toggle');
    if (langPill) {
      langPill.textContent = finalLang === 'en' ? '繁體中文' : 'EN';
      langPill.setAttribute(
        'aria-label',
        finalLang === 'en' ? 'Switch to Traditional Chinese' : '切換至英文'
      );
    }

    window.dispatchEvent(new CustomEvent('app:langchange', { detail: { lang: finalLang } }));
  }

  function applyTheme(theme, persist = true) {
    const finalTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark-mode', finalTheme === 'dark');
    if (document.body) {
      document.body.classList.toggle('dark-mode', finalTheme === 'dark');
    }
    if (persist) {
      try { localStorage.setItem('theme', finalTheme); } catch (_) {}
    }
    window.dispatchEvent(new CustomEvent('app:themechange', { detail: { theme: finalTheme } }));
  }

  function applyFontSize(size, persist = true) {
    const finalSize = VALID_FONT_SIZES.includes(size) ? size : 'large';
    document.documentElement.setAttribute('data-font-size', finalSize);
    if (persist) {
      try { localStorage.setItem('fontSize', finalSize); } catch (_) {}
    }
    document.querySelectorAll('[data-font-option]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-font-option') === finalSize;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
    const quickFontBtn = document.getElementById('quick-font-toggle');
    if (quickFontBtn) {
      const labels = { normal: 'A', large: 'A+', xlarge: 'A++' };
      quickFontBtn.textContent = labels[finalSize] || 'A+';
    }
    window.dispatchEvent(new CustomEvent('app:fontsizechange', { detail: { fontSize: finalSize } }));
  }

  function showToast(message) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.className = 'app-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2600);
  }

  async function saveToCloud(prefs) {
    if (window.firebaseReady && window.auth && window.db && window.auth.currentUser) {
      try {
        const uid = window.auth.currentUser.uid;
        await window.db.collection('users').doc(uid).set(
          {
            lang: prefs.lang || getLang(),
            theme: prefs.theme || getTheme(),
            fontSize: prefs.fontSize || getFontSize(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          },
          { merge: true }
        );
      } catch (e) {
        console.warn('Cloud preference sync failed:', e);
      }
    }
  }

  // Apply root attributes immediately before paint if script is in head or body
  applyTheme(getTheme(), false);
  applyFontSize(getFontSize(), false);

  document.addEventListener('DOMContentLoaded', function () {
    applyLanguage(getLang(), false);
    applyTheme(getTheme(), false);
    applyFontSize(getFontSize(), false);

    // Quick header controls (present on all pages)
    const langToggle = document.getElementById('quick-lang-toggle');
    if (langToggle) {
      langToggle.addEventListener('click', () => {
        const next = getLang() === 'en' ? 'zh-HK' : 'en';
        applyLanguage(next, true);
        saveToCloud({ lang: next });
      });
    }

    const fontToggle = document.getElementById('quick-font-toggle');
    if (fontToggle) {
      fontToggle.addEventListener('click', () => {
        const cur = getFontSize();
        const next = VALID_FONT_SIZES[(VALID_FONT_SIZES.indexOf(cur) + 1) % VALID_FONT_SIZES.length];
        applyFontSize(next, true);
        saveToCloud({ fontSize: next });
        const lang = getLang();
        const names = {
          normal: lang === 'en' ? 'Text size: Standard' : '字體大小：標準',
          large: lang === 'en' ? 'Text size: Large' : '字體大小：特大',
          xlarge: lang === 'en' ? 'Text size: Extra Large' : '字體大小：超大'
        };
        showToast(names[next]);
      });
    }

    // Optional Firebase sync (never pops up a blocking modal)
    if (window.firebaseReady && window.auth && window.db) {
      window.auth.onAuthStateChanged(async function (user) {
        if (!user) return;
        try {
          const snap = await window.db.collection('users').doc(user.uid).get();
          if (snap.exists) {
            const data = snap.data() || {};
            if (data.lang) applyLanguage(data.lang, true);
            if (data.theme) applyTheme(data.theme, true);
            if (data.fontSize && VALID_FONT_SIZES.includes(data.fontSize)) {
              applyFontSize(data.fontSize, true);
            }
          }
        } catch (e) {
          console.warn('Failed to load user prefs:', e);
        }
      });
    }
  });

  global.AppPrefs = {
    getLang,
    getTheme,
    getFontSize,
    applyLanguage,
    applyTheme,
    applyFontSize,
    saveToCloud,
    showToast
  };
})(window);
