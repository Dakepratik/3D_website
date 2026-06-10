document.addEventListener('DOMContentLoaded', () => {

  // ── LOADER ──────────────────────────────────────────────────────────────
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    // Animate hero elements in immediately after loader
    document.querySelectorAll('.hero .reveal-up').forEach((el, i) => {
      setTimeout(() => el.classList.add('active'), 200 + i * 180);
    });
  }, 1800);

  // ── CUSTOM CURSOR ────────────────────────────────────────────────────────
  const cursor    = document.createElement('div');
  cursor.className = 'custom-cursor';
  const cursorDot = document.createElement('div');
  cursorDot.className = 'cursor-dot';
  document.body.appendChild(cursor);
  document.body.appendChild(cursorDot);

  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let curX   = mouseX, curY = mouseY;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursorDot.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
  });

  (function lerpCursor() {
    curX += (mouseX - curX) * 0.08;
    curY += (mouseY - curY) * 0.08;
    cursor.style.transform = `translate(${curX - 20}px, ${curY - 20}px)`;
    requestAnimationFrame(lerpCursor);
  })();

  document.querySelectorAll('a, button, .feature-card, .buy-card').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });

  // ── SCROLL PROGRESS BAR ──────────────────────────────────────────────────
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.prepend(progressBar);

  // ── NAVIGATION ───────────────────────────────────────────────────────────
  const navbar     = document.getElementById('navbar');
  const burger     = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobile-menu');

  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ── SCROLL PROGRESS + NAVBAR ─────────────────────────────────────────────
  window.addEventListener('scroll', () => {
    const sy       = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${sy / maxScroll})`;
    navbar.classList.toggle('scrolled', sy > 50);
    doParallax(sy);
  }, { passive: true });

  // ── INTERSECTION OBSERVER — SCROLL REVEALS ───────────────────────────────
  // This is far more reliable than a scroll event handler
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseFloat(el.getAttribute('data-delay') || el.style.getPropertyValue('--delay') || '0') * 1000;
      setTimeout(() => el.classList.add('active'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-3d').forEach(el => {
    observer.observe(el);
  });

  // ── PARALLAX ─────────────────────────────────────────────────────────────
  const heroEl       = document.querySelector('.hero');
  const heroStarsEl  = document.getElementById('hero-stars');
  const heroBunnyEl  = document.getElementById('floating-bunny');
  const storySection = document.querySelector('.story-section');
  const storyBgImg   = document.querySelector('.story-bg-img');

  function doParallax(sy) {
    if (!heroEl) return;
    const heroP = Math.min(sy / heroEl.offsetHeight, 1);
    if (heroStarsEl) heroStarsEl.style.transform = `translateY(${heroP * 100}px) rotate(${heroP * 6}deg)`;
    if (heroBunnyEl) heroBunnyEl.style.transform  = `translateY(${-heroP * 50}px) rotate(${heroP * -4}deg)`;
    if (storySection && storyBgImg) {
      const top = storySection.getBoundingClientRect().top;
      storyBgImg.style.transform = `scale(1.15) translateY(${(-top / window.innerHeight) * 25}px)`;
    }
  }

  // ── HERO BOOK 3D MOUSE TILT ──────────────────────────────────────────────
  const heroSection = document.getElementById('hero');
  const heroBookEl  = document.getElementById('hero-book');

  if (heroSection && heroBookEl) {
    heroSection.addEventListener('mousemove', (e) => {
      const { width, height, left, top } = heroSection.getBoundingClientRect();
      const rx = ((e.clientX - left) / width  - 0.5) * 2;
      const ry = ((e.clientY - top)  / height - 0.5) * 2;
      heroBookEl.style.transform = `perspective(1200px) rotateY(${rx * -20}deg) rotateX(${ry * 14}deg)`;
    });
    heroSection.addEventListener('mouseleave', () => {
      heroBookEl.style.transform = '';
    });
  }

  // ── SPARKLE PARTICLE CANVAS ──────────────────────────────────────────────
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H;

  function resizeCanvas() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
  resizeCanvas();

  class StarParticle {
    constructor() { this.init(true); }
    init(rand) {
      this.x    = Math.random() * W;
      this.y    = rand ? Math.random() * H : H + 10;
      this.vx   = (Math.random() - 0.5) * 0.5;
      this.vy   = -(Math.random() * 0.7 + 0.15);
      this.size = Math.random() * 2.2 + 0.5;
      this.maxA = Math.random() * 0.75 + 0.15;
      this.life = rand ? Math.random() : 0;
      this.decay = Math.random() * 0.007 + 0.003;
      this.isCross = Math.random() > 0.35;
      this.color   = Math.random() > 0.5 ? [255,211,53] : [255,140,97];
      this.rot  = Math.random() * Math.PI;
      this.rotV = (Math.random() - 0.5) * 0.04;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      this.life += this.decay; this.rot += this.rotV;
      this.alpha = Math.sin(this.life * Math.PI) * this.maxA;
      if (this.life >= 1) this.init(false);
    }
    draw() {
      const [r,g,b] = this.color;
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.translate(this.x, this.y); ctx.rotate(this.rot);
      if (this.isCross) {
        ctx.strokeStyle = `rgb(${r},${g},${b})`;
        ctx.lineWidth = this.size * 0.9; ctx.lineCap = 'round';
        const s = this.size*3, d = this.size*1.4;
        ctx.beginPath();
        ctx.moveTo(-s,0); ctx.lineTo(s,0);
        ctx.moveTo(0,-s); ctx.lineTo(0,s);
        ctx.moveTo(-d,-d); ctx.lineTo(d,d);
        ctx.moveTo(d,-d);  ctx.lineTo(-d,d);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.beginPath(); ctx.arc(0,0,this.size,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    }
  }

  let particles = [];
  function initParticles() {
    particles = Array.from({ length: Math.min(Math.floor(W/13), 110) }, () => new StarParticle());
  }
  (function render() {
    ctx.clearRect(0,0,W,H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(render);
  })();
  initParticles();

  // ── MOUSE SPARKLE TRAIL ──────────────────────────────────────────────────
  const TRAIL_CHARS = ['✦','✧','⋆','✸','✴','✵'];
  let lastTrail = 0;
  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastTrail < 75) return;
    lastTrail = now;
    const el = document.createElement('span');
    el.className = 'mouse-sparkle';
    el.textContent = TRAIL_CHARS[Math.floor(Math.random() * TRAIL_CHARS.length)];
    el.style.left = e.clientX + 'px';
    el.style.top  = e.clientY + 'px';
    el.style.color = Math.random() > 0.5 ? '#ffd335' : '#ff8c61';
    el.style.fontSize = (8 + Math.random() * 12) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 750);
  });

  // ── BOOK SPARKLES ────────────────────────────────────────────────────────
  const bookSparkles = document.getElementById('book-sparkles');
  if (bookSparkles) {
    ['✦','✧','⋆','✸','✴','✵','★'].forEach((char) => {
      const s = document.createElement('span');
      s.className = 'book-spark';
      s.textContent = char;
      s.style.left  = (Math.random() * 130 - 15) + '%';
      s.style.top   = (Math.random() * 130 - 15) + '%';
      s.style.fontSize = (7 + Math.random() * 16) + 'px';
      s.style.animationDelay    = (Math.random() * 3.5) + 's';
      s.style.animationDuration = (1.8 + Math.random() * 2.4) + 's';
      bookSparkles.appendChild(s);
    });
  }

  // ── 3D CARD TILT ON HOVER ────────────────────────────────────────────────
  function addTilt(selector, deg) {
    document.querySelectorAll(selector).forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const { left, top, width, height } = card.getBoundingClientRect();
        const x = (e.clientX - left) / width  - 0.5;
        const y = (e.clientY - top)  / height - 0.5;
        card.style.transition = 'transform 0.05s ease';
        card.style.transform  = `perspective(900px) rotateX(${-y * deg}deg) rotateY(${x * deg}deg) translateY(-10px) scale(1.03)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.6s cubic-bezier(0.25,0.46,0.45,0.94)';
        card.style.transform  = '';
      });
    });
  }
  addTilt('.feature-card', 12);
  addTilt('.buy-card', 9);

  // ── MAGNETIC BUTTONS ─────────────────────────────────────────────────────
  function addMagnetic(selector, strength) {
    document.querySelectorAll(selector).forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const { left, top, width, height } = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX-left-width/2)*strength}px, ${(e.clientY-top-height/2)*strength}px) scale(1.05)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }
  addMagnetic('.btn-primary', 0.3);
  addMagnetic('#nav-buy-btn', 0.25);
  addMagnetic('.btn-buy', 0.2);

  // ── STORYBOOK PAGINATION ─────────────────────────────────────────────────
  const storyPages = document.querySelectorAll('.story-page');
  const pageDots   = document.querySelectorAll('.page-dot');
  const prevBtn    = document.getElementById('story-prev');
  const nextBtn    = document.getElementById('story-next');
  let currentPage  = 0;
  const maxPage    = storyPages.length - 1;

  function goToPage(idx) {
    if (idx < 0 || idx > maxPage) return;
    storyPages.forEach((p, i) => {
      p.classList.remove('active','exit-left','exit-right');
      if      (i < idx) p.classList.add('exit-left');
      else if (i > idx) p.classList.add('exit-right');
    });
    storyPages[idx].classList.add('active');
    pageDots.forEach((d, i) => d.classList.toggle('active', i === idx));
    currentPage = idx;
    prevBtn.style.opacity = idx === 0       ? '0.35' : '1';
    nextBtn.style.opacity = idx === maxPage ? '0.35' : '1';
  }

  pageDots.forEach((dot, i) => dot.addEventListener('click', () => goToPage(i)));
  prevBtn?.addEventListener('click', () => goToPage(currentPage - 1));
  nextBtn?.addEventListener('click', () => goToPage(currentPage + 1));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft')  goToPage(currentPage - 1);
  });

  // Touch swipe for story
  let touchStartX = 0;
  document.querySelector('.story-pages')?.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  document.querySelector('.story-pages')?.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goToPage(currentPage + (diff > 0 ? 1 : -1));
  });

  // ── REVIEWS SLIDER ───────────────────────────────────────────────────────
  const reviewsTrack = document.getElementById('reviews-track');
  const reviewCards  = document.querySelectorAll('.review-card');
  const reviewDots   = document.querySelectorAll('.rev-dot');
  let currentReview  = 0, reviewTimer;

  function goToReview(i) {
    currentReview = i;
    reviewsTrack.style.transform = `translateX(-${i * 100}%)`;
    reviewCards.forEach((c,j) => c.classList.toggle('active', j===i));
    reviewDots.forEach((d,j)  => d.classList.toggle('active', j===i));
  }
  function startReviewAuto() {
    clearInterval(reviewTimer);
    reviewTimer = setInterval(() => goToReview((currentReview+1) % reviewCards.length), 5000);
  }
  reviewDots.forEach((dot,i) => dot.addEventListener('click', () => { goToReview(i); startReviewAuto(); }));
  goToReview(0); startReviewAuto();

  // ── NEWSLETTER FORM ──────────────────────────────────────────────────────
  document.getElementById('nl-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('nl-email').value;
    const btn   = document.getElementById('nl-submit');
    if (email) {
      btn.textContent = "✓ You're in!";
      btn.style.cssText = 'background:#28058d;color:#ffd335;';
      document.getElementById('nl-email').value = '';
      setTimeout(() => { btn.textContent='Subscribe ✨'; btn.style.cssText=''; }, 3000);
    }
  });

  // ── HERO STAR DOTS ───────────────────────────────────────────────────────
  const heroStarWrap = document.getElementById('hero-stars');
  if (heroStarWrap) {
    ['✦','✧','⋆','✸','✴','✵','★','✨'].forEach((char) => {
      const s = document.createElement('span');
      s.className = 'hero-star-dot';
      s.textContent = char;
      s.style.left  = (Math.random() * 90 + 5) + '%';
      s.style.top   = (Math.random() * 85 + 5) + '%';
      s.style.fontSize = (8 + Math.random() * 18) + 'px';
      s.style.animationDelay    = (Math.random() * 5) + 's';
      s.style.animationDuration = (3 + Math.random() * 4) + 's';
      heroStarWrap.appendChild(s);
    });
  }

  // ── FLOATING HEARTS ──────────────────────────────────────────────────────
  const HEART_EMOJIS = ['❤️','🩷','💛','🤍','💜','✨','🌸','⭐','💫','🌟'];
  function spawnHeart() {
    const el = document.createElement('div');
    el.className   = 'floating-heart';
    el.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
    el.style.left  = Math.random() * 100 + 'vw';
    el.style.fontSize = (14 + Math.random() * 22) + 'px';
    el.style.animationDuration = (6 + Math.random() * 7) + 's';
    el.style.animationDelay    = (Math.random() * 2) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 15000);
  }
  setInterval(spawnHeart, 700);
  for (let i = 0; i < 8; i++) setTimeout(spawnHeart, i * 180);

  // ── CLICK BURST ──────────────────────────────────────────────────────────
  const BURST = ['❤️','💛','✨','🌸','💫','⭐','🩷'];
  document.addEventListener('click', (e) => {
    for (let i = 0; i < 7; i++) {
      const el = document.createElement('span');
      el.className  = 'click-burst';
      el.textContent = BURST[i % BURST.length];
      el.style.left  = e.clientX + 'px';
      el.style.top   = e.clientY + 'px';
      el.style.fontSize = (12 + Math.random() * 14) + 'px';
      const angle = (i/7)*360, dist = 50 + Math.random()*60;
      el.style.setProperty('--tx', Math.cos(angle*Math.PI/180)*dist + 'px');
      el.style.setProperty('--ty', Math.sin(angle*Math.PI/180)*dist + 'px');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }
  });

  // ── FALLING STARS ────────────────────────────────────────────────────────
  const FALL = ['⭐','✨','💫','🌟','✦','✧'];
  function spawnFall() {
    const el = document.createElement('div');
    el.className   = 'falling-star';
    el.textContent = FALL[Math.floor(Math.random()*FALL.length)];
    el.style.left  = Math.random()*100 + 'vw';
    el.style.fontSize = (10 + Math.random()*14) + 'px';
    el.style.animationDuration = (5 + Math.random()*5) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 11000);
  }
  setInterval(spawnFall, 1400);
  for (let i = 0; i < 5; i++) setTimeout(spawnFall, i*350);

  // ── HERO FLOATING DECORATIONS ────────────────────────────────────────────
  const heroDecor = document.querySelector('.hero');
  if (heroDecor) {
    ['🌸','⭐','🌟','💫','✨','🦋','🍄','🌺','🎀','🌙'].forEach((char) => {
      const d = document.createElement('span');
      d.className   = 'hero-decor-float';
      d.textContent = char;
      d.style.left  = (5 + Math.random()*88) + '%';
      d.style.top   = (5 + Math.random()*88) + '%';
      d.style.fontSize = (16 + Math.random()*24) + 'px';
      d.style.animationDelay    = (Math.random()*5) + 's';
      d.style.animationDuration = (4 + Math.random()*5) + 's';
      heroDecor.appendChild(d);
    });
  }

  // ── CHAR GLOW RANDOM DELAY ──────────────────────────────────────────────
  document.querySelectorAll('.char-glow').forEach(g => {
    g.style.animationDelay = (Math.random()*3) + 's';
  });

  // ── 3D MOUSE TRACKING — FEATURE CARDS ───────────────────────────────────
  // Each card tilts toward the mouse cursor, giving a live 3D perspective feel
  document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r  = card.getBoundingClientRect();
      const x  = (e.clientX - r.left) / r.width  - 0.5; // -0.5 → 0.5
      const y  = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 22}deg) rotateX(${-y * 16}deg) translateZ(18px) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      // Return to flat — reveal-3d class holds final opacity/transform
      card.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)';
    });
  });

  // ── 3D MOUSE TRACKING — CHARACTER IMAGES ────────────────────────────────
  // Character image wrappers tilt based on mouse position inside the card
  document.querySelectorAll('.char-img-wrap').forEach((wrap, i) => {
    const isEven = i % 2 === 1;
    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      const baseY = isEven ? 6 : -6;
      wrap.style.transform = `perspective(1000px) rotateY(${baseY + x * 18}deg) rotateX(${-y * 10 + 2}deg) translateZ(30px)`;
    });
    wrap.addEventListener('mouseleave', () => {
      const baseY = isEven ? 6 : -6;
      wrap.style.transform = `perspective(1000px) rotateY(${baseY}deg) rotateX(2deg)`;
    });
  });

  // ── THREE.JS — UNIFIED WORLD SCENE ──────────────────────────────────────
  // One renderer, one bg-canvas: sky + book + bunny all in one 3D world
  initWorldScene();

});


