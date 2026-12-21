(() => {
  'use strict';

  let deferredPrompt = null;
  const installBtn = document.getElementById('installGameBtn');

  function showMiniToast(text) {
    let el = document.getElementById('pwaMiniToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pwaMiniToast';
      el.style.cssText =
        'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;' +
        'background:rgba(46,14,14,.95);color:#f9f3f3;border:1px solid rgba(240,217,181,.45);' +
        'padding:10px 16px;border-radius:999px;font:600 13px/1.35 system-ui,sans-serif;' +
        'max-width:min(360px,calc(100vw - 24px));text-align:center;box-shadow:0 12px 30px rgba(0,0,0,.4);';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 3200);
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.classList.add('is-ready');
  });

  installBtn?.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBtn.classList.remove('is-ready');
      return;
    }
    showMiniToast('Pe telefon: deschide meniul browserului și alege „Adaugă pe ecranul principal”.');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
