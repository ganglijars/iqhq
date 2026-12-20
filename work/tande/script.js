/* ═══════════════════════════════════════════════════
   TANDE.VISUALS — JavaScript
   Lightbox, Filters, Scroll Effects, Reviews, Menu
   ═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── DOM References ──
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const contactForm = document.getElementById('contactForm');

  let currentImageIndex = 0;
  let visibleItems = [...galleryItems];
  let lastScrollY = 0;
  let ticking = false;

  // ═══════════════════════════════════════════════════
  // HEADER — Scroll hide/show + background change
  // ═══════════════════════════════════════════════════
  function handleScroll() {
    const scrollY = window.scrollY;

    // Add scrolled class for background
    if (scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Hide header on scroll down, show on scroll up
    if (scrollY > lastScrollY && scrollY > 200) {
      header.classList.add('hidden');
    } else {
      header.classList.remove('hidden');
    }

    lastScrollY = scrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(handleScroll);
      ticking = true;
    }
  }, { passive: true });

  // ═══════════════════════════════════════════════════
  // ACTIVE NAV LINK — highlight based on scroll position
  // ═══════════════════════════════════════════════════
  const sections = document.querySelectorAll('section[id]');

  function updateActiveNav() {
    const scrollPos = window.scrollY + 150;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', () => {
    requestAnimationFrame(updateActiveNav);
  }, { passive: true });

  // ═══════════════════════════════════════════════════
  // MOBILE MENU
  // ═══════════════════════════════════════════════════
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('open');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // ═══════════════════════════════════════════════════
  // GALLERY FILTERS
  // ═══════════════════════════════════════════════════
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      galleryItems.forEach(item => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('hidden');
          item.style.animation = 'fadeUp 0.5s ease forwards';
        } else {
          item.classList.add('hidden');
          item.style.animation = '';
        }
      });

      // Update visible items for lightbox navigation
      visibleItems = [...galleryItems].filter(item => !item.classList.contains('hidden'));
    });
  });

  // ═══════════════════════════════════════════════════
  // LIGHTBOX
  // ═══════════════════════════════════════════════════
  function openLightbox(index) {
    currentImageIndex = index;
    const item = visibleItems[index];
    const img = item.querySelector('img');
    const title = item.querySelector('.gallery-item-title');

    lightboxImg.src = img.src.replace('w=800', 'w=1600');
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title ? title.textContent : '';

    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function navigateLightbox(direction) {
    currentImageIndex = (currentImageIndex + direction + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentImageIndex];
    const img = item.querySelector('img');
    const title = item.querySelector('.gallery-item-title');

    lightboxImg.style.opacity = '0';
    lightboxImg.style.transform = 'scale(0.95)';

    setTimeout(() => {
      lightboxImg.src = img.src.replace('w=800', 'w=1600');
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = title ? title.textContent : '';
      lightboxImg.style.opacity = '1';
      lightboxImg.style.transform = 'scale(1)';
    }, 200);
  }

  // Gallery item click
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const index = visibleItems.indexOf(item);
      if (index !== -1) openLightbox(index);
    });
  });

  // Lightbox controls
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  lightboxNext.addEventListener('click', () => navigateLightbox(1));

  // Close on backdrop click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;

    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        navigateLightbox(-1);
        break;
      case 'ArrowRight':
        navigateLightbox(1);
        break;
    }
  });

  // ═══════════════════════════════════════════════════
  // REVIEWS MARQUEE — Clone cards for infinite scroll
  // ═══════════════════════════════════════════════════
  document.querySelectorAll('.reviews-track').forEach(track => {
    const cards = [...track.children];
    cards.forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  });

  // ═══════════════════════════════════════════════════
  // SCROLL REVEAL ANIMATIONS
  // ═══════════════════════════════════════════════════
  const revealElements = document.querySelectorAll(
    '.section-header, .gallery-item, .about-image, .about-content, .service-card, .contact-info, .contact-form, .teodora-portrait, .teodora-content, .teodora-work-item'
  );

  revealElements.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ═══════════════════════════════════════════════════
  // STAT COUNTER ANIMATION
  // ═══════════════════════════════════════════════════
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 2000;
    const start = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target;
      }
    }

    requestAnimationFrame(update);
  }

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => statObserver.observe(el));

  // ═══════════════════════════════════════════════════
  // CONTACT FORM — Real API submission
  // ═══════════════════════════════════════════════════
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = contactForm.querySelector('.btn');
    const originalText = btn.textContent;

    // Gather form data
    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      service: document.getElementById('service').value,
      message: document.getElementById('message').value,
    };

    // Show loading state
    btn.textContent = 'Sending...';
    btn.style.opacity = '0.7';
    btn.disabled = true;

    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Success
        btn.textContent = '✓ Message Sent!';
        btn.style.opacity = '1';
        btn.style.background = 'linear-gradient(135deg, #34d399, #059669)';
        contactForm.reset();
      } else {
        // Validation or server error
        btn.textContent = result.error || 'Something went wrong';
        btn.style.opacity = '1';
        btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
      }
    } catch (err) {
      // Network error
      btn.textContent = 'Connection error — try again';
      btn.style.opacity = '1';
      btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    }

    // Reset button after 3 seconds
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.disabled = false;
    }, 3500);
  });

});
