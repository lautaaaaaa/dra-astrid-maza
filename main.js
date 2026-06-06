/* ============================================================
   DRA. ASTRID MAZA — main.js v20260605
   IIFE pattern — no ES modules, no imports
   ============================================================ */
(function () {
  'use strict';

  /* ── Safe wrapper: one failing init won't break the rest ─── */
  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn('[' + name + ']', e); }
  }

  /* ═══════════════════════════════════════════════════════════
     NAV: sticky scroll class + mobile hamburger
  ═══════════════════════════════════════════════════════════ */
  function initNav() {
    var nav    = document.getElementById('nav');
    var burger = nav && nav.querySelector('.nav-hamburger');
    var mobile = document.getElementById('nav-mobile');
    if (!nav) return;

    /* Scroll class */
    function onScroll() {
      nav.classList.toggle('is-scrolled', window.scrollY > 30);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Hamburger */
    if (burger && mobile) {
      burger.addEventListener('click', function () {
        var open = burger.classList.toggle('is-open');
        mobile.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', open);
        mobile.setAttribute('aria-hidden', !open);
      });
      /* Close on mobile link click */
      mobile.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          burger.classList.remove('is-open');
          mobile.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
          mobile.setAttribute('aria-hidden', 'true');
        });
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════
     SMOOTH SCROLL: anchor clicks with nav offset
  ═══════════════════════════════════════════════════════════ */
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navOffset = 80;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - navOffset,
        behavior: 'smooth'
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════
     REVEAL: IntersectionObserver + stagger delays + 6s safety
  ═══════════════════════════════════════════════════════════ */
  function initReveal() {
    var elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    /* Apply stagger delays from data-delay attribute */
    elements.forEach(function (el) {
      var delay = el.dataset.delay;
      if (delay) {
        el.style.transitionDelay = parseInt(delay, 10) + 'ms';
      }
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -2% 0px' });

    elements.forEach(function (el) { io.observe(el); });

    /* Safety net: at 6s, force-reveal anything still hidden in viewport */
    setTimeout(function () {
      elements.forEach(function (el) {
        if (!el.classList.contains('is-visible') &&
            el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add('is-visible');
        }
      });
    }, 6000);
  }

  /* ═══════════════════════════════════════════════════════════
     COUNTERS: count-up animation when trust strip enters view
  ═══════════════════════════════════════════════════════════ */
  function initCounters() {
    var counters = document.querySelectorAll('.trust-num[data-count]');
    if (!counters.length) return;

    var animated = false;

    function formatNum(n) {
      if (n >= 1000) return n.toLocaleString('es-MX');
      return n.toString();
    }

    function animate() {
      if (animated) return;
      animated = true;
      counters.forEach(function (el) {
        var target  = parseInt(el.dataset.count, 10);
        var suffix  = el.dataset.suffix || '';
        var duration = 1800;
        var start    = performance.now();
        function step(now) {
          var progress = Math.min((now - start) / duration, 1);
          /* Ease-out cubic */
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = formatNum(Math.round(eased * target)) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }

    var strip = document.querySelector('.trust-strip');
    if (!strip) return;
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { animate(); io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(strip);
  }

  /* ═══════════════════════════════════════════════════════════
     BEFORE / AFTER SLIDERS — handles all .ba-container elements
  ═══════════════════════════════════════════════════════════ */
  function initBeforeAfter() {
    var containers = document.querySelectorAll('.ba-container');
    if (!containers.length) return;

    containers.forEach(function (container) {
      var afterEl = container.querySelector('.ba-after');
      var handle  = container.querySelector('.ba-handle');
      if (!afterEl || !handle) return;

      var dragging = false;

      function setPosition(x) {
        var rect = container.getBoundingClientRect();
        var pct = Math.max(2, Math.min(98, ((x - rect.left) / rect.width) * 100));
        afterEl.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
        handle.style.left = pct + '%';
      }

      container.addEventListener('mousedown', function (e) {
        dragging = true;
        setPosition(e.clientX);
        e.preventDefault();
      });
      document.addEventListener('mousemove', function (e) {
        if (dragging) setPosition(e.clientX);
      });
      document.addEventListener('mouseup', function () { dragging = false; });

      container.addEventListener('touchstart', function (e) {
        dragging = true;
        setPosition(e.touches[0].clientX);
      }, { passive: true });
      document.addEventListener('touchmove', function (e) {
        if (dragging) setPosition(e.touches[0].clientX);
      }, { passive: true });
      document.addEventListener('touchend', function () { dragging = false; });

      /* Initial position */
      afterEl.style.clipPath = 'inset(0 0 0 50%)';
      handle.style.left = '50%';
    });
  }

  /* ═══════════════════════════════════════════════════════════
     BOOKING CALENDAR (simulated)
  ═══════════════════════════════════════════════════════════ */
  function initBookingCalendar() {
    var daysGrid  = document.getElementById('bk-days');
    var slotsEl   = document.getElementById('bk-slots');
    var formWrap  = document.getElementById('bk-form-wrap');
    var successEl = document.getElementById('bk-success');
    var monthLabel= document.getElementById('bk-month-label');
    var prevBtn   = document.getElementById('bk-prev');
    var nextBtn   = document.getElementById('bk-next');
    if (!daysGrid) return;

    var months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    var now   = new Date();
    var viewYear  = now.getFullYear();
    var viewMonth = now.getMonth();

    function getWeekends(year, month) {
      var blocked = [];
      var days = new Date(year, month + 1, 0).getDate();
      for (var d = 1; d <= days; d++) {
        var dow = new Date(year, month, d).getDay();
        if (dow === 0 || dow === 6) blocked.push(d);
      }
      return blocked;
    }

    function renderMonth(year, month) {
      var today       = new Date();
      var daysInMonth = new Date(year, month + 1, 0).getDate();
      var firstDay    = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0
      var blocked     = getWeekends(year, month);

      if (monthLabel) monthLabel.textContent = months[month] + ' ' + year;
      if (prevBtn)    prevBtn.disabled = (year === today.getFullYear() && month === today.getMonth());
      if (nextBtn)    nextBtn.disabled = (year === today.getFullYear() && month === today.getMonth() + 2);

      var html = '';
      for (var i = 0; i < firstDay; i++) {
        html += '<span class="booking-day booking-day--empty"></span>';
      }
      for (var d = 1; d <= daysInMonth; d++) {
        var isPast    = (year < today.getFullYear()) ||
                        (year === today.getFullYear() && month < today.getMonth()) ||
                        (year === today.getFullYear() && month === today.getMonth() && d < today.getDate());
        var isBlocked = blocked.indexOf(d) !== -1;
        var isToday   = (year === today.getFullYear() && month === today.getMonth() && d === today.getDate());
        var cls = 'booking-day';
        if (isPast || isBlocked) cls += ' booking-day--off';
        else                     cls += ' booking-day--avail';
        if (isToday) cls += ' booking-day--today';
        var label = (isPast || isBlocked) ? d + ' (no disponible)' : d + ' de ' + months[month];
        html += '<button class="' + cls + '"' +
                (isPast || isBlocked ? ' disabled' : '') +
                ' aria-label="' + label + '" data-day="' + d + '">' + d + '</button>';
      }
      daysGrid.innerHTML = html;

      /* Reset slots/form on re-render */
      if (slotsEl)  slotsEl.hidden = true;
      if (formWrap) formWrap.hidden = true;
    }

    renderMonth(viewYear, viewMonth);

    /* Navigate months */
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        viewMonth--;
        if (viewMonth < 0) { viewMonth = 11; viewYear--; }
        renderMonth(viewYear, viewMonth);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        viewMonth++;
        if (viewMonth > 11) { viewMonth = 0; viewYear++; }
        renderMonth(viewYear, viewMonth);
      });
    }

    /* Day click → show slots */
    daysGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.booking-day--avail:not([disabled])');
      if (!btn) return;
      daysGrid.querySelectorAll('.booking-day--selected').forEach(function (el) {
        el.classList.remove('booking-day--selected');
      });
      btn.classList.add('booking-day--selected');
      if (slotsEl)  { slotsEl.hidden  = false; }
      if (formWrap) { formWrap.hidden = false; }
      if (slotsEl)  slotsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    /* Slot selection */
    if (slotsEl) {
      slotsEl.addEventListener('click', function (e) {
        var slot = e.target.closest('.slot:not([disabled])');
        if (!slot) return;
        slotsEl.querySelectorAll('.slot--selected').forEach(function (el) {
          el.classList.remove('slot--selected');
        });
        slot.classList.add('slot--selected');
      });
    }

    /* Form submit → success (simulated) */
    var form = document.getElementById('bk-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = form.querySelector('button[type="submit"]');
        if (btn) { btn.textContent = 'Enviando…'; btn.disabled = true; }
        setTimeout(function () {
          if (formWrap)  formWrap.hidden  = true;
          if (slotsEl)   slotsEl.hidden   = true;
          if (successEl) successEl.hidden = false;
        }, 900);
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════
     GSAP SCROLL ANIMATIONS (if GSAP loaded)
  ═══════════════════════════════════════════════════════════ */
  function initGSAP() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    /* Doctor section parallax on photo */
    var doctorPhoto = document.querySelector('.doctor-photo');
    if (doctorPhoto) {
      gsap.to(doctorPhoto, {
        yPercent: -6,
        ease: 'none',
        scrollTrigger: {
          trigger: '.doctor',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        }
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════
     BOOT
  ═══════════════════════════════════════════════════════════ */
  function boot() {
    safe(initNav,            'initNav');
    safe(initSmoothScroll,   'initSmoothScroll');
    safe(initReveal,         'initReveal');
    safe(initCounters,       'initCounters');
    safe(initBeforeAfter,    'initBeforeAfter');
    safe(initBookingCalendar,'initBookingCalendar');
    safe(initGSAP,           'initGSAP');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
