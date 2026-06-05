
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
    bookRenderer = new THREE.WebGLRenderer({ canvas: bookCanvas, antialias: true, alpha: false });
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

  var tl = new THREE.TextureLoader();

  // Loads image onto cream-coloured canvas to prevent PNG-alpha gaps on pages
  function solidTex(url, cb) {
    var img = new Image();
    img.onload = function() {
      var c = document.createElement('canvas');
      c.width = 512; c.height = 768;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#fff8f0';
      ctx.fillRect(0, 0, 512, 768);
      ctx.drawImage(img, 0, 0, 512, 768);
      cb(new THREE.CanvasTexture(c));
    };
    img.onerror = function() { cb(tl.load(url)); };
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
  var bunnySpr = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tl.load('bunny_character.png'),
    transparent: true,
    alphaTest: 0.35
  }));
  bunnySpr.scale.set(0, 0, 1);
  bunnySpr.position.set(PW / 2 + 0.1, 0.3, 0.3);
  book.add(bunnySpr);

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
      bookRenderer.setClearColor(skyCol);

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
      if      (paused && flipAngle < 0.01) bunnyTgt = 1;
      else if (!paused && flipAngle > 0.3) bunnyTgt = 0;
      else if (flipAngle < 0.3)            bunnyTgt = 1;
      else                                 bunnyTgt = 0;

      var prevOut = bunnyOut;
      bunnyOut += (bunnyTgt - bunnyOut) * 0.045;

      // Spark burst trigger
      if (prevOut < 0.45 && bunnyOut >= 0.45 && !sparkActive) {
        sparkActive = true;
        sparkLife   = 0;
        for (var si = 0; si < SC; si++) { sData[si*3] = 0; sData[si*3+1] = 0; sData[si*3+2] = 0; }
        sGeo.attributes.position.needsUpdate = true;
      }

      // Bunny floats above the book — no card, no frame
      var hop = Math.sin(now * 2.8) * 0.13 * bunnyOut;
      var sc2 = bunnyOut;
      bunnySpr.scale.set(sc2 * 1.8, sc2 * 2.25, 1);
      bunnySpr.position.y = 0.3 + bunnyOut * 2.6 + hop;
      bunnySpr.position.z = 0.3 + bunnyOut * 1.6;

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
