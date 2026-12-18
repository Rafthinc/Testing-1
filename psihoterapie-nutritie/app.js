/**
 * Interactivitate website psihoterapie-nutritie.ro:
 * - Meniu mobil accesibil
 * - Reveal lin la scroll
 * - Copiere / distribuire directă a link-urilor către fiecare aplicație (feedback imediat)
 */

(() => {
  const CANONICAL_ORIGIN = 'https://psihoterapie-nutritie.ro/';

  const header = document.getElementById('header');
  const menu = document.getElementById('menu');
  const navLinks = document.getElementById('navLinks');
  const yearEl = document.getElementById('year');
  const toastEl = document.getElementById('toast');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  window.addEventListener(
    'scroll',
    () => header?.classList.toggle('scrolled', window.scrollY > 10),
    { passive: true }
  );

  menu?.addEventListener('click', () => {
    const isOpen = navLinks?.classList.toggle('open') ?? false;
    menu.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menu?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll reveal cu respectarea prefers-reduced-motion
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealNodes = document.querySelectorAll('.reveal');
  if (reduceMotion) {
    revealNodes.forEach((el) => el.classList.add('in'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealNodes.forEach((el) => observer.observe(el));
  }

  // Toast cu feedback imediat (Don Norman)
  let toastTimeout = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  /**
   * Construiește link-ul public de distribuit:
   * - Când site-ul e pe domeniul live (https), folosește URL-ul real curent
   * - Când testezi local (localhost / file), copiază link-ul public psihoterapie-nutritie.ro/...
   */
  function buildShareUrl(relativePath) {
    const isLiveDomain =
      window.location.protocol === 'https:' &&
      window.location.hostname.includes('psihoterapie-nutritie.ro');

    const base = isLiveDomain
      ? `${window.location.origin}${window.location.pathname.replace(/index\.html$/, '')}`
      : CANONICAL_ORIGIN;

    return new URL(relativePath, base).href;
  }

  document.querySelectorAll('.js-copy-link').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const path = btn.getAttribute('data-share-path');
      const title = btn.getAttribute('data-share-title') || document.title;
      if (!path) return;

      const shareUrl = buildShareUrl(path);
      const originalLabel = btn.textContent;

      try {
        await navigator.clipboard.writeText(shareUrl);
        btn.textContent = 'Link copiat ✓';
        showToast(`Link copiat: ${shareUrl}`);
        window.setTimeout(() => {
          btn.textContent = originalLabel;
        }, 2000);
      } catch {
        // Fallback Web Share API pe mobil sau prompt
        if (navigator.share) {
          try {
            await navigator.share({ title, url: shareUrl });
            return;
          } catch {
            // Anulat de utilizator
          }
        }
        window.prompt('Copiază link-ul aplicației:', shareUrl);
      }
    });
  });
})();
