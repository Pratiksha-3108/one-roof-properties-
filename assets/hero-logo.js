(function initHeroOnlyNavbarLogo() {
  const HERO_LOGO = 'assets/Logo%20File_Black%20%26%20White-02.png';
  const SCROLLED_LOGO = 'assets/one_roof_page-0001.png?v=original';

  function parseRgba(colorStr) {
    if (!colorStr || colorStr === 'transparent') {
      return { r: 0, g: 0, b: 0, a: 0 };
    }
    const match = colorStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!match) return { r: 0, g: 0, b: 0, a: 0 };
    return {
      r: parseFloat(match[1]),
      g: parseFloat(match[2]),
      b: parseFloat(match[3]),
      a: match[4] !== undefined ? parseFloat(match[4]) : 1
    };
  }

  function isLightColor(colorStr) {
    if (!colorStr) return false;
    const lower = colorStr.trim().toLowerCase();
    if (lower === 'transparent' || lower === 'none') return false;
    if (lower.includes('#faf8ee') || lower.includes('#ffffff') || lower === '#fff' || lower === 'white') {
      return true;
    }
    const { r, g, b, a } = parseRgba(lower);
    if (a < 0.25) return false;
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    return luminance > 180;
  }

  function run() {
    const header = document.getElementById('mainHeader') || document.querySelector('header.header, header');
    if (!header) return;

    const logoImg = document.getElementById('navbarLogoImg') || header.querySelector('.header-logo img, a img');
    if (!logoImg) return;

    const drawer = document.getElementById('mobileDrawer');
    logoImg.style.setProperty('filter', 'none', 'important');

    function syncLogo() {
      const isMobileViewport = window.innerWidth <= 900;
      const isDrawerOpen = Boolean(drawer && drawer.classList.contains('is-open'));
      let useHeroLogo = true;

      if (isMobileViewport) {
        // Mobile navbar uses a white background across all scroll/drawer states -> always show dark brand logo
        useHeroLogo = false;
      } else if (!isDrawerOpen) {
        // Check inline background first for instant zero-lag switch (bypasses CSS background-color transition delay)
        const inlineBg = header.style.backgroundColor || header.style.background || '';
        if (inlineBg) {
          useHeroLogo = !isLightColor(inlineBg);
        } else {
          const computedBg = getComputedStyle(header).backgroundColor;
          useHeroLogo = !isLightColor(computedBg);
        }
      }

      const targetSrc = useHeroLogo ? HERO_LOGO : SCROLLED_LOGO;
      if (logoImg.getAttribute('src') !== targetSrc) {
        logoImg.setAttribute('src', targetSrc);
      }

      if (useHeroLogo) {
        const isMobile = window.innerWidth <= 900;
        const heroHeight = isMobile ? '64px' : '96px';
        const heroMargin = isMobile ? '-8px 0' : '-14px 0';
        logoImg.style.setProperty('height', heroHeight, 'important');
        logoImg.style.setProperty('max-height', 'none', 'important');
        logoImg.style.setProperty('width', 'auto', 'important');
        logoImg.style.setProperty('margin', heroMargin, 'important');
      } else {
        logoImg.style.removeProperty('height');
        logoImg.style.removeProperty('max-height');
        logoImg.style.removeProperty('width');
        logoImg.style.removeProperty('margin');
      }
    }

    if ('MutationObserver' in window) {
      const mo = new MutationObserver(syncLogo);
      mo.observe(header, { attributes: true, attributeFilter: ['style', 'class'] });
      if (drawer) {
        mo.observe(drawer, { attributes: true, attributeFilter: ['class'] });
      }
    }

    header.addEventListener('transitionend', syncLogo);
    window.addEventListener('scroll', syncLogo, { passive: true });
    window.addEventListener('resize', syncLogo, { passive: true });
    window.addEventListener('load', syncLogo);

    syncLogo();
    requestAnimationFrame(syncLogo);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
