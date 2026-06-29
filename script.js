/**
 * DESIGN COLLECTIVE — script.js
 * Modules :
 *   1. Header sticky & transparent
 *   2. Burger / mobile menu
 *   3. Smooth scroll (for older browsers)
 *   4. Active nav link on scroll
 *   5. Scroll-reveal (IntersectionObserver)
 *   6. Testimonials slider (auto + manual)
 *   7. Back-to-top button
 *   8. Footer copyright year
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     1. HEADER – sticky background on scroll
  ───────────────────────────────────────────── */
  const header = document.getElementById('header');

  function updateHeader () {
    if (window.scrollY > 60) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader(); // run on load

  /* ─────────────────────────────────────────────
     2. BURGER / MOBILE MENU
  ───────────────────────────────────────────── */
  const burger      = document.getElementById('burger');
  const mobileMenu  = document.getElementById('mobileMenu');

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      const isOpen = burger.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', isOpen.toString());
      mobileMenu.classList.toggle('is-open', isOpen);
      mobileMenu.setAttribute('aria-hidden', (!isOpen).toString());
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a link is clicked
    mobileMenu.querySelectorAll('.mobile-menu__link').forEach(function (link) {
      link.addEventListener('click', function () {
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) {
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        burger.click();
        burger.focus();
      }
    });
  }

  /* ─────────────────────────────────────────────
     3. SMOOTH SCROLL (fallback for older browsers)
  ───────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        const offset = header ? header.offsetHeight : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ─────────────────────────────────────────────
     4. ACTIVE NAV LINK ON SCROLL
  ───────────────────────────────────────────── */
  const sections   = document.querySelectorAll('main section[id]');
  const navLinks   = document.querySelectorAll('.nav__link');

  function updateActiveLink () {
    let current = '';
    sections.forEach(function (section) {
      const top = section.offsetTop - (header ? header.offsetHeight + 80 : 80);
      if (window.scrollY >= top) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });

  /* ─────────────────────────────────────────────
     5. SCROLL REVEAL (IntersectionObserver)
  ───────────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show all
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ─────────────────────────────────────────────
     6. TESTIMONIALS SLIDER
  ───────────────────────────────────────────── */
  const track      = document.getElementById('testimonialsTrack');
  const prevBtn    = document.getElementById('prevBtn');
  const nextBtn    = document.getElementById('nextBtn');
  const dotsWrap   = document.getElementById('testimonialDots');

  if (track && prevBtn && nextBtn) {
    const cards       = Array.from(track.querySelectorAll('.testimonial-card'));
    let currentIndex  = 0;
    let autoTimer     = null;
    let itemsVisible  = getItemsVisible();

    /** How many cards are visible at once based on viewport */
    function getItemsVisible () {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    /** Total number of "pages" */
    function totalPages () {
      return Math.ceil(cards.length / getItemsVisible());
    }

    /** Build dot buttons */
    function buildDots () {
      dotsWrap.innerHTML = '';
      const pages = totalPages();
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement('button');
        dot.className = 'testimonials__dot' + (i === currentIndex ? ' is-active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', 'Témoignage page ' + (i + 1));
        dot.setAttribute('aria-selected', (i === currentIndex).toString());
        dot.addEventListener('click', function () {
          goTo(i);
          resetAuto();
        });
        dotsWrap.appendChild(dot);
      }
    }

    /** Update dot states */
    function updateDots () {
      const dots = dotsWrap.querySelectorAll('.testimonials__dot');
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === currentIndex);
        dot.setAttribute('aria-selected', (i === currentIndex).toString());
      });
    }

    /** Move to page index */
    function goTo (index) {
      const pages = totalPages();
      // Clamp
      currentIndex = Math.max(0, Math.min(index, pages - 1));

      const visible  = getItemsVisible();
      const cardW    = cards[0].offsetWidth;
      const gap      = 28;
      const offset   = currentIndex * visible * (cardW + gap);

      track.style.transform = 'translateX(-' + offset + 'px)';
      updateDots();
    }

    /** Auto-advance */
    function startAuto () {
      autoTimer = setInterval(function () {
        const pages = totalPages();
        goTo((currentIndex + 1) % pages);
      }, 5000);
    }

    function resetAuto () {
      clearInterval(autoTimer);
      startAuto();
    }

    /** Arrow buttons */
    prevBtn.addEventListener('click', function () {
      const pages = totalPages();
      goTo((currentIndex - 1 + pages) % pages);
      resetAuto();
    });

    nextBtn.addEventListener('click', function () {
      const pages = totalPages();
      goTo((currentIndex + 1) % pages);
      resetAuto();
    });

    /** Touch / swipe support */
    let touchStartX = 0;
    let touchEndX   = 0;

    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 48) {
        if (diff > 0) {
          // swipe left → next
          const pages = totalPages();
          goTo((currentIndex + 1) % pages);
        } else {
          // swipe right → prev
          const pages = totalPages();
          goTo((currentIndex - 1 + pages) % pages);
        }
        resetAuto();
      }
    }, { passive: true });

    /** Keyboard navigation */
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        prevBtn.click();
      } else if (e.key === 'ArrowRight') {
        nextBtn.click();
      }
    });

    /** Pause on hover */
    track.closest('.testimonials__slider').addEventListener('mouseenter', function () {
      clearInterval(autoTimer);
    });

    track.closest('.testimonials__slider').addEventListener('mouseleave', startAuto);

    /** Handle resize */
    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        // Reset to page 0 after resize to avoid mis-alignment
        currentIndex = 0;
        buildDots();
        goTo(0);
      }, 250);
    });

    // Init
    buildDots();
    goTo(0);
    startAuto();
  }

  /* ─────────────────────────────────────────────
     7. BACK TO TOP BUTTON
  ───────────────────────────────────────────── */
  const backToTop = document.getElementById('backToTop');

  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        backToTop.classList.add('is-visible');
      } else {
        backToTop.classList.remove('is-visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ─────────────────────────────────────────────
     8. COPYRIGHT YEAR
  ───────────────────────────────────────────── */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

})();
