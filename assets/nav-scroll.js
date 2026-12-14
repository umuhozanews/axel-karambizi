/**
 * Axel Karambizi — Navigation Scroll, 3D Roll, Mobile Menu Toggle & Green Pointer Engine
 * Matches Axel Karambizi Portfolio interactive specs:
 * 1. Mobile menu toggle with hamburger (=) to close (✕) animation & full dropdown overlay
 * 2. Desktop scroll states (menu at top, status pill when scrolled, expand on hover)
 * 3. 3D cube rolling flip on menu links
 * 4. Smooth green trailing cursor follower with hover-target scaling and glow
 */
(function () {
  'use strict';

  function initNavScroll() {
    var navs = document.querySelectorAll('nav.framer-z7I7P');
    if (!navs.length) {
      navs = document.querySelectorAll('nav');
    }
    if (!navs.length) return;

    var THRESHOLD = 60;

    // 0. Backfill the menu links on nav variants exported without them.
    //    /about/ ships a phone variant whose nav has the toggle button but no
    //    link list, so tapping the hamburger opened an empty panel.
    var LINK_HOST = '.framer-gs57e9';
    var donor = null;
    navs.forEach(function (nav) {
      var host = nav.querySelector(LINK_HOST);
      if (!donor && host && host.querySelector('a[href]')) donor = host;
    });
    if (donor) {
      navs.forEach(function (nav) {
        if (nav.querySelector(LINK_HOST + ' a[href]')) return;
        var empty = nav.querySelector(LINK_HOST);
        if (empty) empty.remove();
        var pill = nav.querySelector('.framer-brfihp');
        var clone = donor.cloneNode(true);
        if (pill) pill.insertAdjacentElement('afterend', clone);
        else nav.insertBefore(clone, nav.firstChild);
      });
    }

    // 1. Initialize Mobile Toggle Button for every Nav
    navs.forEach(function (nav) {
      var brfihp = nav.querySelector('.framer-brfihp');
      if (brfihp) {
        var tb = brfihp.querySelector('.framer-180qzzk');
        if (!tb) {
          tb = document.createElement('div');
          tb.className = 'framer-180qzzk';
          tb.setAttribute('data-framer-name', 'Toggle Button');
          tb.setAttribute('tabindex', '0');
          tb.setAttribute('role', 'button');
          tb.setAttribute('aria-label', 'Toggle navigation menu');
          tb.innerHTML = '<div class="framer-1ddt0if" data-framer-name="Line / Top"></div><div class="framer-nk32ao" data-framer-name="Line / Bottom"></div>';
          brfihp.appendChild(tb);
        }

        // Toggle Click Listener
        tb.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var isOpen = nav.classList.toggle('mobile-nav-open');
          if (isOpen) {
            nav.setAttribute('data-framer-name', 'Tablet & Phone / Open');
          } else {
            nav.setAttribute('data-framer-name', 'Tablet & Phone / Closed');
          }
        });
      }

      // Nav Links Click Listener: close mobile menu upon navigation
      var allLinks = nav.querySelectorAll('a, .framer-xFpDQ, .framer-gBieo');
      allLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          if (nav.classList.contains('mobile-nav-open')) {
            nav.classList.remove('mobile-nav-open');
            nav.setAttribute('data-framer-name', 'Tablet & Phone / Closed');
          }
        });
      });
    });

    // Close mobile menu on click outside
    document.addEventListener('click', function (e) {
      navs.forEach(function (nav) {
        if (nav.classList.contains('mobile-nav-open') && !nav.contains(e.target)) {
          nav.classList.remove('mobile-nav-open');
          nav.setAttribute('data-framer-name', 'Tablet & Phone / Closed');
        }
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        navs.forEach(function (nav) {
          if (nav.classList.contains('mobile-nav-open')) {
            nav.classList.remove('mobile-nav-open');
            nav.setAttribute('data-framer-name', 'Tablet & Phone / Closed');
          }
        });
      }
    });

    // Desktop scroll-collapse handler
    function onScroll() {
      // On mobile / tablet (< 810px), keep mobile layout and don't apply desktop classes
      if (window.innerWidth < 810) {
        navs.forEach(function (nav) {
          nav.classList.remove('nav-scrolled');
          nav.classList.remove('nav-at-top');
        });
        return;
      }

      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      navs.forEach(function (nav) {
        if (scrollY >= THRESHOLD) {
          if (!nav.classList.contains('nav-scrolled')) {
            nav.classList.add('nav-scrolled');
            nav.classList.remove('nav-at-top');
          }
        } else {
          if (!nav.classList.contains('nav-at-top')) {
            nav.classList.add('nav-at-top');
            nav.classList.remove('nav-scrolled');
          }
        }
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    // 3D Rolling Hover listeners for nav link elements (Desktop)
    navs.forEach(function (nav) {
      var links = nav.querySelectorAll('.framer-xFpDQ, .framer-gBieo');
      links.forEach(function (link) {
        link.addEventListener('mouseenter', function () {
          link.classList.add('hover');
        });
        link.addEventListener('mouseleave', function () {
          link.classList.remove('hover');
        });
      });
    });
  }

  function initGreenPointer() {
    // Only enable on pointer-fine desktop devices
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    var cursor = document.querySelector('.framer-SsumL');
    if (!cursor) {
      cursor = document.createElement('div');
      cursor.className = 'framer-SsumL framer-pointer-events-none';
      document.body.appendChild(cursor);
    }

    var mouseX = -100;
    var mouseY = -100;
    var currentX = -100;
    var currentY = -100;
    var isVisible = false;
    var isHovering = false;

    // Direct cursor styling guarantee
    cursor.style.opacity = '0';
    cursor.style.pointerEvents = 'none';

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        cursor.style.opacity = '1';
        currentX = mouseX;
        currentY = mouseY;
      }

      // Check if hovering over clickable element
      var target = e.target;
      var clickable = target && (
        target.closest('a') ||
        target.closest('button') ||
        target.closest('input') ||
        target.closest('textarea') ||
        target.closest('select') ||
        target.closest('[role="button"]') ||
        target.closest('.framer-gBieo') ||
        target.closest('.framer-xFpDQ') ||
        target.closest('.framer-180qzzk') ||
        target.closest('.framer-1fin31n-container') ||
        target.closest('.framer-1978dwj-container')
      );

      if (clickable && !isHovering) {
        isHovering = true;
        cursor.classList.add('cursor-hover');
      } else if (!clickable && isHovering) {
        isHovering = false;
        cursor.classList.remove('cursor-hover');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      isVisible = false;
      cursor.style.opacity = '0';
      cursor.classList.remove('cursor-hover');
      isHovering = false;
    });

    document.addEventListener('mouseenter', function () {
      if (mouseX >= 0 && mouseY >= 0) {
        isVisible = true;
        cursor.style.opacity = '1';
      }
    });

    // Smooth LERP animation loop (matches Framer spring physics)
    function renderLoop() {
      if (isVisible) {
        var ease = 0.22;
        currentX += (mouseX - currentX) * ease;
        currentY += (mouseY - currentY) * ease;
        cursor.style.transform = 'translate3d(' + currentX.toFixed(2) + 'px, ' + currentY.toFixed(2) + 'px, 0)';
      }
      requestAnimationFrame(renderLoop);
    }
    requestAnimationFrame(renderLoop);
  }

  function initProjectRouteGuards() {
    // 1. Immediate path guard
    var p = window.location.pathname.toLowerCase();
    if (p.includes('pantone') || p.includes('vistahaven')) {
      window.location.replace('/projects/');
      return;
    } else if (p.includes('summer-vibes')) {
      window.location.replace('https://risevana-foundation.vercel.app/');
      return;
    } else if (p.includes('coral-spiral')) {
      window.location.replace('https://www.libblio.com/');
      return;
    } else if (p.includes('shopease')) {
      window.location.replace('https://www.yupinitiative.com/');
      return;
    } else if (p.includes('black-geometric')) {
      window.location.replace('https://www.atomiq.rw/');
      return;
    }

    // 2. Click interception in capture phase to prevent Framer router from hydrating demo templates
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;
      var href = (link.getAttribute('href') || '').toLowerCase();
      if (!href) return;

      if (href.includes('pantone') || href.includes('vistahaven')) {
        e.preventDefault();
        e.stopPropagation();
        window.location.href = '/projects/';
      } else if (href.includes('summer-vibes') || (href.includes('projects') && href.includes('risevana'))) {
        e.preventDefault();
        e.stopPropagation();
        window.open('https://risevana-foundation.vercel.app/', '_blank', 'noopener,noreferrer');
      } else if (href.includes('coral-spiral') || (href.includes('projects') && href.includes('libblio'))) {
        e.preventDefault();
        e.stopPropagation();
        window.open('https://www.libblio.com/', '_blank', 'noopener,noreferrer');
      } else if (href.includes('shopease') || (href.includes('projects') && href.includes('youth'))) {
        e.preventDefault();
        e.stopPropagation();
        window.open('https://www.yupinitiative.com/', '_blank', 'noopener,noreferrer');
      } else if (href.includes('black-geometric') || (href.includes('projects') && href.includes('atomiq'))) {
        e.preventDefault();
        e.stopPropagation();
        window.open('https://www.atomiq.rw/', '_blank', 'noopener,noreferrer');
      }
    }, true);
  }

  function initAnchorSmoothScroll() {
    // Intercept clicks on "My Story" or any anchor pointing to #contact
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;
      var text = (link.textContent || '').trim().toLowerCase();
      var href = (link.getAttribute('href') || '').toLowerCase();

      if (text === 'my story') {
        e.preventDefault();
        e.stopPropagation();
        var isRoot = window.location.pathname === '/' || window.location.pathname.endsWith('/index.html') && !window.location.pathname.includes('/', 1);
        window.location.href = isRoot ? './about/' : '../about/';
        return;
      }

      if (href === '#contact' || href === './#contact' || href.endsWith('/#contact')) {
        var contactEl = document.getElementById('contact');
        if (contactEl) {
          e.preventDefault();
          e.stopPropagation();
          contactEl.scrollIntoView({ behavior: 'smooth' });
          if (window.history && window.history.pushState) {
            window.history.pushState(null, null, '#contact');
          } else {
            window.location.hash = '#contact';
          }
        }
      }
    }, true);
  }

  function initMobileProjectAnimations() {
    if (!window.matchMedia('(max-width: 809.98px)').matches) return;
    if (!window.IntersectionObserver) return;

    window.addEventListener('load', function () {
      var cards = document.querySelectorAll('[data-framer-name^="Featured Project - "]');
      if (!cards.length) return;

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('mobile-in');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });

      // Brief delay to let Framer hydration settle, then hide off-screen cards
      setTimeout(function () {
        cards.forEach(function (card, i) {
          var rect = card.getBoundingClientRect();
          if (rect.top > window.innerHeight * 0.9) {
            card.style.opacity = '0';
            card.style.transform = 'translateY(60px)';
            card.style.transitionDelay = (i * 0.08) + 's';
            observer.observe(card);
          } else {
            card.classList.add('mobile-in');
          }
        });
      }, 700);
    });
  }

  // Run route guards immediately
  initProjectRouteGuards();
  initAnchorSmoothScroll();
  initMobileProjectAnimations();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initNavScroll();
      initGreenPointer();
    });
  } else {
    initNavScroll();
    initGreenPointer();
  }
})();
