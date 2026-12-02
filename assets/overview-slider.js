(function initResidentialOverviewSlider() {
  const section = document.getElementById('overviewSection');
  if (!section) return;

  // 1. Scroll-triggered staggered reveal & bottom-to-top photo curtain animation
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('ov-in');
          io.unobserve(section);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    io.observe(section);
  } else {
    section.classList.add('ov-in');
  }

  // 2. Right-column interior auto-slider with arrows & dots
  const track = document.getElementById('ovSliderTrack');
  const prevBtn = document.getElementById('ovPrevBtn');
  const nextBtn = document.getElementById('ovNextBtn');
  const dotsWrap = document.getElementById('ovSliderDots');
  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.ov-slide-item'));
  const total = slides.length;
  if (total <= 1) return;

  let current = 0;
  let timer = null;

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ov-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Show slide ' + (i + 1));
      dot.addEventListener('click', () => {
        goTo(i);
        restartAuto();
      });
      dotsWrap.appendChild(dot);
    }
  }

  function updateTransform() {
    track.style.transform = 'translate3d(' + (-current * 100) + '%, 0, 0)';
    if (dotsWrap) {
      dotsWrap.querySelectorAll('.ov-dot').forEach((d, idx) => {
        d.classList.toggle('is-active', idx === current);
      });
    }
  }

  function goTo(idx) {
    current = (idx + total) % total;
    updateTransform();
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(() => {
      goTo(current + 1);
    }, 3600);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function restartAuto() {
    stopAuto();
    startAuto();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goTo(current - 1);
      restartAuto();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goTo(current + 1);
      restartAuto();
    });
  }

  buildDots();
  updateTransform();
  startAuto();
})();
