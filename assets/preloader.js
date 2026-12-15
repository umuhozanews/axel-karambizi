/**
 * Axel Karambizi — decrypt-style preloader.
 *
 * Covers the page on the first view of a session and scrambles "AXEL KARAMBIZI"
 * into place one letter at a time before fading out. Everything is injected from
 * here, so if this script never runs the visitor simply gets the page with no
 * cover rather than a screen they cannot dismiss.
 */
(function () {
  'use strict';

  var TEXT = 'AXEL KARAMBIZI';
  // scramble using only the name's own letters: every cell is sized to its
  // final glyph, so borrowing from a wider alphabet makes the cipher spill
  // over its neighbours
  var CIPHER = 'AXELKRMBIZ';
  // Decrypt as fast as a frame can flip; the cover itself stays up MIN_MS.
  var TICK = 16;             // one display frame
  var FRAMES_PER_LETTER = 2; // lock the next letter every two frames
  var MIN_MS = 3000;         // cover visible at least this long
  var FADE = 220;            // snap the cover off once the name is done
  var SAFETY = 5000;         // hard ceiling: uncover no matter what
  var KEY = 'axel-preloader-seen-v3';

  var root = document.documentElement;

  var isDarkPref = false;
  try {
    isDarkPref = localStorage.getItem('site_theme_v2') === 'dark';
  } catch (e) {}
  root.setAttribute('data-theme', isDarkPref ? 'dark' : 'light');

  var preloaderBg = isDarkPref ? '#14140f' : '#ffffff';
  var preloaderFg = isDarkPref ? '#dadada' : '#14140f';

  function seen() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function remember() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ }
  }

  if (seen()) return;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hide the page before first paint so the cover never flashes in over content.
  var style = document.createElement('style');
  style.textContent = [
    'html.axel-preloading, html.axel-preloading body { overflow: hidden !important; }',
    // paint the cover colour on the root too, matching the active default theme
    'html.axel-preloading { background: ' + preloaderBg + ' !important; }',
    'html.axel-preloading body > *:not(#axel-preloader) { visibility: hidden !important; }',
    '#axel-preloader {',
    '  position: fixed; inset: 0; z-index: 2147483647;',
    '  display: flex; align-items: center; justify-content: center;',
    '  background: ' + preloaderBg + ';',
    '  opacity: 1; transition: opacity ' + FADE + 'ms ease;',
    '}',
    '#axel-preloader.is-leaving { opacity: 0; }',
    '#axel-preloader .axel-preloader-name {',
    '  font-family: Antonio, "Antonio Placeholder", sans-serif;',
    '  font-weight: 700; text-transform: uppercase;',
    '  font-size: clamp(2.1rem, 11vw, 7rem); line-height: 1;',
    '  letter-spacing: -0.02em; color: ' + preloaderFg + ';',
    '  white-space: nowrap; display: flex;',
    '}',
    // each cell is sized by an invisible copy of its final letter and the
    // live glyph is overlaid, so cycling through cipher characters of
    // different widths never shifts the name around
    '#axel-preloader .axel-preloader-name .cell { position: relative; display: inline-block; overflow: hidden; }',
    '#axel-preloader .axel-preloader-name .sizer,',
    '#axel-preloader .axel-preloader-name .glyph { font-style: normal; }',
    '#axel-preloader .axel-preloader-name .sizer { visibility: hidden; }',
    '#axel-preloader .axel-preloader-name .glyph {',
    '  position: absolute; left: 50%; top: 0; transform: translateX(-50%);',
    '}',
    // a resolved letter always sits above the surrounding cipher noise
    '#axel-preloader .axel-preloader-name .cell:not(.is-cipher) { z-index: 1; }',
    '#axel-preloader .axel-preloader-name .cell.is-cipher .glyph { opacity: 0.45; }',
    '#axel-preloader .axel-preloader-name .space { display: inline-block; width: 0.34em; }',
  ].join('\n');
  (document.head || root).appendChild(style);
  root.classList.add('axel-preloading');

  var done = false;

  function uncover() {
    if (done) return;
    done = true;
    remember();
    var cover = document.getElementById('axel-preloader');
    if (!cover) { root.classList.remove('axel-preloading'); return; }
    cover.classList.add('is-leaving');
    setTimeout(function () {
      root.classList.remove('axel-preloading');
      if (cover.parentNode) cover.parentNode.removeChild(cover);
    }, FADE);
  }

  // Registered before anything else can throw, so the page always comes back.
  setTimeout(uncover, SAFETY);

  function build() {
    try {
      var cover = document.createElement('div');
      cover.id = 'axel-preloader';
      cover.setAttribute('role', 'status');
      cover.setAttribute('aria-live', 'polite');

      var name = document.createElement('div');
      name.className = 'axel-preloader-name';
      name.setAttribute('aria-label', TEXT);

      var letters = [];
      for (var i = 0; i < TEXT.length; i++) {
        if (TEXT[i] === ' ') {
          var gap = document.createElement('span');
          gap.className = 'space';
          gap.setAttribute('aria-hidden', 'true');
          name.appendChild(gap);
          continue;
        }
        var cell = document.createElement('span');
        cell.className = reduced ? 'cell' : 'cell is-cipher';
        cell.setAttribute('aria-hidden', 'true');

        var sizer = document.createElement('i');
        sizer.className = 'sizer';
        sizer.textContent = TEXT[i];

        var glyph = document.createElement('i');
        glyph.className = 'glyph';
        glyph.textContent = reduced ? TEXT[i] : CIPHER[(Math.random() * CIPHER.length) | 0];

        cell.appendChild(sizer);
        cell.appendChild(glyph);
        name.appendChild(cell);
        letters.push({ cell: cell, glyph: glyph, ch: TEXT[i] });
      }

      cover.appendChild(name);
      document.body.appendChild(cover);

      var startedAt = (window.performance && performance.now()) || Date.now();
      var finish = function () {
        var now = (window.performance && performance.now()) || Date.now();
        setTimeout(uncover, Math.max(0, MIN_MS - (now - startedAt)));
      };

      if (reduced) {
        finish();
        return;
      }

      var startScramble = function () {
        var frame = 0;
        var timer = setInterval(function () {
          frame++;
          var settled = Math.floor(frame / FRAMES_PER_LETTER);
          for (var k = 0; k < letters.length; k++) {
            if (k < settled) {
              if (letters[k].glyph.textContent !== letters[k].ch) {
                letters[k].glyph.textContent = letters[k].ch;
                letters[k].cell.classList.remove('is-cipher');
              }
            } else {
              letters[k].glyph.textContent = CIPHER[(Math.random() * CIPHER.length) | 0];
            }
          }
          if (settled >= letters.length) {
            clearInterval(timer);
            finish();
          }
        }, TICK);
      };

      // Antonio is still swapping in on the heavy /about/ page; wait so each
      // cell is sized to the real glyph and the cipher cannot spill next door.
      if (document.fonts && document.fonts.ready) {
        var started = false;
        var go = function () { if (started) return; started = true; startScramble(); };
        document.fonts.ready.then(go);
        setTimeout(go, 120);
      } else {
        startScramble();
      }
    } catch (e) {
      uncover();
    }
  }

  // <body> exists as soon as its start tag is parsed, long before
  // DOMContentLoaded fires on these large pages, so poll per frame rather than
  // leaving the visitor on a blank cover while the rest of the HTML streams in.
  (function mount() {
    if (document.body) build();
    else requestAnimationFrame(mount);
  })();
})();