// =====================================================================
// THREE.JS — TWO-RENDERER WORLD
// Renderer A (bg-canvas): full-page sky — stars, clouds, scroll colour
// Renderer B (book-canvas): 3D open book + bunny floating above
// Both compute the SAME sky colour each frame so the book-canvas edge
// is invisible (identical colour on both sides of the border).
// =====================================================================
function initWorldScene() {
  if (typeof THREE === 'undefined') return;

  const bgCanvas   = document.getElementById('bg-canvas');
  const bookCanvas = document.getElementById('book-canvas');
  if (!bgCanvas) return;

  // ══════════════════════════════════════════════════════
  // RENDERER A — SKY  (bg-canvas, fills viewport)
  // ══════════════════════════════════════════════════════
  const skyRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, antialias: false, alpha: false });
  skyRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.3));
  skyRenderer.setSize(window.innerWidth, window.innerHeight);

  const skyScene = new THREE.Scene();
  const skyCam   = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 300);
  skyCam.position.z = 20;

  // Stars — two density layers
  function mkStars(count, size, col) {
    const geo = new THREE.BufferGeometry();
    const pos = [];
    for (let i = 0; i < count; i++)
      pos.push((Math.random() - 0.5) * 130, (Math.random() - 0.5) * 85, (Math.random() - 0.5) * 30 - 15);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: 0.8 }));
  }
  const goldStars  = mkStars(220, 0.13, 0xffd335);
  const whiteStars = mkStars(380, 0.065, 0xffffff);
  skyScene.add(goldStars, whiteStars);

  // Clouds
  const skyClouds = [];
  for (let i = 0; i < 15; i++) {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 120;
    const cc = cv.getContext('2d');
    cc.fillStyle = '#fff';
    [[128,60,44],[75,72,30],[185,72,30],[105,44,22],[155,44,22]].forEach(function(p) {
      cc.globalAlpha = 0.8 + Math.random() * 0.2;
      cc.beginPath(); cc.arc(p[0], p[1], p[2], 0, Math.PI * 2); cc.fill();
    });
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.5 + Math.random() * 0.35
    }));
    const sw = 6 + Math.random() * 8;
    spr.scale.set(sw, sw * 0.45, 1);
    const cx = (Math.random() - 0.5) * 90;
    const cy = 4 + Math.random() * 18;
    const cz = -20 + Math.random() * 12;
    spr.position.set(cx, cy, cz);
    spr.userData = { baseX: cx, baseY: cy, speed: 0.3 + Math.random() * 0.4, phase: Math.random() * Math.PI * 2 };
    skyScene.add(spr);
    skyClouds.push(spr);
  }

  // Sky colour palette (hero → mid → night as user scrolls)
  const skyColHero  = new THREE.Color(0x1c0370);
  const skyColMid   = new THREE.Color(0x0d0040);
  const skyColNight = new THREE.Color(0x030015);

  function computeSkyCol(p) {
    if (p < 0.4) return new THREE.Color().lerpColors(skyColHero, skyColMid,   p / 0.4);
    return            new THREE.Color().lerpColors(skyColMid,  skyColNight, (p - 0.4) / 0.6);
  }

  // ══════════════════════════════════════════════════════
  // RENDERER B — BOOK  (book-canvas, fixed 700 × 650)
  // ══════════════════════════════════════════════════════
  var bookRenderer = null;
  var BW = 700, BH = 650;

  if (bookCanvas) {
    bookRenderer = new THREE.WebGLRenderer({ canvas: bookCanvas, antialias: true, alpha: true });
    bookRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    bookRenderer.setSize(BW, BH);
    bookRenderer.shadowMap.enabled = true;
    bookRenderer.shadowMap.type    = THREE.PCFSoftShadowMap;
  }

  var bookScene = new THREE.Scene();
  var bookCam   = new THREE.PerspectiveCamera(46, BW / BH, 0.1, 100);
  bookCam.position.set(1.0, 6.0, 6.5);
  bookCam.lookAt(0, 0, 0);

  // Lights
  bookScene.add(new THREE.AmbientLight(0xffecd6, 1.2));
  var sunL = new THREE.DirectionalLight(0xffffff, 1.6);
  sunL.position.set(5, 12, 7);
  sunL.castShadow = true;
  sunL.shadow.mapSize.width  = 1024;
  sunL.shadow.mapSize.height = 1024;
  bookScene.add(sunL);
  var magicL = new THREE.PointLight(0xffd335, 3.5, 14);
  magicL.position.set(0, 3, 3);
  bookScene.add(magicL);
  var fillL = new THREE.DirectionalLight(0x8c91ea, 0.8);
  fillL.position.set(-5, 3, -3);
  bookScene.add(fillL);

  // Book geometry constants
  var PW = 2.3, PH = 3.1, PT = 0.24;

  var book = new THREE.Group();
  book.rotation.x = -0.26;
  book.rotation.y =  0.20;
  bookScene.add(book);

  function creamTex() {
    var c = document.createElement('canvas'); c.width = 2; c.height = 2;
    var x = c.getContext('2d'); x.fillStyle = '#fff8f0'; x.fillRect(0, 0, 2, 2);
    return new THREE.CanvasTexture(c);
  }

  // Loads image onto cream-coloured canvas.
  // Requires HTTP server (Live Server etc.) — on file:// Chrome blocks canvas+WebGL.
  // Falls back to plain cream colour so pages are visible instead of black.
  function solidTex(url, cb) {
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
      var c = document.createElement('canvas');
      c.width = 512; c.height = 768;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#fff8f0';
      ctx.fillRect(0, 0, 512, 768);
      ctx.drawImage(img, 0, 0, 512, 768);
      cb(new THREE.CanvasTexture(c));
    };
    img.onerror = function() { cb(creamTex()); };
    img.src = url;
  }

  // Page-edge texture (stripes)
  var edgeC = document.createElement('canvas');
  edgeC.width = 256; edgeC.height = 32;
  var ec = edgeC.getContext('2d');
  for (var i = 0; i < 256; i++) {
    ec.fillStyle = (i % 3 === 0) ? '#ddc9aa' : '#eeddc4';
    ec.fillRect(i, 0, 1, 32);
  }

  // Book body (spine stays centred)
  var body = new THREE.Mesh(
    new THREE.BoxGeometry(PW * 2 + 0.06, PT, PH + 0.06),
    [
      new THREE.MeshLambertMaterial({ color: 0xeedd99 }),
      new THREE.MeshLambertMaterial({ color: 0xeedd99 }),
      new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(edgeC) }),
      new THREE.MeshLambertMaterial({ color: 0xc8a87a }),
      new THREE.MeshLambertMaterial({ color: 0xc8a87a }),
      new THREE.MeshLambertMaterial({ color: 0xc8a87a }),
    ]
  );
  body.position.y = -PT / 2 - 0.002;
  body.receiveShadow = true;
  book.add(body);

  var spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, PT * 2, PH + 0.06),
    new THREE.MeshLambertMaterial({ color: 0x6b3f20 })
  );
  spine.position.y = 0.04;
  book.add(spine);

  // Left page (story art)
  solidTex('bunny_reading.png', function(tex) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshLambertMaterial({ map: tex }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(-PW / 2, 0.001, 0);
    book.add(m);
  });

  // Right page (hero art — bunny comes from here)
  solidTex('bunny_hero.png', function(tex) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshLambertMaterial({ map: tex }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(PW / 2, 0.001, 0);
    book.add(m);
  });

  // Flip group (Z-axis rotation: right page → up → left page)
  var flipGroup = new THREE.Group();
  book.add(flipGroup);

  var flipFront = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH),
    new THREE.MeshLambertMaterial({ color: 0xfff0d8 }));
  flipFront.rotation.x = -Math.PI / 2;
  flipFront.position.set(PW / 2, 0.003, 0);
  flipGroup.add(flipFront);

  var flipBack = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH),
    new THREE.MeshLambertMaterial({ color: 0xffe8c8 }));
  flipBack.rotation.x = Math.PI / 2;
  flipBack.position.set(PW / 2, -0.003, 0);
  flipGroup.add(flipBack);

  solidTex('forest_scene.png', function(tex) { flipFront.material.map = tex; flipFront.material.needsUpdate = true; });
  solidTex('book_cover.png',   function(tex) { flipBack.material.map  = tex; flipBack.material.needsUpdate  = true; });

  // ── BUNNY — floating sprite above the book (no rectangular card) ──────
  // Removes near-white/cream background pixels so only the character shows
  function noBgTex(url, cb) {
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
      var c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      try {
        var d = ctx.getImageData(0, 0, c.width, c.height);
        var px = d.data;
        var w = c.width, h = c.height;

        // The source art has a flattened grey/white checkerboard "transparency"
        // pattern baked into its pixels instead of real alpha.
        // Pass 1: strip pure checkerboard squares (~213 / ~253 grayscale)
        // wherever they appear, even "islands" enclosed by sparkle decorations.
        for (var p = 0; p < px.length; p += 4) {
          var rr = px[p], gg = px[p+1], bb = px[p+2];
          var mx = Math.max(rr,gg,bb), mn = Math.min(rr,gg,bb);
          if ((mx - mn) <= 10 && mx >= 190) px[p+3] = 0;
        }

        // Pass 2: flood-fill from the border to eat the soft glow halo
        // (anti-aliased blend pixels connected to the checkerboard edge).
        var TOL = 20;        // max channel spread to count as "grayscale"
        var MIN_BRIGHT = 185; // checkerboard squares are ~213 / ~253
        function isBg(i) {
          if (px[i+3] === 0) return true;
          var r = px[i], g = px[i+1], b = px[i+2];
          var max = Math.max(r,g,b), min = Math.min(r,g,b);
          return (max - min) <= TOL && max >= MIN_BRIGHT;
        }

        var visited = new Uint8Array(w * h);
        var stack = [];
        for (var x = 0; x < w; x++) { stack.push(x, 0); stack.push(x, h - 1); }
        for (var y = 0; y < h; y++) { stack.push(0, y); stack.push(w - 1, y); }

        while (stack.length) {
          var py = stack.pop(), pxx = stack.pop();
          if (pxx < 0 || pxx >= w || py < 0 || py >= h) continue;
          var idx = py * w + pxx;
          if (visited[idx]) continue;
          visited[idx] = 1;
          var i4 = idx * 4;
          if (!isBg(i4)) continue;
          px[i4 + 3] = 0;
          stack.push(pxx + 1, py); stack.push(pxx - 1, py);
          stack.push(pxx, py + 1); stack.push(pxx, py - 1);
        }

        ctx.putImageData(d, 0, 0);
        cb(new THREE.CanvasTexture(c));
      } catch(e) {
        cb(creamTex());
      }
    };
    img.onerror = function() { cb(creamTex()); };
    img.src = url;
  }

  var bunnySpr = new THREE.Sprite(new THREE.SpriteMaterial({
    transparent: true,
    alphaTest: 0.05,
    depthTest: false   /* always on top — flip pages can't hide it */
  }));
  noBgTex('bunny_character.png', function(tex) {
    bunnySpr.material.map = tex;
    bunnySpr.material.needsUpdate = true;
  });
  bunnySpr.scale.set(0, 0, 1);
  bunnySpr.position.set(PW / 2 + 0.1, 0.4, 0.5);
  book.add(bunnySpr);

  // bunnyObj is whatever currently represents the bunny in the scene —
  // the flat sprite by default, or a real 3D model once/if it loads.
  var bunnyObj   = bunnySpr;
  var bunnyIs3D  = false;

  if (typeof THREE.GLTFLoader === 'function') {
    new THREE.GLTFLoader().load('bunny.glb', function(gltf) {
      var model = gltf.scene;
      model.traverse(function(o) {
        if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      });
      // Normalise size so the model is roughly the same footprint as the sprite was
      var box = new THREE.Box3().setFromObject(model);
      var size = box.getSize(new THREE.Vector3());
      model.userData.baseScale = 1.6 / Math.max(size.x, size.y, size.z, 0.0001);
      model.scale.setScalar(0); // grown via animation loop based on bunnyOut
      model.position.copy(bunnySpr.position);
      book.add(model);
      book.remove(bunnySpr);
      bunnyObj  = model;
      bunnyIs3D = true;
    }, undefined, function() {
      // No bunny.glb provided — keep the 2D sprite fallback.
    });
  }

  // Soft shadow ellipse on page under bunny
  var shCvs = document.createElement('canvas');
  shCvs.width = shCvs.height = 256;
  var shCtx = shCvs.getContext('2d');
  var shGrd = shCtx.createRadialGradient(128, 128, 0, 128, 128, 110);
  shGrd.addColorStop(0, 'rgba(0,0,0,0.55)');
  shGrd.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = shGrd;
  shCtx.fillRect(0, 0, 256, 256);
  var bunnyShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 0.65),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shCvs), transparent: true, depthWrite: false, opacity: 0 })
  );
  bunnyShadow.rotation.x = -Math.PI / 2;
  bunnyShadow.position.set(PW / 2 + 0.1, 0.002, 0.3);
  book.add(bunnyShadow);

  // Spinning magic ring under bunny
  var ringMat = new THREE.MeshBasicMaterial({ color: 0xffd335, side: THREE.DoubleSide, transparent: true, opacity: 0 });
  var ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.7, 32), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(PW / 2 + 0.1, 0.003, 0.3);
  book.add(ring);

  // Sparkle burst particles
  var SC    = 50;
  var sData = new Float32Array(SC * 3);
  var sVel  = [];
  for (var vi = 0; vi < SC; vi++) {
    var a  = (vi / SC) * Math.PI * 2;
    var ph = Math.random() * Math.PI;
    sVel.push(Math.sin(ph) * Math.cos(a) * 0.05, Math.cos(ph) * 0.07 + Math.random() * 0.04, Math.sin(ph) * Math.sin(a) * 0.04);
  }
  var sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sData, 3));
  var sMat   = new THREE.PointsMaterial({ color: 0xffd335, size: 0.1, transparent: true, opacity: 0 });
  var sparks = new THREE.Points(sGeo, sMat);
  sparks.position.set(PW / 2 + 0.1, 1.5, 0.5);
  book.add(sparks);

  // Near-book floating clouds
  for (var ci = 0; ci < 4; ci++) {
    var cvc = document.createElement('canvas');
    cvc.width = cvc.height = 128;
    var ccc = cvc.getContext('2d');
    [[64,64,28],[40,70,18],[90,70,18],[52,50,14],[76,50,14]].forEach(function(p) {
      ccc.globalAlpha = 0.9;
      ccc.beginPath(); ccc.arc(p[0], p[1], p[2], 0, Math.PI * 2); ccc.fill();
    });
    var csp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cvc), transparent: true, opacity: 0.6 }));
    var ca  = (ci / 4) * Math.PI * 2;
    csp.scale.set(2, 0.85, 1);
    csp.position.set(Math.cos(ca) * 4.8, 0.5 + Math.random() * 1.5, Math.sin(ca) * 2.5);
    csp.userData = { baseY: csp.position.y, phase: Math.random() * Math.PI * 2, speed: 0.25 + Math.random() * 0.25 };
    bookScene.add(csp);
  }

  // Background star field in book scene
  var bsGeo = new THREE.BufferGeometry();
  var bsPos = [];
  for (var bi = 0; bi < 120; bi++)
    bsPos.push((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 10);
  bsGeo.setAttribute('position', new THREE.Float32BufferAttribute(bsPos, 3));
  bookScene.add(new THREE.Points(bsGeo, new THREE.PointsMaterial({ color: 0xffd335, size: 0.06, transparent: true, opacity: 0.75 })));

  // ── ANIMATION STATE ────────────────────────────────────
  var flipAngle = 0, flipDir = 1, paused = false, pausedAt = 0;
  var FLIP_SPEED = 0.012;

  var bunnyOut = 0, bunnyTgt = 0, sparkActive = false, sparkLife = 0;
  var curRotY = 0.20, bookTgtRotY = 0.20;
  var scrollY = 0;

  window.addEventListener('scroll', function() { scrollY = window.scrollY; }, { passive: true });

  var heroEl = document.getElementById('hero');
  if (heroEl) {
    heroEl.addEventListener('mousemove', function(e) {
      var r = heroEl.getBoundingClientRect();
      bookTgtRotY = ((e.clientX - r.left) / r.width - 0.5) * 0.7 + 0.18;
    });
  }

  window.addEventListener('resize', function() {
    skyRenderer.setSize(window.innerWidth, window.innerHeight);
    skyCam.aspect = window.innerWidth / window.innerHeight;
    skyCam.updateProjectionMatrix();
  });

  // ── RENDER LOOP ────────────────────────────────────────
  (function loop() {
    requestAnimationFrame(loop);
    var now     = Date.now() * 0.001;
    var maxScr  = Math.max(document.body.scrollHeight - window.innerHeight, 1);
    var scrollP = Math.min(scrollY / maxScr, 1);
    var skyCol  = computeSkyCol(scrollP);

    // ─ SKY PASS ─────────────────────────────────────────
    skyRenderer.setClearColor(skyCol);
    skyCam.position.x = Math.sin(now * 0.04) * 0.6;
    skyCam.position.y = -scrollP * 10;
    goldStars.material.opacity  = 0.55 + Math.sin(now * 1.4) * 0.2;
    whiteStars.material.opacity = 0.50 + Math.sin(now * 0.9 + 1) * 0.2;
    goldStars.rotation.y  = now * 0.003;
    whiteStars.rotation.y = now * 0.002;
    skyClouds.forEach(function(c) {
      c.position.x += c.userData.speed * 0.006;
      c.position.y  = c.userData.baseY - scrollP * 10 + Math.sin(now * 0.2 + c.userData.phase) * 0.4;
      if (c.position.x > 48) c.position.x = -48;
    });
    skyRenderer.render(skyScene, skyCam);

    // ─ BOOK PASS ─────────────────────────────────────────
    if (bookRenderer) {
      // KEY: same sky colour → canvas boundary vanishes
      bookRenderer.setClearColor(0x000000, 0); /* fully transparent — bg-canvas sky shows through */

      // Page flip
      if (!paused) {
        flipAngle += FLIP_SPEED * flipDir;
        if (flipAngle >= Math.PI) { flipAngle = Math.PI; flipDir = -1; paused = true; pausedAt = now; }
        else if (flipAngle <= 0)  { flipAngle = 0;       flipDir =  1; paused = true; pausedAt = now; }
      } else if (now - pausedAt > 1.8) {
        paused = false;
      }

      flipGroup.rotation.z = flipAngle;
      flipFront.visible    = flipAngle < 0.52 * Math.PI;
      flipBack.visible     = flipAngle >= 0.48 * Math.PI;

      // Bunny appears when page is fully open
      // Bunny visible when page is mostly open (near 0) or fully closed (near PI)
      // Hidden only during the middle of the flip arc
      bunnyTgt = (flipAngle < 0.55 || flipAngle > 2.6) ? 1 : 0;

      var prevOut = bunnyOut;
      bunnyOut += (bunnyTgt - bunnyOut) * 0.04;

      // Spark burst trigger
      if (prevOut < 0.45 && bunnyOut >= 0.45 && !sparkActive) {
        sparkActive = true;
        sparkLife   = 0;
        for (var si = 0; si < SC; si++) { sData[si*3] = 0; sData[si*3+1] = 0; sData[si*3+2] = 0; }
        sGeo.attributes.position.needsUpdate = true;
      }

      // Bunny pops out above the book — large enough to be clearly visible
      var hop = Math.sin(now * 2.8) * 0.18 * bunnyOut;
      var sc2 = bunnyOut;
      if (bunnyIs3D) {
        var baseScale = bunnyObj.userData.baseScale || 1;
        bunnyObj.scale.setScalar(sc2 * baseScale);
        bunnyObj.rotation.y = now * 0.6; // slow spin so the 3D shape reads clearly
      } else {
        bunnyObj.scale.set(sc2 * 3.0, sc2 * 3.5, 1);
      }
      bunnyObj.position.y = 0.4 + bunnyOut * 3.2 + hop;
      bunnyObj.position.z = 0.5 + bunnyOut * 1.8;

      bunnyShadow.material.opacity = bunnyOut * 0.55;

      ringMat.opacity  = bunnyOut * 0.65;
      ring.rotation.z  = now * 0.9;
      ring.scale.setScalar(0.4 + bunnyOut + Math.sin(now * 2) * 0.08 * bunnyOut);

      // Sparkle life
      if (sparkActive) {
        sparkLife += 0.025;
        for (var ki = 0; ki < SC; ki++) {
          sData[ki*3]   += sVel[ki*3];
          sData[ki*3+1] += sVel[ki*3+1];
          sData[ki*3+2] += sVel[ki*3+2];
          sVel[ki*3+1]  -= 0.001;
        }
        sGeo.attributes.position.needsUpdate = true;
        sMat.opacity = Math.max(0, 1 - sparkLife * 1.5);
        if (sparkLife >= 1) { sparkActive = false; sMat.opacity = 0; }
      }

      // Book float + mouse-track rotation
      book.position.y = Math.sin(now * 0.65) * 0.22;
      curRotY += (bookTgtRotY - curRotY) * 0.04;
      book.rotation.y = curRotY;

      // Scroll tilt (book tilts back as user scrolls away from hero)
      var heroP = Math.min(scrollY / (window.innerHeight || 1), 1);
      book.rotation.x = -0.26 - heroP * 0.35;

      // Book-scene clouds bob
      bookScene.children.forEach(function(obj) {
        if (obj.isSprite && obj.userData.baseY !== undefined)
          obj.position.y = obj.userData.baseY + Math.sin(now * obj.userData.speed + obj.userData.phase) * 0.3;
      });

      magicL.intensity = 3.0 + Math.sin(now * 2.1) * 1.2;

      bookRenderer.render(bookScene, bookCam);
    }
  })();
}
