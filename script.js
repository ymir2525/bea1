/* =========================================================
   Valentine Site JS
   - Screen navigation
   - Typing effect (optional)
   - Floating hearts/sparkles background
   - Story frames (tap/scroll)
   - Playful interactions (runaway + No button)
   - Celebration confetti/hearts canvas
   - localStorage saves YES
   ========================================================= */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* ---------------------------
   Screens
--------------------------- */
const screens = $$("[data-screen]");
function showScreen(id) {
  screens.forEach(s => s.classList.toggle("active", s.id === id));
}

/* ---------------------------
   Typing effect (optional)
   How it works:
   - We replace the text with "" then reveal one character at a time.
--------------------------- */
function typeText(el, speed = 28) {
  const full = el.textContent;
  el.textContent = "";
  let i = 0;

  const tick = () => {
    el.textContent = full.slice(0, i);
    i++;
    if (i <= full.length) {
      setTimeout(tick, speed);
    }
  };
  tick();
}

/* ---------------------------
   Floating hearts & sparkles background
   How it works:
   - We create many small DOM elements with CSS animations.
   - Each gets random x-position, size, duration, and delay.
--------------------------- */
const heartsWrap = $("#hearts");
const sparklesWrap = $("#sparkles");

function rand(min, max) { return Math.random() * (max - min) + min; }

function spawnBackgroundParticles() {
  // Create a modest number for performance (mobile-friendly)
  const heartCount = 14;
  const sparkleCount = 18;

  // Clear existing
  heartsWrap.innerHTML = "";
  sparklesWrap.innerHTML = "";

  for (let i = 0; i < heartCount; i++) {
    const h = document.createElement("div");
    h.className = "heart";
    h.textContent = ["💗","💖","💘","💕","💞"][Math.floor(rand(0, 5))];
    h.style.left = `${rand(0, 100)}vw`;
    h.style.bottom = `${rand(-20, 10)}vh`;
    h.style.animationDuration = `${rand(6, 12)}s`;
    h.style.animationDelay = `${rand(0, 4)}s`;
    h.style.opacity = `${rand(0.45, 0.95)}`;
    h.style.transform = `translate3d(0,0,0) scale(${rand(0.8, 1.4)})`;
    heartsWrap.appendChild(h);
  }

  for (let i = 0; i < sparkleCount; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";
    s.style.left = `${rand(0, 100)}vw`;
    s.style.bottom = `${rand(-20, 10)}vh`;
    s.style.animationDuration = `${rand(5, 10)}s`;
    s.style.animationDelay = `${rand(0, 4)}s`;
    s.style.opacity = `${rand(0.25, 0.9)}`;
    s.style.transform = `translate3d(0,0,0) scale(${rand(0.6, 1.6)})`;
    sparklesWrap.appendChild(s);
  }
}

/* ---------------------------
   Story frames (frame-by-frame)
   How it works:
   - We keep an index (storyIndex).
   - On tap/Next/scroll, we increment.
   - We crossfade via small CSS transitions (image swap + fade class).
   - Replace images in assets/frames/ to personalize.
--------------------------- */
const storyFrames = [
  {
    img: "assets/frames/frame1.jpg",
    caption: "Thank you Lord pinakilala mo sakin bestfriend ko !💕"
  },
  {
    img: "assets/frames/frame2.jpg",
    caption: "para kang araw di ako mabubuhay pag wala ka ☀️"
  },
  {
    img: "assets/frames/frame3.jpg",
    caption: "sabi nga nila happy wife happy life✨"
  },
  {
    img: "assets/frames/frame4.jpg",
    caption: "ginawa ko to para sayo para love mo pa din ako 💘"
  }, 
   {
    img: "assets/frames/frame5.jpg",
    caption: "KASI MAY ITATANONG DIN AKO SAYO... 💘"
  }, 

   {
    img: "assets/frames/frame6.jpg",
    caption: "PERO BAGO YAN CLICK MO MUNA YUNG NEXT💘"
  }
];

let storyIndex = 0;
const frameImage = $("#frameImage");
const frameCaption = $("#frameCaption");
const storyDots = $("#storyDots");

