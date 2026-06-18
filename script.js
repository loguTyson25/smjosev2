/* =========================================================
   MJ MECHANICAL — SCRIPT.JS
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Apply WhatsApp number from config.js ---------- */
  if (typeof WHATSAPP_NUMBER !== 'undefined') {
    document.querySelectorAll('.float-whatsapp').forEach(function (el) {
      el.href = 'https://wa.me/' + WHATSAPP_NUMBER;
    });
  }

  /* ---------- Preloader ---------- */
  var preloader = document.getElementById('preloader');
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (preloader) preloader.classList.add('loaded');
    }, 300);
  });
  // Fallback in case load event already fired / takes too long
  setTimeout(function () {
    if (preloader) preloader.classList.add('loaded');
  }, 2500);

  /* ---------- Sticky navbar shrink on scroll ---------- */
  var mainNav = document.getElementById('mainNav');
  function handleNavScroll () {
    if (!mainNav) return;
    if (window.scrollY > 60) {
      mainNav.classList.add('scrolled');
    } else {
      mainNav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll);
  handleNavScroll();

  /* ---------- Mobile menu toggle (custom hamburger animation) ---------- */
  var navToggleBtn = document.getElementById('navToggleBtn');
  var navMenu = document.getElementById('navMenu');
  if (navToggleBtn && navMenu) {
    navToggleBtn.addEventListener('click', function () {
      navToggleBtn.classList.toggle('open');
    });
    // Close mobile menu after clicking a link
    navMenu.querySelectorAll('.nav-link, .dropdown-item').forEach(function (link) {
      link.addEventListener('click', function () {
        if (navMenu.classList.contains('show') && window.innerWidth < 992) {
          var bsCollapse = bootstrap.Collapse.getOrCreateInstance(navMenu);
          bsCollapse.hide();
        }
      });
    });
  }

  /* ---------- Smooth scroll with sticky-header offset ---------- */
  var headerOffset = function () {
    return (mainNav ? mainNav.offsetHeight : 0) + 46; // + top bar height approx
  };

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId.length > 1) {
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          var top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset();
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---------- Scroll reveal animations ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var delay = entry.target.getAttribute('data-reveal-delay') || 0;
        setTimeout(function () {
          entry.target.classList.add('revealed');
        }, parseInt(delay, 10));
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(function (el) { revealObserver.observe(el); });

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll('.counter');
  function animateCounter (el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    var current = 0;
    var duration = 1400;
    var stepTime = 16;
    var steps = duration / stepTime;
    var increment = target / steps;

    var timer = setInterval(function () {
      current += increment;
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current);
      }
    }, stepTime);
  }
  var counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(function (c) { counterObserver.observe(c); });

  /* ---------- Testimonial slider ---------- */
  var track = document.getElementById('testimonialTrack');
  var slides = track ? track.querySelectorAll('.testimonial-slide') : [];
  var dotsWrap = document.getElementById('testimonialDots');
  var tIndex = 0;
  var tInterval;

  if (track && slides.length) {
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 't-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to review ' + (i + 1));
      dot.addEventListener('click', function () { goToSlide(i); });
      dotsWrap.appendChild(dot);
    });

    function updateDots () {
      dotsWrap.querySelectorAll('.t-dot').forEach(function (d, i) {
        d.classList.toggle('active', i === tIndex);
      });
    }

    function goToSlide (i) {
      tIndex = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (tIndex * 100) + '%)';
      updateDots();
    }

    function nextSlide () { goToSlide(tIndex + 1); }
    function prevSlide () { goToSlide(tIndex - 1); }

    document.getElementById('tNext').addEventListener('click', function () {
      nextSlide(); restartAutoplay();
    });
    document.getElementById('tPrev').addEventListener('click', function () {
      prevSlide(); restartAutoplay();
    });

    function startAutoplay () { tInterval = setInterval(nextSlide, 5000); }
    function restartAutoplay () { clearInterval(tInterval); startAutoplay(); }

    var sliderWrap = document.querySelector('.testimonial-slider');
    sliderWrap.addEventListener('mouseenter', function () { clearInterval(tInterval); });
    sliderWrap.addEventListener('mouseleave', startAutoplay);

    startAutoplay();
  }

  /* ---------- Locations tab + map switch ---------- */
  var locTabs = document.querySelectorAll('.loc-tab');
  var locMap = document.getElementById('locMap');
  var locAddress = document.getElementById('locAddress');

  var locations = {
    south: {
      query: '123 Cascade Road, South Hobart TAS 7004',
      address: '<i class="fa-solid fa-location-dot"></i> 123 Cascade Road, South Hobart TAS 7004'
    },
    rokeby: {
      query: 'Rokeby TAS 7019',
      address: '<i class="fa-solid fa-location-dot"></i> Rokeby Branch, Rokeby TAS 7019'
    }
  };

  locTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      locTabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      var key = tab.getAttribute('data-loc');
      var loc = locations[key];
      if (loc && locMap) {
        locMap.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(loc.query) + '&t=&z=14&ie=UTF8&iwloc=&output=embed';
      }
      if (loc && locAddress) {
        locAddress.innerHTML = loc.address;
      }
    });
  });

  /* ---------- Gallery lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImage = document.getElementById('lbImage');
  var lbCaption = document.getElementById('lbCaption');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var galleryLinks = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  var lbIndex = 0;

  function openLightbox (index) {
    lbIndex = index;
    var link = galleryLinks[lbIndex];
    lbImage.src = link.getAttribute('href');
    lbImage.alt = link.querySelector('img') ? link.querySelector('img').alt : '';
    lbCaption.textContent = link.getAttribute('data-caption') || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox () {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  function showNext () { openLightbox((lbIndex + 1) % galleryLinks.length); }
  function showPrev () { openLightbox((lbIndex - 1 + galleryLinks.length) % galleryLinks.length); }

  galleryLinks.forEach(function (link, i) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      openLightbox(i);
    });
  });
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbNext) lbNext.addEventListener('click', showNext);
  if (lbPrev) lbPrev.addEventListener('click', showPrev);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  });

  /* ---------- Back to top button ---------- */
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) backToTop.classList.add('show');
      else backToTop.classList.remove('show');
    });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

});
