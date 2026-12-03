// 3D-Laptop für den Startbereich.
// Ablauf beim Scrollen: Laptop geschlossen → Deckel öffnet sich → Logo auf dem Bildschirm
// → Kamera fährt in den Bildschirm → dort baut sich ein Wireframe auf (Schritt 1 · Struktur).
// Der Laptop ist komplett aus Code gebaut und frei erfunden (kein echtes Markenmodell).

import * as THREE from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DEMO, drawDesktopPart, drawTablet, drawPhone } from './demoSite.js';

const COLORS = { bordeaux: '#8F1838', black: '#090909', silver: '#D8D8D8' };
const LOGO_RATIO = 619 / 795; // Höhe / Breite des Logos

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (t) => t * t * (3 - 2 * t);

export function initLaptopScene({ canvas, logoUrl, reduceMotion, isMobile }) {
  // ---------- Renderer, Szene, Kamera ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.NeutralToneMapping; // natürliche Farben, kein "Kino-Look"
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.black);
  scene.fog = new THREE.Fog(COLORS.black, 70, 140);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);

  // ---------- Licht: wie ein Schreibtisch unter einer Lampe ----------
  const key = new THREE.DirectionalLight('#fff4e6', 2.6);  // warmes Hauptlicht von oben links
  key.position.set(-18, 40, 22);
  key.castShadow = true;
  key.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 120 });
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  scene.add(key);
  addLight(scene, '#dfe6ee', 0.7, [30, 15, 20]);  // kühles Aufhelllicht
  addLight(scene, '#ffffff', 0.5, [0, 12, -40]);  // Kante von hinten

  // Tischplatte: dunkle, matte Fläche, die Licht und Schatten aufnimmt
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.92, metalness: 0 }),
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.19;
  desk.receiveShadow = true;
  scene.add(desk);

  // ---------- Materialien: gebürstetes Aluminium, schwarze Tasten ----------
  const mat = {
    shell: new THREE.MeshPhysicalMaterial({ color: '#a7aaae', metalness: 1, roughness: 0.42 }),
    edge: new THREE.MeshPhysicalMaterial({ color: '#c5c7ca', metalness: 1, roughness: 0.3 }),
    key: new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.7, metalness: 0.05 }),
    deck: new THREE.MeshStandardMaterial({ color: '#9da0a4', roughness: 0.5, metalness: 1 }),
    trackpad: new THREE.MeshPhysicalMaterial({ color: '#a2a5a9', metalness: 0.9, roughness: 0.32 }),
    bezel: new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.6, metalness: 0 }),
    device: new THREE.MeshPhysicalMaterial({ color: '#2a2b2e', metalness: 0.9, roughness: 0.35 }),
  };

  // ---------- Laptop: Unterteil ----------
  const WIDTH = 30, DEPTH = 21, CORNER = 1.3;
  const laptop = new THREE.Group();
  scene.add(laptop);

  const baseHeight = 0.9;
  laptop.add(new THREE.Mesh(roundedSlab(WIDTH, DEPTH, CORNER, baseHeight, 0.18), [mat.shell, mat.edge]));
  const deckY = baseHeight + 0.18;

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(27, 11.2), mat.deck);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, deckY + 0.005, -3.6);
  laptop.add(deck);

  // Tastatur: 5 Reihen × 13 Tasten, in der letzten Reihe Platz für die Leertaste
  const ROWS = 5, COLS = 13, KEY_GAP = 1.95, ROW_GAP = 1.85, FIRST_ROW_Z = -8;
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(1.55, 0.18, 1.45, 2, 0.12), mat.key, ROWS * COLS + 1);
  const m = new THREE.Matrix4();
  let keyCount = 0;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const isSpacebarGap = row === ROWS - 1 && col > 3 && col < 9;
      if (isSpacebarGap) continue;
      m.makeTranslation((col - (COLS - 1) / 2) * KEY_GAP, deckY + 0.1, FIRST_ROW_Z + row * ROW_GAP);
      keys.setMatrixAt(keyCount++, m);
    }
  }
  keys.count = keyCount;
  laptop.add(keys);

  const spacebar = new THREE.Mesh(new RoundedBoxGeometry(9.4, 0.18, 1.45, 2, 0.12), mat.key);
  spacebar.position.set(0, deckY + 0.1, FIRST_ROW_Z + (ROWS - 1) * ROW_GAP);
  laptop.add(spacebar);

  const trackpad = new THREE.Mesh(roundedSlab(11, 6.2, 0.6, 0.02, 0.03), mat.trackpad);
  trackpad.position.set(0, deckY - 0.02, 5.6);
  laptop.add(trackpad);

  // ---------- Laptop: Deckel (dreht sich um die hintere Kante) ----------
  const lid = new THREE.Group();
  lid.position.set(0, deckY + 0.06, -DEPTH / 2);
  laptop.add(lid);

  const lidThickness = 0.45;
  const lidGeometry = roundedSlab(WIDTH, DEPTH, CORNER, lidThickness, 0.16);
  lidGeometry.translate(0, 0, DEPTH / 2);
  lid.add(new THREE.Mesh(lidGeometry, [mat.shell, mat.edge]));

  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH - 1.2, DEPTH - 1.2), mat.bezel);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.set(0, -0.17, DEPTH / 2);
  lid.add(bezel);

  // Bildschirm: wird per 2D-Canvas bemalt (siehe drawScreen)
  const SCREEN_W = 27, SCREEN_H = SCREEN_W * 10 / 16;
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1600;
  screenCanvas.height = 1000;
  const ctx = screenCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = 8;
  const screenMaterial = new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMaterial);
  screen.rotation.x = Math.PI / 2;
  screen.position.set(0, -0.24, DEPTH / 2 + 0.5);
  lid.add(screen);

  // Logo (für Deckel und Bildschirm)
  const logoCanvas = document.createElement('canvas');
  logoCanvas.width = 1024;
  logoCanvas.height = Math.round(1024 * LOGO_RATIO);
  const logoTexture = new THREE.CanvasTexture(logoCanvas);
  logoTexture.colorSpace = THREE.SRGBColorSpace;
  logoTexture.anisotropy = 8;

  const lidLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2 * LOGO_RATIO),
    new THREE.MeshPhysicalMaterial({ map: logoTexture, transparent: true, metalness: 0.7, roughness: 0.25, clearcoat: 1 }),
  );
  lidLogo.rotation.x = -Math.PI / 2;
  lidLogo.position.set(0, lidThickness + 0.17, DEPTH / 2);
  lid.add(lidLogo);

  const logoImage = new Image();
  logoImage.addEventListener('load', () => {
    logoCanvas.getContext('2d').drawImage(logoImage, 0, 0, logoCanvas.width, logoCanvas.height);
    logoTexture.needsUpdate = true;
    drawScreen(true);
  });
  logoImage.src = logoUrl;

  // Der Laptop wirft einen Schatten auf den Tisch
  laptop.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  // ---------- Schritt 3: Tablet und Handy (frei erfundene Geräte) ----------
  function makeDevice({ bodyW, bodyH, depth, radius, screenW, screenH, canvasW, canvasH, draw }) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(bodyW, bodyH, depth, 4, radius), mat.device);
    body.castShadow = true;
    group.add(body);
    const c = document.createElement('canvas');
    c.width = canvasW;
    c.height = canvasH;
    draw(c.getContext('2d'), canvasW, canvasH);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const display = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW, screenH),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
    );
    display.position.z = depth / 2 + 0.01;
    group.add(display);
    group.visible = false;
    scene.add(group);
    return group;
  }

  const tablet = makeDevice({
    bodyW: 15.8, bodyH: 21, depth: 0.7, radius: 0.9,
    screenW: 14.4, screenH: 19.2, canvasW: 900, canvasH: 1200, draw: drawTablet,
  });
  const phone = makeDevice({
    bodyW: 7.4, bodyH: 15, depth: 0.8, radius: 1.0,
    screenW: 6.6, screenH: 13.2, canvasW: 600, canvasH: 1200, draw: drawPhone,
  });
  // Endpositionen (werden in buildKeyframes je nach Fensterform gesetzt)
  const deviceHome = { tablet: new THREE.Vector3(), phone: new THREE.Vector3(), tabletRot: 0, phoneRot: 0 };

  function placeDevices(t) {
    // t: 0 = unsichtbar unten, 1 = an ihrem Platz. Tablet zuerst, Handy kurz danach.
    const tt = smooth(clamp(t * 1.6));
    const tp = smooth(clamp(t * 1.6 - 0.6));
    tablet.visible = tt > 0.001;
    phone.visible = tp > 0.001;
    tablet.position.copy(deviceHome.tablet).add(tmpDrop.set(0, -(1 - tt) * 28, 0));
    phone.position.copy(deviceHome.phone).add(tmpDrop.set(0, -(1 - tp) * 28, 0));
    tablet.rotation.set(-(1 - tt) * 0.5, deviceHome.tabletRot, 0);
    phone.rotation.set(-(1 - tp) * 0.5, deviceHome.phoneRot, 0);
  }
  const tmpDrop = new THREE.Vector3();

  // ---------- Zustand der Animation ----------
  // p = Scroll-Fortschritt (0–1), lid = Deckel offen, boot = Bildschirm an,
  // build = Wireframe-Aufbau (Schritt 1), design = fertiges Design (Schritt 2),
  // devices = Tablet und Handy kommen dazu (Schritt 3)
  const state = { p: 0, lid: 0, boot: 0, build: 0, design: 0, devices: 0 };
  let lastBoot = -1, lastBuild = -1, lastDesign = -1;

  const WIREFRAME_BOXES = [
    // x, y, Breite, Höhe, Beschriftung
    [80, 60, 1440, 70, 'Navigation'],
    [80, 190, 760, 90, 'Überschrift'],
    [80, 300, 600, 40, 'Kurzer Text'],
    [80, 360, 260, 70, 'Button'],
    [900, 190, 620, 360, 'Bild / 3D'],
    [80, 620, 450, 300, 'Leistung'],
    [575, 620, 450, 300, 'Leistung'],
    [1070, 620, 450, 300, 'Leistung'],
  ];

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawScreen(force) {
    const { boot, build, design } = state;
    if (!force && Math.abs(boot - lastBoot) < 0.004 && Math.abs(build - lastBuild) < 0.004
      && Math.abs(design - lastDesign) < 0.004) return;
    lastBoot = boot;
    lastBuild = build;
    lastDesign = design;

    const w = screenCanvas.width, h = screenCanvas.height;
    ctx.fillStyle = '#050506';
    ctx.fillRect(0, 0, w, h);

    // Startbild: Logo mit Bordeaux-Schimmer, verschwindet, sobald das Wireframe kommt
    const logoAlpha = clamp(boot * 1.6) * (1 - clamp(build * 3));
    if (logoAlpha > 0) {
      ctx.globalAlpha = logoAlpha;
      const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 520);
      glow.addColorStop(0, 'rgba(143,24,56,0.35)');
      glow.addColorStop(1, 'rgba(143,24,56,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      const lw = 420, lh = lw * LOGO_RATIO;
      ctx.drawImage(logoCanvas, w / 2 - lw / 2, h / 2 - lh / 2 - 20, lw, lh);
      ctx.globalAlpha = 1;
    }

    // Schritt 1: Wireframe mit Raster und Platzhalter-Kästen
    if (build > 0) {
      ctx.globalAlpha = clamp(build * 2);
      ctx.fillStyle = '#0b0b0c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(216,216,216,0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.globalAlpha = 1;

      // Schritt 2: Seite wird hell, Kästen verwandeln sich nacheinander ins fertige Design
      const pageAlpha = smooth(clamp(design * 2.5));
      if (pageAlpha > 0) {
        ctx.globalAlpha = pageAlpha;
        ctx.fillStyle = DEMO.page;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
      }

      WIREFRAME_BOXES.forEach(([x, y, bw, bh, label], i) => {
        const appear = clamp((build - 0.12 - i * 0.07) / 0.25);
        if (appear <= 0) return;
        const designed = smooth(clamp((design - 0.15 - i * 0.06) / 0.3));
        if (designed > 0) {
          ctx.save();
          ctx.globalAlpha = designed;
          ctx.translate(0, (1 - designed) * 18); // leicht von unten einschweben
          drawDesktopPart(ctx, i, x, y, bw, bh);
          ctx.restore();
        }
        if (designed >= 1) return;
        const a = smooth(appear) * (1 - designed);
        const yy = y + (1 - smooth(appear)) * 30;
        ctx.globalAlpha = a;
        roundRect(x, yy, bw, bh, 10);
        ctx.fillStyle = 'rgba(216,216,216,0.06)';
        ctx.fill();
        ctx.setLineDash([12, 10]);
        ctx.strokeStyle = 'rgba(216,216,216,0.55)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(216,216,216,0.6)';
        ctx.font = '500 26px system-ui, sans-serif';
        ctx.fillText(label, x + 22, yy + 42);
      });
      ctx.globalAlpha = 1;
    }
    screenTexture.needsUpdate = true;
  }
  // ---------- Kamerafahrt ----------
  const LID_OPEN_ANGLE = THREE.MathUtils.degToRad(-108);

  // Position und Blickrichtung des Bildschirms bei offenem Deckel (für den Flug "in den Bildschirm")
  function getScreenPose() {
    const saved = [lid.rotation.x, laptop.rotation.x, laptop.rotation.y, laptop.position.y];
    lid.rotation.x = LID_OPEN_ANGLE;
    laptop.rotation.set(0, 0, 0);
    laptop.position.y = 0;
    laptop.updateMatrixWorld(true);

    const center = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    screen.getWorldPosition(center);
    screen.getWorldQuaternion(quat);
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(quat);

    [lid.rotation.x, laptop.rotation.x, laptop.rotation.y, laptop.position.y] = saved;
    laptop.updateMatrixWorld(true);
    return { center, normal };
  }

  // Stationen der Kamerafahrt, passend zum Seitenverhältnis des Fensters
  function buildKeyframes() {
    const aspect = camera.aspect;
    const wide = aspect > 1.15;               // Desktop: Laptop rechts neben dem Text
    const offsetX = wide ? -10 : 0;
    const screenPose = getScreenPose();

    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distForHeight = SCREEN_H / 2 / tanHalfFov;
    const distForWidth = SCREEN_W / 2 / (tanHalfFov * aspect);
    // Ganzer Bildschirm sichtbar, mit etwas Rand für die Kopfzeile
    const fitDist = Math.max(distForHeight, distForWidth) * 1.2;

    // Hochformat (Handy): weiter weg, damit der Laptop ganz ins Bild passt
    const zoom = wide ? 1 : Math.max(1, (1.6 / aspect) * 0.62);
    scene.fog.near = 70 * zoom;
    scene.fog.far = 150 * zoom;
    const lift = wide ? 0 : 15 * (zoom - 1);

    const screenDist = aspect < 1 ? distForWidth * 1.06 : fitDist;
    const insideScreen = screenPose.center.clone().addScaledVector(screenPose.normal, screenDist).toArray();
    const screenCenter = screenPose.center.toArray();

    // Schritt 3: Kamera fährt wieder heraus, Tablet und Handy stehen neben dem Laptop.
    // Breites Fenster: Geräte rechts (links liegt die Textkarte). Hochformat: Geräte vor dem Laptop.
    const layout = wide
      ? { tablet: [23, 10.5, 0], tabletRot: -0.35, phone: [13, 7.5, 13], phoneRot: -0.2, minX: -16, maxX: 32 }
      : { tablet: [-7, 10.5, 14], tabletRot: 0.12, phone: [8, 7.5, 20], phoneRot: -0.18, minX: -16, maxX: 16 };
    deviceHome.tablet.fromArray(layout.tablet);
    deviceHome.phone.fromArray(layout.phone);
    deviceHome.tabletRot = layout.tabletRot;
    deviceHome.phoneRot = layout.phoneRot;

    const spanW = (layout.maxX - layout.minX) * (wide ? 1.6 : 1.15); // breit: Platz für die Ablauf-Leiste rechts
    const centerX = (layout.minX + layout.maxX) / 2;
    const dist = Math.max(spanW / (2 * tanHalfFov * aspect), (wide ? 34 : 52) / (2 * tanHalfFov));
    const visW = 2 * dist * tanHalfFov * aspect;
    const visH = 2 * dist * tanHalfFov;
    const allTgt = [centerX - (wide ? 0.04 * visW : 0), 9 - (wide ? 0 : 0.2 * visH), 2];
    const allPos = [allTgt[0] + 4, allTgt[1] + dist * 0.2, allTgt[2] + dist * 0.98];

    // "at" = wie weit gescrollt wurde, in Bildschirmhöhen. So verschiebt ein neuer Abschnitt
    // die bisherigen Stationen nicht. Umrechnung in den Fortschritt p (0–1) passiert unten.
    const base = { lid: 1, boot: 1, build: 0, design: 0, devices: 0 };
    const frames = [
      { ...base, at: 0,    pos: [offsetX + 6, 34 * zoom + lift * 1.45, 50 * zoom], tgt: [offsetX, -1 + lift * 1.45, 1], lid: 0, boot: 0 },
      { ...base, at: 1.08, pos: [offsetX + 2, 18 * zoom + lift, 52 * zoom],        tgt: [offsetX, 6 + lift, -2] },
      { ...base, at: 2.23, pos: [offsetX * 1.1, 12 + lift, 46 * zoom],             tgt: [offsetX * 1.1, 8 + lift, -6] },
      // ab hier ist die Kamera im Bildschirm
      { ...base, at: 3.1,  pos: insideScreen, tgt: screenCenter, build: 0.35 },
      { ...base, at: 3.6,  pos: insideScreen, tgt: screenCenter, build: 1 },             // Schritt 1 fertig
      { ...base, at: 3.9,  pos: insideScreen, tgt: screenCenter, build: 1 },
      { ...base, at: 4.65, pos: insideScreen, tgt: screenCenter, build: 1, design: 1 },  // Schritt 2 fertig
      { ...base, at: 4.95, pos: insideScreen, tgt: screenCenter, build: 1, design: 1 },
      // wieder heraus, Geräte kommen dazu
      { ...base, at: 5.55, pos: allPos, tgt: allTgt, build: 1, design: 1, devices: 0.3 },
      { ...base, at: 5.95, pos: allPos, tgt: allTgt, build: 1, design: 1, devices: 1 },  // Schritt 3 fertig
    ];

    const story = document.getElementById('story');
    rangeVh = Math.max(
      (story.offsetHeight - window.innerHeight) / window.innerHeight,
      frames[frames.length - 1].at + 0.01,
    );
    const last = frames[frames.length - 1];
    frames.push({ ...last, at: rangeVh }); // Endbild halten bis zum Ende der Geschichte
    restP = 2.23 / rangeVh;                // Standbild bei "weniger Bewegung"
    return frames.map((f) => ({ ...f, p: f.at / rangeVh }));
  }

  let rangeVh = 6;
  let restP = 0.5;

  let keyframes = [];

  function sampleKeyframes(p) {
    let i = 0;
    while (i < keyframes.length - 2 && p > keyframes[i + 1].p) i++;
    const a = keyframes[i], b = keyframes[i + 1];
    const t = smooth(clamp((p - a.p) / (b.p - a.p)));
    const mix = (x, y) => x + (y - x) * t;
    return {
      pos: a.pos.map((v, k) => mix(v, b.pos[k])),
      tgt: a.tgt.map((v, k) => mix(v, b.tgt[k])),
      lid: mix(a.lid, b.lid),
      boot: mix(a.boot, b.boot),
      build: mix(a.build, b.build),
      design: mix(a.design, b.design),
      devices: mix(a.devices, b.devices),
    };
  }

  // Scroll-Fortschritt über die ganze Geschichte (#story)
  let scrollTarget = 0;
  if (!reduceMotion) {
    ScrollTrigger.create({
      trigger: '#story',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => { scrollTarget = self.progress; },
    });
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    keyframes = buildKeyframes();
    if (reduceMotion) scrollTarget = restP; // ohne Animation: ruhiges Standbild mit offenem Laptop
  }
  window.addEventListener('resize', resize);
  resize();

  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const start = sampleKeyframes(scrollTarget);
  state.p = scrollTarget;
  camPos.fromArray(start.pos);
  camTarget.fromArray(start.tgt);

  // ---------- Render-Schleife ----------
  const timer = new THREE.Timer();
  let visible = !document.hidden;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

  // Leistungsschutz: wenn es ruckelt, Auflösung schrittweise senken
  let frames = 0, frameTime = 0, slowSeconds = 0;

  function tick(timestamp) {
    timer.update(timestamp);
    if (!visible) return;
    const dt = Math.min(timer.getDelta(), 0.05);
    const elapsed = timer.getElapsed();

    state.p += (scrollTarget - state.p) * (1 - Math.pow(0.0015, dt));
    const frame = sampleKeyframes(state.p);
    const follow = 1 - Math.pow(0.002, dt);
    camPos.lerp(tmp.fromArray(frame.pos), follow);
    camTarget.lerp(tmp.fromArray(frame.tgt), follow);
    state.lid = frame.lid;
    state.boot = frame.boot;
    state.build = frame.build;
    state.design = frame.design;
    state.devices = frame.devices;

    lid.rotation.x = LID_OPEN_ANGLE * smooth(state.lid);
    placeDevices(state.devices);

    const scrolledVh = state.p * rangeVh;
    // Laptop steht schräg auf dem Tisch und dreht sich beim Aufklappen zum Betrachter
    const intro = 1 - clamp(scrolledVh / 1.08);
    laptop.rotation.y = -0.35 * smooth(intro);

    camera.position.copy(camPos);
    camera.lookAt(camTarget);

    screenMaterial.color.setScalar(0.25 + 0.75 * clamp(state.boot));
    drawScreen(false);
    renderer.render(scene, camera);

    frames++;
    frameTime += dt;
    if (frameTime > 1) {
      const fps = frames / frameTime;
      frames = 0;
      frameTime = 0;
      if (fps < 40 && pixelRatio > 1) {
        slowSeconds++;
        if (slowSeconds > 1) {
          pixelRatio = Math.max(1, pixelRatio - 0.25);
          renderer.setPixelRatio(pixelRatio);
          resize();
          slowSeconds = 0;
        }
      } else {
        slowSeconds = 0;
      }
    }
  }

  renderer.compileAsync(scene, camera)
    .catch(() => {})
    .finally(() => {
      document.body.classList.add('ready');
      renderer.setAnimationLoop(tick);
    });
}

// ---------- Hilfsfunktionen ----------

function addLight(scene, color, intensity, [x, y, z]) {
  const light = new THREE.DirectionalLight(color, intensity);
  light.position.set(x, y, z);
  scene.add(light);
}

// Flache Platte mit abgerundeten Ecken (für Gehäuse, Deckel, Trackpad)
function roundedSlab(w, h, r, depth, bevel) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}