function renderStoryDots() {
  storyDots.innerHTML = "";
  storyFrames.forEach((_, i) => {
    const d = document.createElement("div");
    d.className = "dot" + (i === storyIndex ? " on" : "");
    storyDots.appendChild(d);
  });
}

function renderStoryFrame() {
  // Image loading: set src, update caption, update dots
  frameImage.src = storyFrames[storyIndex].img;
  frameCaption.textContent = storyFrames[storyIndex].caption;
  renderStoryDots();
}

function nextStory() {
  if (storyIndex < storyFrames.length - 1) {
    storyIndex++;
    renderStoryFrame();
  } else {
    // End of story => go to interactive moment
    showScreen("screen-play");
  }
}

function prevStory() {
  if (storyIndex > 0) {
    storyIndex--;
    renderStoryFrame();
  } else {
    showScreen("screen-opening");
  }
}

// Scroll to advance (with cooldown so it doesn't skip multiple frames)
let lastScrollAdvance = 0;
function handleStoryScrollAdvance(e) {
  const now = Date.now();
  if (now - lastScrollAdvance < 650) return;

  // Only advance if user scrolls down
  if (e.deltaY > 10) {
    lastScrollAdvance = now;
    nextStory();
  } else if (e.deltaY < -10) {
    lastScrollAdvance = now;
    prevStory();
  }
}

/* ---------------------------
   Interactive “Runaway” button
   How it works:
   - On pointerenter / touchstart, we move the button to a random spot
   - After a few dodges, we let it be caught.
   - On catch, we burst hearts and continue.
--------------------------- */
const playArea = $("#playArea");
const runawayBtn = $("#runawayBtn");
const playHint = $("#playHint");
let dodges = 0;

function moveRunawayButton() {
  const areaRect = playArea.getBoundingClientRect();
  const btnRect = runawayBtn.getBoundingClientRect();

  const padding = 10;
  const maxX = areaRect.width - btnRect.width - padding;
  const maxY = areaRect.height - btnRect.height - padding;

  const x = rand(padding, Math.max(padding, maxX));
  const y = rand(padding, Math.max(padding, maxY));

  runawayBtn.style.left = `${x}px`;
  runawayBtn.style.top = `${y}px`;
  runawayBtn.style.transform = `translate(0, 0)`;
}

