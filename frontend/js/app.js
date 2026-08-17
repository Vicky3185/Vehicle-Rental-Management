/* =========================================================
   ANTIGRAVITY VEHICLE RENTAL MANAGEMENT SYSTEM
   GENERAL APP LOGIC, ANIMATIONS, FAQ & MODAL HELPERS
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Hide Loading Overlay
  const loadingOverlay = document.getElementById('loading-overlay');
  if (loadingOverlay) {
    setTimeout(() => {
      loadingOverlay.style.opacity = '0';
      setTimeout(() => loadingOverlay.style.display = 'none', 400);
    }, 400);
  }

  // 2. Back to Top Button
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 3. Sliding Navigation Drawer & Hamburger Animation
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  if (hamburger && navMenu) {
    let overlay = document.querySelector('.nav-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'nav-overlay';
      document.body.appendChild(overlay);
    }

    function openDrawer() {
      hamburger.classList.add('active');
      navMenu.classList.add('active');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navMenu.classList.contains('active')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    overlay.addEventListener('click', closeDrawer);

    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // 4. FAQ Accordion Handler
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isOpen) item.classList.add('active');
      });
    }
  });

  // 5. Hero Section Animated Stats Counter
  const counters = document.querySelectorAll('.counter-val');
  if (counters.length > 0) {
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      let count = 0;
      const speed = target / 50;
      const updateCount = () => {
        count += speed;
        if (count < target) {
          counter.innerText = Math.ceil(count);
          setTimeout(updateCount, 30);
        } else {
          counter.innerText = target;
        }
      };
      updateCount();
    });
  }

  // 6. Hero Car Image Slider Logic (Infinite Seamless Continuous Rotation)
  const heroSlider = document.getElementById('hero-slider');
  if (heroSlider) {
    const sliderTrack = document.getElementById('hero-slider-track');
    const originalSlides = Array.from(heroSlider.querySelectorAll('.hero-slide'));
    const dots = heroSlider.querySelectorAll('.dot');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');

    if (originalSlides.length > 1 && sliderTrack) {
      // Create first and last slide clones for continuous infinite loop
      const firstClone = originalSlides[0].cloneNode(true);
      const lastClone = originalSlides[originalSlides.length - 1].cloneNode(true);

      firstClone.classList.remove('active');
      lastClone.classList.remove('active');
      firstClone.classList.add('clone-slide');
      lastClone.classList.add('clone-slide');

      sliderTrack.appendChild(firstClone);
      sliderTrack.insertBefore(lastClone, originalSlides[0]);

      const allSlides = heroSlider.querySelectorAll('.hero-slide');
      const totalSlides = allSlides.length;
      let currentIndex = 1; // Start at real first slide
      let isTransitioning = false;
      let autoSlideInterval = null;

      // Set initial position without transition
      sliderTrack.style.transition = 'none';
      sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
      void sliderTrack.offsetWidth; // Force reflow

      function updateActiveState(realIndex) {
        dots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx === realIndex);
        });
        originalSlides.forEach((slide, idx) => {
          slide.classList.toggle('active', idx === realIndex);
        });
      }

      function goToIndex(targetIndex) {
        if (isTransitioning) return;
        isTransitioning = true;
        currentIndex = targetIndex;

        sliderTrack.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
        sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

        let realIndex = currentIndex - 1;
        if (realIndex < 0) realIndex = originalSlides.length - 1;
        if (realIndex >= originalSlides.length) realIndex = 0;
        updateActiveState(realIndex);
      }

      function nextSlide() {
        if (isTransitioning) return;
        goToIndex(currentIndex + 1);
      }

      function prevSlide() {
        if (isTransitioning) return;
        goToIndex(currentIndex - 1);
      }

      // Handle seamless wrap around at transition completion
      sliderTrack.addEventListener('transitionend', (e) => {
        if (e.target !== sliderTrack || e.propertyName !== 'transform') return;

        // Wrapped past the last slide -> reset to first slide instantly
        if (currentIndex === totalSlides - 1) {
          sliderTrack.style.transition = 'none';
          currentIndex = 1;
          sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
          void sliderTrack.offsetWidth; // Force reflow so jump happens with 0ms transition
        }

        // Wrapped before the first slide -> reset to last slide instantly
        if (currentIndex === 0) {
          sliderTrack.style.transition = 'none';
          currentIndex = originalSlides.length;
          sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
          void sliderTrack.offsetWidth; // Force reflow
        }

        isTransitioning = false;
      });

      function startAutoSlide() {
        stopAutoSlide();
        autoSlideInterval = setInterval(nextSlide, 4000);
      }

      function stopAutoSlide() {
        if (autoSlideInterval) {
          clearInterval(autoSlideInterval);
          autoSlideInterval = null;
        }
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          nextSlide();
          startAutoSlide();
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          prevSlide();
          startAutoSlide();
        });
      }

      dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
          goToIndex(idx + 1);
          startAutoSlide();
        });
      });

      // Pause auto-slide on hover
      heroSlider.addEventListener('mouseenter', stopAutoSlide);
      heroSlider.addEventListener('mouseleave', startAutoSlide);

      // Touch Swipe Support
      let touchStartX = 0;
      let touchEndX = 0;

      heroSlider.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      heroSlider.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        if (touchStartX - touchEndX > 40) {
          nextSlide();
          startAutoSlide();
        } else if (touchEndX - touchStartX > 40) {
          prevSlide();
          startAutoSlide();
        }
      }, { passive: true });

      startAutoSlide();
    }
  }
});

// Global Modal Helpers
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

window.openModal = openModal;
window.closeModal = closeModal;
