/* ===================================================================== */
/* FRAMER-STYLE WORD-BY-WORD STAGGERED BLUR-IN HEADING REVEAL            */
/* Shared across One Roof Properties site pages                          */
/* ===================================================================== */
(function initSiteHeadingBlurReveal() {
  function injectStyles() {
    if (document.getElementById('orf-heading-blur-styles')) return;
    const style = document.createElement('style');
    style.id = 'orf-heading-blur-styles';
    style.textContent = `
      .blur-reveal-heading.title-rise,
      .blur-reveal-heading.ov-anim {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
      }

      .blur-word {
        display: inline-block;
        opacity: 0;
        filter: blur(12px);
        transform: translate3d(0, 14px, 0) scale(0.98);
        transition:
          opacity 0.72s cubic-bezier(0.22, 1, 0.36, 1),
          filter 0.78s cubic-bezier(0.22, 1, 0.36, 1),
          transform 0.78s cubic-bezier(0.22, 1, 0.36, 1);
        transition-delay: var(--bw-delay, 0s);
        will-change: opacity, filter, transform;
      }

      .blur-reveal-heading.is-blur-in .blur-word {
        opacity: 1;
        filter: blur(0px);
        transform: translate3d(0, 0, 0) scale(1);
      }

      @media (prefers-reduced-motion: reduce) {
        .blur-word {
          opacity: 1 !important;
          filter: none !important;
          transform: none !important;
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function run() {
    injectStyles();

    const EXCLUDED_ANCESTORS = 'header, nav, .mobile-drawer, #coreValuesSection, #fpUnlockModal, .article-modal-backdrop, [role="dialog"], .modal';
    const EXCLUDED_SELF = '.amen-title, #fpModalHeading, #modalArticleTitle, [data-no-blur-reveal]';

    const headings = Array.from(document.querySelectorAll('h1, h2')).filter((el) => {
      if (el.dataset.blurSplit === '1') return false;
      if (el.closest(EXCLUDED_ANCESTORS)) return false;
      if (el.matches(EXCLUDED_SELF)) return false;
      if (!(el.textContent || '').trim()) return false;
      return true;
    });

    if (!headings.length) return;

    const STAGGER_SEC = 0.085;

    function splitHeadingIntoBlurWords(el) {
      if (el.dataset.blurSplit === '1') return;
      const cleanLabel = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (cleanLabel) el.setAttribute('aria-label', cleanLabel);

      let wordIndex = 0;

      function buildFragment(node) {
        const frag = document.createDocumentFragment();
        node.childNodes.forEach((child) => {
          if (child.nodeType === 3) {
            const raw = child.nodeValue || '';
            const parts = raw.split(/(\s+)/);
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                if (frag.childNodes.length > 0) {
                  frag.appendChild(document.createTextNode(' '));
                }
              } else {
                const span = document.createElement('span');
                span.className = 'blur-word';
                span.setAttribute('aria-hidden', 'true');
                span.style.setProperty('--bw-delay', (wordIndex * STAGGER_SEC).toFixed(3) + 's');
                span.textContent = part;
                frag.appendChild(span);
                wordIndex++;
              }
            });
          } else if (child.nodeType === 1) {
            if (child.tagName === 'BR') {
              frag.appendChild(document.createElement('br'));
            } else {
              const clone = child.cloneNode(false);
              if (child.childNodes.length > 0) {
                clone.appendChild(buildFragment(child));
              }
              frag.appendChild(clone);
            }
          }
        });
        return frag;
      }

      const fragment = buildFragment(el);
      el.innerHTML = '';
      el.appendChild(fragment);
      el.classList.add('blur-reveal-heading');
      el.dataset.blurSplit = '1';
    }

    headings.forEach(splitHeadingIntoBlurWords);

    if ('IntersectionObserver' in window) {
      const blurObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-blur-in');
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.95) {
            entry.target.classList.remove('is-blur-in');
          }
        });
      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          headings.forEach((h) => blurObserver.observe(h));
        });
      });
    } else {
      headings.forEach((h) => h.classList.add('is-blur-in'));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
