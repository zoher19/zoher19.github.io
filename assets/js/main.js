/* ==========================================================================
   ZOMEN — Site behavior
   ========================================================================== */

(function () {
  'use strict';

  var config = window.ZOMEN_CONFIG;

  /* ---------- Instagram links + stats from config ---------- */
  function applyConfig() {
    if (!config) return;

    document.querySelectorAll('.js-instagram-link').forEach(function (link) {
      link.href = config.instagramLink;
    });

    document.querySelectorAll('[data-stat]').forEach(function (el) {
      var key = el.getAttribute('data-stat');
      if (config.stats[key]) {
        el.textContent = config.stats[key];
      }
    });

    renderPrices();
    renderPractice();
    renderCourseFacts();
  }

  /* ---------- Prices from config ----------
     Markup: [data-price="<slug>"] containing [data-offer-badge], [data-offer-old],
     [data-price-jd], [data-price-usd], [data-offer-discount]. The HTML ships with the original price and
     the badge/old price hidden, so an expired offer price is never shown. */
  function renderPrices() {
    document.querySelectorAll('[data-price]').forEach(function (el) {
      var price = config.getPrice(el.getAttribute('data-price'));
      if (!price) return;

      var badge = el.querySelector('[data-offer-badge]');
      var old = el.querySelector('[data-offer-old]');
      var jd = el.querySelector('[data-price-jd]');
      var usd = el.querySelector('[data-price-usd]');

      if (jd) jd.textContent = price.jd + ' JD';
      if (usd) usd.textContent = '≈ $' + price.usd;

      if (old) {
        old.textContent = price.oldJD + ' JD';
        old.hidden = !price.onOffer;
      }
      if (badge) {
        badge.textContent = config.getOfferBadgeText();
        badge.hidden = !price.onOffer;
      }

      var discount = el.querySelector('[data-offer-discount]');
      if (discount) {
        var percent = config.getDiscountPercent(el.getAttribute('data-price'));
        discount.textContent = 'خصم ' + percent + '%';
        discount.hidden = !price.onOffer || percent <= 0;
      }
    });
  }

  /* ---------- Course facts (hours / problems or tasks count) from config ----------
     Markup: [data-course="<slug>"] containing [data-course-hours],
     [data-course-count], [data-course-unit]. */
  function renderCourseFacts() {
    document.querySelectorAll('[data-course]').forEach(function (el) {
      var course = config.getCourse(el.getAttribute('data-course'));
      if (!course) return;

      el.querySelectorAll('[data-course-hours]').forEach(function (node) {
        if (course.hours) node.textContent = course.hours;
      });
      el.querySelectorAll('[data-course-count]').forEach(function (node) {
        if (course.count) node.textContent = course.count;
      });
      el.querySelectorAll('[data-course-unit]').forEach(function (node) {
        if (course.countUnit) node.textContent = course.countUnit;
      });
    });
  }

  /* ---------- Practice count (تتضمن الدورة) from config ---------- */
  function renderPractice() {
    document.querySelectorAll('[data-practice]').forEach(function (el) {
      var course = config.getCourse(el.getAttribute('data-practice'));
      if (!course || !course.practice) return;

      var value = el.querySelector('[data-practice-value]');
      var label = el.querySelector('[data-practice-label]');
      if (value) value.textContent = course.practice.value;
      if (label) label.textContent = course.practice.label;
    });
  }

  /* ---------- Mobile nav toggle ---------- */
  function initNavToggle() {
    var toggle = document.querySelector('.navbar__toggle');
    var menu = document.querySelector('.navbar__menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Course images (home cards + course hero) ----------
     Markup: <div class="course-media" data-course-image="<slug>" data-fallback="English name">
               <img src="..." width height alt>
             </div>
     The src ships in the HTML (so it loads early); config.js image.src is the source
     of truth and replaces it only if it differs. If the image fails, the frame shows
     a dark green block with the English course name (see .course-media.is-broken). */
  var SITE_ROOT = (function () {
    var script = document.currentScript || document.querySelector('script[src*="assets/js/main.js"]');
    var src = script ? script.getAttribute('src') : '';
    return src.replace(/assets\/js\/main\.js.*$/, '');
  })();

  function initCourseImages() {
    document.querySelectorAll('[data-course-image]').forEach(function (frame) {
      var img = frame.querySelector('img');
      if (!img) return;

      function markBroken() { frame.classList.add('is-broken'); }
      img.addEventListener('error', markBroken);
      if (img.complete && img.getAttribute('src') && img.naturalWidth === 0) markBroken();

      var course = config && config.getCourse(frame.getAttribute('data-course-image'));
      if (!course) return;
      if (course.nameEn) frame.setAttribute('data-fallback', course.nameEn);
      if (course.image && course.image.src) {
        var src = SITE_ROOT + course.image.src;
        if (img.getAttribute('src') !== src) {
          frame.classList.remove('is-broken');
          img.setAttribute('src', src);
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyConfig();
    initNavToggle();
    initReveal();
    initCourseImages();
  });
})();
