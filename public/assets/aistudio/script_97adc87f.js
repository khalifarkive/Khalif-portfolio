// script.js = the behaviour. JavaScript comments start with //
// Two jobs: (1) run the slideshow, (2) fill the thin progress line as you scroll the page.

// ======================= 1. THE SLIDESHOW =======================

var DELAY = 5500; // milliseconds each photo stays on screen (5500 = 5.5 seconds). Change it here.

// Find the parts of the page we need. querySelectorAll returns every match, and the
// [...] turns that result into a normal list we can loop over.
var slides = [...document.querySelectorAll('.slide')];
var stage  = document.getElementById('photos');
var count  = document.getElementById('count');
var toggle = document.getElementById('toggle');

var current = 0;      // which photo is showing (0 = the first one)
var timer = null;     // holds the countdown to the next photo
var hovering = false; // true while the mouse or keyboard focus is on the slideshow

// Does the visitor's device ask for reduced motion? If so, start paused and don't auto-advance.
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var playing = !reduceMotion; // true = auto-advancing, false = paused

// Turns 3 into "03" so the counter always has two digits
function pad(n) { return (n < 10 ? '0' : '') + n; }

// Photos after the first use data-src instead of src, so they don't all download at once.
// This function swaps data-src into src, which starts the download.
function load(n) {
  var img = slides[n].querySelector('img');
  if (img.dataset.src) {          // only if it hasn't been loaded yet
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
  }
}

// Show photo number n
function show(n) {
  // (n + length) % length wraps around: after the last photo comes the first, and before the first comes the last
  current = (n + slides.length) % slides.length;

  // Give "is-active" to the current slide and take it off all the others.
  // The CSS makes only the "is-active" slide visible, and fades between them.
  slides.forEach(function (slide, i) {
    slide.classList.toggle('is-active', i === current);
  });

  // Load this photo and the ones either side of it, so the next one is ready before it fades in
  load(current);
  load((current + 1) % slides.length);
  load((current - 1 + slides.length) % slides.length);

  count.textContent = pad(current + 1) + ' / ' + pad(slides.length); // e.g. "03 / 15"
  schedule();
}

// Start (or restart) the countdown to the next photo
function schedule() {
  clearTimeout(timer); // cancel any countdown already running
  if (playing && !hovering && !document.hidden) {
    // setTimeout runs a function once after DELAY milliseconds
    timer = setTimeout(function () { show(current + 1); }, DELAY);
  }
}

// ---- Buttons ----
document.getElementById('next').addEventListener('click', function () { show(current + 1); });
document.getElementById('prev').addEventListener('click', function () { show(current - 1); });

function updateToggle() {
  toggle.textContent = playing ? 'Pause' : 'Play';
  toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow'); // for screen readers
}
toggle.addEventListener('click', function () {
  playing = !playing; // flip between true and false
  updateToggle();
  schedule();
});

// ---- Pause while the visitor is looking at a photo (mouse over it, or keyboard focus inside it) ----
// pointerType === 'mouse' means a real mouse. Touch screens fake "hover" when you tap, which
// could leave the slideshow stuck on pause, so we only react to a real mouse here.
stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovering = true;  schedule(); } });
stage.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hovering = false; schedule(); } });
stage.addEventListener('focusin',    function () { hovering = true;  schedule(); });
stage.addEventListener('focusout',   function () { hovering = false; schedule(); });

// ---- Keyboard: left and right arrow keys change photo ----
document.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowRight') show(current + 1);
  if (e.key === 'ArrowLeft')  show(current - 1);
});

// ---- Swipe on phones: drag left for next, right for previous ----
var startX = null;
stage.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
stage.addEventListener('touchend', function (e) {
  if (startX === null) return;
  var dx = e.changedTouches[0].clientX - startX; // how far the finger moved sideways
  if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1)); // ignore tiny movements
  startX = null;
}, { passive: true });

// ---- Stop the countdown when the browser tab is hidden, and resume when it comes back ----
document.addEventListener('visibilitychange', schedule);

updateToggle();
show(0); // start on the first photo


// ======================= 2. SCROLL PROGRESS LINE =======================

var bar = document.getElementById('bar'); // the thin strip in the top bar
var tick = false;                         // stops us updating more than once per screen refresh

function updateProgress() {
  var page = document.documentElement;                    // the whole page
  var max = page.scrollHeight - page.clientHeight;        // how far you can scroll: total height minus visible height
  var fraction = max > 0 ? window.pageYOffset / max : 0;  // 0 at the top, 1 at the bottom
  fraction = Math.min(1, Math.max(0, fraction));          // keep it between 0 and 1
  bar.style.transform = 'scaleX(' + fraction + ')';       // scaleX(0.5) draws the line at half width
  tick = false;
}

window.addEventListener('scroll', function () {
  if (!tick) { tick = true; requestAnimationFrame(updateProgress); } // update once per screen refresh
}, { passive: true });                                              // passive: we promise not to block scrolling
window.addEventListener('resize', updateProgress);
updateProgress();
