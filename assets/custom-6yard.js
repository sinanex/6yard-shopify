/**
 * 6YARD FOOTBALL KITS — Interactive Component Behaviors
 * - 3D Coverflow Layered Carousel
 * - Dynamic Delivery Countdown
 * - Size Guide Modal Toggle
 */

document.addEventListener('DOMContentLoaded', () => {
  initCoverflow();
  initDeliveryTimeline();
  initSizeGuideModal();
});

document.addEventListener('shopify:section:load', () => {
  initDeliveryTimeline();
  initCoverflow();
});

/* ==========================================================================
   1. 3D COVERFLOW CAROUSEL
   ========================================================================== */
function initCoverflow() {
  const container = document.querySelector('.coverflow-container');
  if (!container) return;

  const stage = container.querySelector('.coverflow-stage');
  const slides = Array.from(stage.querySelectorAll('.coverflow-slide'));
  const prevBtn = container.querySelector('.coverflow-arrow.prev-btn');
  const nextBtn = container.querySelector('.coverflow-arrow.next-btn');

  if (slides.length === 0) return;

  let activeIndex = 0;
  let autoplayTimer = null;
  let isPaused = false;
  let touchStartX = null;

  function updateSlides() {
    slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'prev', 'next', 'hidden-slide');

      if (idx === activeIndex) {
        slide.classList.add('active');
      } else if (idx === (activeIndex - 1 + slides.length) % slides.length) {
        slide.classList.add('prev');
      } else if (idx === (activeIndex + 1) % slides.length) {
        slide.classList.add('next');
      } else {
        slide.classList.add('hidden-slide');
      }
    });
  }

  function nextSlide() {
    activeIndex = (activeIndex + 1) % slides.length;
    updateSlides();
  }

  function prevSlide() {
    activeIndex = (activeIndex - 1 + slides.length) % slides.length;
    updateSlides();
  }

  function startAutoplay() {
    if (slides.length <= 1) return;
    stopAutoplay();
    autoplayTimer = setInterval(() => {
      if (!isPaused) nextSlide();
    }, 4500);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAutoplay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAutoplay(); });

  let isSwiping = false;

  // Slide direct click navigation
  slides.forEach((slide, idx) => {
    slide.addEventListener('click', (e) => {
      if (isSwiping) {
        e.preventDefault();
        return;
      }
      if (slide.classList.contains('prev')) {
        e.preventDefault();
        prevSlide();
        startAutoplay();
      } else if (slide.classList.contains('next')) {
        e.preventDefault();
        nextSlide();
        startAutoplay();
      }
    });
  });

  // Hover pause
  container.addEventListener('mouseenter', () => { isPaused = true; });
  container.addEventListener('mouseleave', () => { isPaused = false; });

  // Touch Swipe
  container.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    isSwiping = false;
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    if (touchStartX !== null && Math.abs(e.touches[0].clientX - touchStartX) > 10) {
      isSwiping = true;
    }
  }, { passive: true });

  container.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
      startAutoplay();
    }
    setTimeout(() => {
      isSwiping = false;
    }, 100);
    touchStartX = null;
  });

  updateSlides();
  startAutoplay();
}

/* ==========================================================================
   2. DYNAMIC DELIVERY TIMELINE (PDP)
   ========================================================================== */
function initDeliveryTimeline() {
  const dtBoxes = document.querySelectorAll('.delivery-timeline-box');
  if (!dtBoxes.length) return;

  dtBoxes.forEach((dtBox) => {
    const countdownEl = dtBox.querySelector('.dt-countdown-time');
    const dateRangeEl = dtBox.querySelector('.dt-delivery-range');
    const deliveredEl = dtBox.querySelector('.dt-date-delivered') || dtBox.querySelector('.dt-date-delivered-start');
    const dispatchEl = dtBox.querySelector('.dt-date-dispatched') || dtBox.querySelector('.dt-date-processing');

    const minDays = parseInt(dtBox.dataset.minDeliveryDays || dtBox.dataset.minDelivery || '3', 10);
    const maxDays = parseInt(dtBox.dataset.maxDeliveryDays || dtBox.dataset.maxDelivery || '12', 10);
    const dispatchDays = parseInt(dtBox.dataset.dispatchDays || dtBox.dataset.minProcessing || '2', 10);

    function calculateDates() {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);
      const diffMs = Math.max(0, endOfDay.getTime() - now.getTime());
      const hrs = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      if (countdownEl) {
        countdownEl.textContent = `${hrs}h ${mins}m`;
      }

      const dispatchD = new Date(now);
      dispatchD.setDate(dispatchD.getDate() + dispatchDays);

      const fromD = new Date(now);
      fromD.setDate(fromD.getDate() + minDays);

      const toD = new Date(now);
      toD.setDate(toD.getDate() + maxDays);

      const formatHeader = (d) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      const formatShort = (d) => d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

      if (dateRangeEl) {
        dateRangeEl.textContent = `${formatHeader(fromD)} – ${formatHeader(toD)}`;
      }
      if (dispatchEl) {
        dispatchEl.textContent = formatShort(dispatchD);
      }
      if (deliveredEl) {
        if (fromD.getMonth() === toD.getMonth()) {
          deliveredEl.textContent = `${formatShort(fromD)} - ${toD.getDate()}`;
        } else {
          deliveredEl.textContent = `${formatShort(fromD)} - ${formatShort(toD)}`;
        }
      }
    }

    calculateDates();
    if (dtBox._dtInterval) clearInterval(dtBox._dtInterval);
    dtBox._dtInterval = setInterval(calculateDates, 30000);
  });
}

/* ==========================================================================
   3. SIZE GUIDE MODAL
   ========================================================================== */
function initSizeGuideModal() {
  const triggers = document.querySelectorAll('[data-open-size-guide]');
  const modal = document.getElementById('SizeGuideModal');
  if (!modal || triggers.length === 0) return;

  const closeBtn = modal.querySelector('[data-close-size-guide]');
  const backdrop = modal.querySelector('.modal-backdrop');

  function openModal() {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  triggers.forEach((btn) => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  }));

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}