/* Heart burst particles (DOM-based) */
function heartBurst(x, y, count = 14) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "heart";
    p.textContent = ["💗","💖","💕","💞","💘"][Math.floor(rand(0, 5))];
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.position = "fixed";
    p.style.fontSize = `${rand(14, 24)}px`;
    p.style.zIndex = 40;
    p.style.pointerEvents = "none";
    document.body.appendChild(p);

    const angle = rand(0, Math.PI * 2);
    const dist = rand(30, 140);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;

    p.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(1.2)`, opacity: 0 }
    ], {
      duration: rand(650, 950),
      easing: "cubic-bezier(.2,.8,.2,1)"
    }).onfinish = () => p.remove();
  }
}

/* ---------------------------
   The “No” button antics
   How it works:
   - On hover (desktop) or touchstart (mobile), it teleports slightly away.
   - It can also shrink a bit after many attempts.
--------------------------- */
const noBtn = $("#noBtn");
const noHint = $("#noHint");
let noAttempts = 0;

function dodgeNoButton() {
  noAttempts++;

  const parent = noBtn.parentElement;
  const parentRect = parent.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const padding = 6;
  const maxX = parentRect.width - btnRect.width - padding;
  const maxY = parentRect.height - btnRect.height - padding;

  // Move within its grid cell area by converting to position: relative trick:
  // We'll use CSS transform translate to "dodge" without breaking layout.
  const tx = rand(-maxX * 0.4, maxX * 0.4);
  const ty = rand(-maxY * 0.4, maxY * 0.4);

  noBtn.style.transform = `translate(${tx}px, ${ty}px) ${noAttempts > 6 ? "scale(0.92)" : ""}`;

  if (noAttempts === 1) noHint.textContent = "(Sama mo naman😭)";
  if (noAttempts === 3) noHint.textContent = "(TOTOO BA YAN? 😭😭😭🙈)";
  if (noAttempts === 6) noHint.textContent = "(Yes mo na lang kasi 💖)";
}

/* ---------------------------
   Celebration Canvas (YES screen)
   How it works:
   - We draw many particles (hearts/confetti circles) on a canvas.
   - Each particle has velocity and fades out over time.
   - Runs for a few seconds on YES.
--------------------------- */
const canvas = $("#celebrationCanvas");
const ctx = canvas.getContext("2d");
let particles = [];
let raf = null;

function resizeCanvas() {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function spawnCelebration(count = 140) {
  particles = [];
  const w = window.innerWidth;
  const h = window.innerHeight;

  for (let i = 0; i < count; i++) {
    const kind = Math.random() < 0.55 ? "heart" : "dot";
    particles.push({
      kind,
      x: rand(0, w),
      y: rand(-40, h * 0.3),
      vx: rand(-1.1, 1.1),
      vy: rand(1.2, 3.2),
      size: rand(6, 14),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.08, 0.08),
      life: rand(70, 140), // frames
      alpha: 1
    });
  }
}

function drawHeart(x, y, s, rot, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s / 18, s / 18);

  // Simple heart path
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-10, -2, -18, 8, 0, 18);
  ctx.bezierCurveTo(18, 8, 10, -2, 0, 6);
  ctx.closePath();

  // Soft fill (no hard-coded colors requested by you, but aesthetic needs it)
  // We keep it subtle + consistent.
  ctx.fillStyle = "rgba(255, 106, 168, 0.95)";
  ctx.fill();
  ctx.restore();
}

function tickCelebration() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  ctx.clearRect(0, 0, w, h);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.vy += 0.02; // gravity
    p.life -= 1;
    p.alpha = Math.max(0, p.life / 110);

    if (p.kind === "heart") {
      drawHeart(p.x, p.y, p.size, p.rot, p.alpha);
    } else {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.fill();
      ctx.restore();
    }
  }

  particles = particles.filter(p => p.life > 0 && p.y < h + 80);

  if (particles.length > 0) {
    raf = requestAnimationFrame(tickCelebration);
  } else {
    canvas.classList.remove("on");
    raf = null;
  }
}

function startCelebration() {
  resizeCanvas();
  canvas.classList.add("on");
  spawnCelebration(160);
  if (raf) cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tickCelebration);
}

/* ---------------------------
   Slideshow (optional)
--------------------------- */
const slides = [
  "assets/photos/photo1.jpg",
  "assets/photos/photo2.jpg",
  "assets/photos/photo3.jpg",
  "assets/photos/photo4.jpg"
];
let slideIndex = 0;
const slideImage = $("#slideImage");

function renderSlide() {
  slideImage.src = slides[slideIndex];
}

/* ---------------------------
   Music toggle (optional)
   Note:
   - Browsers require a user gesture to start audio.
--------------------------- */
const musicToggle = $("#musicToggle");
const bgMusic = $("#bgMusic");
let musicOn = false;

async function toggleMusic() {
  try {
    if (!musicOn) {
      await bgMusic.play();
      musicOn = true;
      musicToggle.classList.add("on");
      musicToggle.textContent = "🎵";
    } else {
      bgMusic.pause();
      musicOn = false;
      musicToggle.classList.remove("on");
      musicToggle.textContent = "🔇";
    }
  } catch {
    // If play fails (autoplay restrictions), keep it off silently.
    musicOn = false;
    musicToggle.classList.remove("on");
    musicToggle.textContent = "🔇";
  }
}

/* ---------------------------
   YES persistence (localStorage)
--------------------------- */
const YES_KEY = "valentine_yes";

function setYesSaved() {
  localStorage.setItem(YES_KEY, "true");
}
function clearYesSaved() {
  localStorage.removeItem(YES_KEY);
}
function isYesSaved() {
  return localStorage.getItem(YES_KEY) === "true";
}

/* ---------------------------
   Wiring events
--------------------------- */
function bindEvents() {
  // Opening => Story
  $("#btnStart").addEventListener("click", () => {
    showScreen("screen-story");
  });

  // Story frame / controls
  $("#frameButton").addEventListener("click", nextStory);
  $("#btnNext").addEventListener("click", nextStory);
  $("#btnPrev").addEventListener("click", prevStory);

  // Scroll advances story when story screen active
  window.addEventListener("wheel", (e) => {
    if ($("#screen-story").classList.contains("active")) {
      handleStoryScrollAdvance(e);
    }
  }, { passive: true });

  // Touch swipe up/down for story (simple)
  let touchY = null;
  window.addEventListener("touchstart", (e) => {
    if (!$("#screen-story").classList.contains("active")) return;
    touchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchend", (e) => {
    if (!$("#screen-story").classList.contains("active")) return;
    if (touchY == null) return;
    const endY = (e.changedTouches[0]?.clientY ?? touchY);
    const dy = endY - touchY;
    touchY = null;

    // swipe up => next, swipe down => prev
    if (dy < -40) nextStory();
    if (dy >  40) prevStory();
  }, { passive: true });

  // Interactive screen buttons
  $("#btnToQuestion").addEventListener("click", () => showScreen("screen-question"));

  // Runaway behavior:
  // - On hover (desktop)
  runawayBtn.addEventListener("pointerenter", () => {
    if (!$("#screen-play").classList.contains("active")) return;
    if (dodges < 5) {
      dodges++;
      moveRunawayButton();
      playHint.textContent = dodges < 5 ? "lapit na" : "(Okay sige pindot mo na ulit🥺)";
    }
  });

  // - On touchstart (mobile)
  runawayBtn.addEventListener("touchstart", (e) => {
    if (!$("#screen-play").classList.contains("active")) return;
    if (dodges < 5) {
      e.preventDefault();
      dodges++;
      moveRunawayButton();
      playHint.textContent = dodges < 5 ? "(Isa pa😈)" : "(kaya mo yan !)";
    }
  }, { passive: false });

  // Catch me: click
  runawayBtn.addEventListener("click", (e) => {
    // If we're still in dodge mode, it might have moved already; allow win after enough dodges.
    const rect = runawayBtn.getBoundingClientRect();
    heartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    playHint.textContent = "Galing mo talaga! 💖";
    setTimeout(() => showScreen("screen-question"), 650);
  });

  // Question screen: YES / NO
  $("#yesBtn").addEventListener("click", () => {
    setYesSaved();
    showScreen("screen-yes");
    startCelebration();
  });

  // NO button dodges (hover + touch)
  noBtn.addEventListener("mouseenter", () => {
    if ($("#screen-question").classList.contains("active")) dodgeNoButton();
  });

  noBtn.addEventListener("touchstart", (e) => {
    if (!$("#screen-question").classList.contains("active")) return;
    e.preventDefault();
    dodgeNoButton();
  }, { passive: false });

  // If she somehow clicks NO (rare), we still keep it playful
  noBtn.addEventListener("click", () => {
    noHint.textContent = "Aww 😭 (Okay, I’ll ask again…)";
    dodgeNoButton();
  });

  // Replay
  $("#btnReplay").addEventListener("click", () => {
    clearYesSaved();
    // Reset states
    storyIndex = 0;
    dodges = 0;
    noAttempts = 0;
    noBtn.style.transform = "translate(0,0) scale(1)";
    playHint.textContent = "(Don’t worry… I’ll let you win.)";
    renderStoryFrame();
    showScreen("screen-opening");
  });

  // Slideshow controls
  $("#slidePrev").addEventListener("click", () => {
    slideIndex = (slideIndex - 1 + slides.length) % slides.length;
    renderSlide();
  });
  $("#slideNext").addEventListener("click", () => {
    slideIndex = (slideIndex + 1) % slides.length;
    renderSlide();
  });

  // Music toggle
  musicToggle.addEventListener("click", toggleMusic);

  // Resize canvas
  window.addEventListener("resize", resizeCanvas);
}

/* ---------------------------
   Init
--------------------------- */
function init() {
  spawnBackgroundParticles();

  // Typing effect (optional). Comment out if you want instant text.
  const typeTarget = $("#typeTarget");
  typeText(typeTarget, 22);

  // Story initial render
  renderStoryFrame();

  // Slideshow initial render (YES screen)
  renderSlide();

  bindEvents();

  // If YES already saved, jump to yes screen instantly
  if (isYesSaved()) {
    showScreen("screen-yes");
    startCelebration();
  }
}

init();
