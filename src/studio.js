import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* 3D-Studio-Showcase unter dem Hero.
   Aufruf: initStudio(document.querySelector('[data-studio]'), { reduced }) */
export async function initStudio(root, { reduced = false } = {}) {
    if (document.fonts?.ready) await document.fonts.ready;   // Schriften für die Canvas-Texte

  /* ================= Setup ================= */
  const ACCENT = '#8F1838', SILVER = '#D8D8D8';
  const viewport = root.querySelector('.st__viewport');
  const canvas = viewport.querySelector('canvas');
  const reduce = reduced;
  const coarse = matchMedia('(pointer: coarse)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { root.classList.add('is-fallback'); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));   // begrenzte DPR
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const ANISO = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.fog = new THREE.Fog(0x0c0c0e, 11, 24);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.35, 10);

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, {
    enableDamping: true, dampingFactor: 0.06, enablePan: false,
    rotateSpeed: 0.7, zoomSpeed: 0.6, enableZoom: coarse,  // Touch: Zwei-Finger-Zoom
    minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15,
    minPolarAngle: 0.8, maxPolarAngle: 2.05,
  });
  // Auf Touch: waagerecht wischen dreht, senkrecht scrollt weiter die Seite
  if (coarse) canvas.style.touchAction = 'pan-y';

  /* ================= Licht ================= */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0a0a0a, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe3ea, 1.1); rim.position.set(-5, 3, -4); scene.add(rim);
  const spot = new THREE.SpotLight(ACCENT, 70, 0, 0.62, 1, 2);
  spot.position.set(-3.8, -2.4, 3.6); spot.target.position.set(0.6, 0.3, 0);
  scene.add(spot, spot.target);

  /* ================= Hilfsfunktionen ================= */
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
    return t;
  }
  function rr(_, ctx, X, Y, W, H, R) { ctx.beginPath(); ctx.roundRect(X, Y, W, H, R); }
  const FONT = '"Inter Tight",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  const SERIF = '"Instrument Serif",Georgia,serif';
  const fadeMats = [];   // Materialien, die im Struktur-Modus ausgeblendet werden
  function track(m) { m.transparent = true; m.userData.base = m.opacity; fadeMats.push(m); return m; }

  function textPlane(w, h, px, draw) {
    const t = canvasTex(Math.round(w * px), Math.round(h * px), draw);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), track(new THREE.MeshBasicMaterial({ map: t, toneMapped: false, depthWrite: false })));
  }

  /* Gebürstetes Metall: feine horizontale Streifen als Rauheits-Map */
  const brushed = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#7a7a7a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = 90 + Math.random() * 90 | 0;
      x.fillStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * 0.35})`;
      x.fillRect(Math.random() * w - 60, Math.random() * h, 40 + Math.random() * 260, 1);
    }
  });
  brushed.colorSpace = THREE.NoColorSpace;
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;

  const M = {
    metal: track(new THREE.MeshPhysicalMaterial({ color: 0xcdd0d4, metalness: 1, roughness: 0.42, roughnessMap: brushed, clearcoat: 0.25, clearcoatRoughness: 0.3 })),
    glass: track(new THREE.MeshPhysicalMaterial({ color: 0x18181c, metalness: 0.15, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, opacity: 0.88, specularIntensity: 1 })),
    smoke: track(new THREE.MeshPhysicalMaterial({ color: 0x1b1b20, metalness: 0.2, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, opacity: 0.8 })),
    accent: track(new THREE.MeshPhysicalMaterial({ color: ACCENT, metalness: 0.25, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 })),
    ringBg: track(new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.4, roughness: 0.5 })),
  };
  const lineSilver = new THREE.LineBasicMaterial({ color: SILVER, transparent: true, opacity: 0, depthWrite: false });
  const lineAccent = new THREE.LineBasicMaterial({ color: 0xc0405e, transparent: true, opacity: 0, depthWrite: false });

  function addEdges(obj, mat) {
    const meshes = []; obj.traverse(o => { if (o.isMesh) meshes.push(o); });
    meshes.forEach(m => m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 10), mat)));
    return obj;
  }
  const box = (w, h, d, r, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);

  /* ================= Komposition ================= */
  const tilt = new THREE.Group(); scene.add(tilt);
  const comp = new THREE.Group(); tilt.add(comp);
  const layers = [];   // { obj, x, y, z, ez, float }
  function layer(obj, x, y, z, ez, float = 0) {
    obj.position.set(x, y, z); comp.add(obj);
    layers.push({ obj, x, y, z, ez, float, phase: Math.random() * 6.28 });
    return obj;
  }

  // 1 · Rahmen aus gebürstetem Metall
  layer(addEdges(box(4.36, 2.86, 0.06, 0.16, M.metal), lineSilver), 0, 0, -0.09, -0.7);

  // 2 · Rauchglas-Karte
  layer(addEdges(box(4.2, 2.7, 0.07, 0.14, M.glass), lineSilver), 0, 0, 0, 0);

  // 3 · UI-Inhalt (Website-Oberfläche)
  const screen = textPlane(4.02, 2.52, 400, (x, w, h) => {
    const s = w / 4.02 / 100;  // Pixel je "Einheit"
    rr(0, x, 0, 0, w, h, 12 * s); x.fillStyle = 'rgba(14,14,17,.92)'; x.fill();
    // Navigation
    x.fillStyle = '#ffffff'; x.font = `600 ${15 * s}px ${FONT}`; x.fillText('alb-it', 24 * s, 34 * s);
    x.fillStyle = '#8d8d93'; x.font = `500 ${10 * s}px ${FONT}`;
    let nx = 132 * s;
    ['Leistungen', 'Beispiele', 'Preise'].forEach(t => { x.fillText(t, nx, 33 * s); nx += x.measureText(t).width + 16 * s; });
    rr(0, x, 330 * s, 18 * s, 54 * s, 22 * s, 11 * s); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = s; x.stroke();
    x.fillStyle = '#e8e8ec'; x.font = `500 ${9 * s}px ${FONT}`; x.fillText('Anfragen', 339 * s, 32.5 * s);
    x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, 52 * s, w, s * .8);
    // Headline
    x.fillStyle = '#8d8d93'; x.font = `500 ${8.5 * s}px ${FONT}`; x.fillText('WEBDESIGN · DÜSSELDORF', 24 * s, 88 * s);
    x.fillStyle = '#ffffff'; x.font = `600 ${24 * s}px ${FONT}`;
    x.fillText('Websites, die', 24 * s, 122 * s);
    x.fillText('Kunden', 24 * s, 152 * s);
    const kw = x.measureText('Kunden ').width;
    x.fillStyle = '#D8D8D8'; x.font = `italic 400 ${29 * s}px ${SERIF}`; x.fillText('gewinnen.', 24 * s + kw, 152 * s);
    // Fließtext-Zeilen
    x.fillStyle = 'rgba(255,255,255,.14)';
    [150, 132, 96].forEach((L, i) => { rr(0, x, 24 * s, (172 + i * 11) * s, L * s, 4.5 * s, 2.5 * s); x.fill(); });
    // Bildfläche rechts
    const gx = 246 * s, gy = 70 * s, gw = 132 * s, gh = 112 * s;
    const g = x.createLinearGradient(gx, gy, gx + gw, gy + gh);
    g.addColorStop(0, '#2a0b15'); g.addColorStop(.55, '#151518'); g.addColorStop(1, '#232327');
    rr(0, x, gx, gy, gw, gh, 10 * s); x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = s; x.stroke();
    const rg = x.createRadialGradient(gx + gw * .62, gy + gh * .45, 0, gx + gw * .62, gy + gh * .45, 46 * s);
    rg.addColorStop(0, 'rgba(216,216,216,.5)'); rg.addColorStop(1, 'rgba(216,216,216,0)');
    x.fillStyle = rg; x.fillRect(gx, gy, gw, gh);
    // Kartenreihe unten
    for (let i = 0; i < 3; i++) {
      rr(0, x, (24 + i * 70) * s, 214 * s, 62 * s, 26 * s, 7 * s);
      x.fillStyle = 'rgba(255,255,255,.04)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.07)'; x.stroke();
      x.fillStyle = i === 0 ? '#c0405e' : 'rgba(255,255,255,.28)';
      x.beginPath(); x.arc((34 + i * 70) * s, 227 * s, 3 * s, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.16)'; rr(0, x, (42 + i * 70) * s, 225 * s, 34 * s, 4 * s, 2 * s); x.fill();
    }
  });
  screen.renderOrder = 2;
  const screenEdge = new THREE.LineSegments(new THREE.EdgesGeometry(screen.geometry), lineSilver); screen.add(screenEdge);
  layer(screen, 0, 0, 0.042, 0.5);

  // 4 · Schwebender CTA-Button
  const cta = new THREE.Group();
  cta.add(box(1.36, 0.36, 0.1, 0.17, M.accent));
  const ctaLabel = textPlane(1.2, 0.24, 420, (x, w, h) => {
    x.fillStyle = '#fff'; x.font = `600 ${h * .52}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('Projekt anfragen  →', w / 2, h / 2 + 1);
  });
  ctaLabel.position.z = 0.052; cta.add(ctaLabel);
  addEdges(cta, lineAccent);
  layer(cta, 1.06, -0.86, 0.34, 1.2, 1);

  // 5 · Performance-Karte mit Ring
  const perf = new THREE.Group();
  perf.add(box(1.02, 1.1, 0.06, 0.13, M.smoke));
  const ringBg = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.026, 16, 96), M.ringBg);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.03, 16, 96, Math.PI * 2 * 0.99), M.accent);
  ring.rotation.z = Math.PI / 2; ringBg.position.set(0, 0.13, 0.04); ring.position.copy(ringBg.position);
  perf.add(ringBg, ring);
  const perfLabel = textPlane(0.9, 0.98, 360, (x, w, h) => {
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = `600 ${h * .17}px ${FONT}`;
    x.fillText('99', w / 2, h * .435);
    x.fillStyle = '#9a9aa0'; x.font = `500 ${h * .075}px ${FONT}`; x.fillText('Performance', w / 2, h * .88);
  });
  perfLabel.position.z = 0.036; perf.add(perfLabel);
  addEdges(perf, lineSilver);
  layer(perf, -2.3, 0.62, 0.72, 1.5, 1);

  // 6 · Umschalter aus Metall
  const toggle = new THREE.Group();
  toggle.add(box(0.86, 0.4, 0.08, 0.2, M.metal));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 24), M.accent);
  knob.position.set(0.2, 0, 0.07); knob.scale.z = 0.55; toggle.add(knob);
  addEdges(toggle, lineSilver);
  layer(toggle, 2.4, 1.0, 0.56, 1.35, 1);

  // 7 · Bild-Kachel
  const tileTex = canvasTex(600, 400, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a0d1b'); g.addColorStop(.6, '#121215'); g.addColorStop(1, '#2b2b30');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = x.createRadialGradient(w * .7, h * .35, 0, w * .7, h * .35, w * .45);
    r.addColorStop(0, 'rgba(216,216,216,.45)'); r.addColorStop(1, 'rgba(216,216,216,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `600 34px ${FONT}`; x.fillText('Haus am Waldrand', 34, h - 70);
    x.fillStyle = 'rgba(255,255,255,.4)'; x.font = `500 24px ${FONT}`; x.fillText('Objektseite · Konzept', 34, h - 34);
  });
  const tileMat = track(new THREE.MeshPhysicalMaterial({ map: tileTex, roughness: 0.35, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 }));
  const tile = addEdges(box(1.16, 0.78, 0.05, 0.08, tileMat), lineSilver);
  layer(tile, -1.86, -1.1, 0.48, 1.1, 1);

  // 8 · Koordinaten-Gizmo
  const gizmo = new THREE.Group();
  function axis(color, label, rot) {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2 });
    const len = 0.5;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, len, 12), m); shaft.position.y = len / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 20), m); tip.position.y = len + 0.06;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (x) => {
      x.fillStyle = '#' + new THREE.Color(color).getHexString(); x.font = `600 40px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 32, 34);
    }), depthWrite: false }));
    sp.scale.setScalar(0.16); sp.position.y = len + 0.22;
    g.add(shaft, tip, sp); g.rotation.set(rot[0], 0, rot[1]); return g;
  }
  gizmo.add(
    axis(0xb05a66, 'X', [0, -Math.PI / 2]),
    axis(0x7f9f8a, 'Y', [0, 0]),
    axis(0x7186ab, 'Z', [Math.PI / 2, 0]),
    new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 1, roughness: 0.3 })),
  );
  gizmo.position.set(0.05, -1.82, 0.25);
  comp.add(gizmo);

  // Boden: dezentes Raster + weicher Kontaktschatten
  const grid = new THREE.GridHelper(26, 52, 0x3a3a40, 0x26262b);
  grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.y = -2.05; scene.add(grid);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 4), new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, map: canvasTex(256, 128, (x, w, h) => {
      const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(0,0,0,.65)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.setTransform(1, 0, 0, .5, 0, h / 4); x.fillStyle = g; x.fillRect(0, 0, w, w);
    }) }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.04; scene.add(shadow);

  /* ================= Modi ================= */
  const MODES = {
    struktur:  { wire: 1, explode: 0.25, az: 0.38,  pol: 1.3, light: 'Blueprint' },
    studio:    { wire: 0, explode: 0,    az: 0,     pol: 1.536, light: 'Studio' },
    explosion: { wire: 0, explode: 1,    az: -0.55, pol: 1.38,  light: 'Studio · Tiefe' },
  };
  let mode = 'studio';
  const st = { wire: 0, explode: 0 };
  let camGoal = null;
  controls.addEventListener('start', () => { camGoal = null; });

  const tools = [...root.querySelectorAll('.st__tool')];
  function setMode(m, focus) {
    mode = m; root.dataset.mode = m;
    tools.forEach(b => { const on = b.dataset.mode === m; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    const narrow = viewport.clientWidth < 760 ? 0.65 : 1;
    camGoal = { az: MODES[m].az * narrow, pol: MODES[m].pol };
    ui.light.textContent = MODES[m].light;
  }
  tools.forEach((b, i) => {
    b.addEventListener('click', () => setMode(b.dataset.mode));
    b.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return; e.preventDefault();
      setMode(tools[(i + d + tools.length) % tools.length].dataset.mode, true);
    });
  });
  const resetView = () => { camGoal = { az: MODES[mode].az * (viewport.clientWidth < 760 ? 0.65 : 1), pol: MODES[mode].pol, dist: baseDist }; };
  root.querySelector('.st__reset').addEventListener('click', resetView);
  canvas.addEventListener('dblclick', resetView);

  // Zoom nur mit Strg/Cmd + Mausrad (bzw. Trackpad-Pinch), sonst scrollt die Seite normal weiter
  canvas.addEventListener('wheel', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault(); e.stopPropagation(); camGoal = null;
    const off = camera.position.clone().sub(controls.target);
    const len = THREE.MathUtils.clamp(off.length() * Math.exp(e.deltaY * 0.0022), controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(off.setLength(len));
  }, { passive: false });

  /* ================= Größe & Kamera-Abstand ================= */
  let baseDist = 10;
  function resize() {
    const w = viewport.clientWidth, h = viewport.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const mob = w < 760;
    const halfW = mob ? 3.0 : 4.3, halfH = mob ? 2.2 : 2.1;
    // Desktop: Szene leicht nach links, damit der Inspector rechts nichts verdeckt
    const tx = mob ? 0 : 0.3;
    camera.position.x += tx - controls.target.x; controls.target.set(tx, mob ? 0.3 : 0, 0);
    const next = Math.max(halfH / tv, halfW / (tv * camera.aspect));
    const ratio = camera.position.distanceTo(controls.target) / baseDist;
    baseDist = next;
    controls.minDistance = baseDist * 0.62; controls.maxDistance = baseDist * 1.4;
    const off = camera.position.clone().sub(controls.target).setLength(baseDist * ratio);
    camera.position.copy(controls.target).add(off);
    controls.update();
  }
  new ResizeObserver(resize).observe(viewport);

  /* ================= Maus-Parallaxe ================= */
  const ptr = { x: 0, y: 0 };
  viewport.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = viewport.getBoundingClientRect();
    ptr.x = (e.clientX - r.left) / r.width * 2 - 1; ptr.y = (e.clientY - r.top) / r.height * 2 - 1;
  });
  viewport.addEventListener('pointerleave', () => { ptr.x = ptr.y = 0; });

  /* ================= Inspector ================= */
  const ui = Object.fromEntries([...root.querySelectorAll('[data-i]')].map(el => [el.dataset.i, el]));
  const sph = new THREE.Spherical(), tmp = new THREE.Vector3();
  let fpsFrames = 0, fpsTime = 0, uiTime = 0;
  function updateInspector() {
    sph.setFromVector3(tmp.copy(camera.position).sub(controls.target));
    const rx = THREE.MathUtils.radToDeg(Math.PI / 2 - sph.phi) + THREE.MathUtils.radToDeg(tilt.rotation.x);
    const ry = THREE.MathUtils.radToDeg(sph.theta) + THREE.MathUtils.radToDeg(tilt.rotation.y);
    const rz = THREE.MathUtils.radToDeg(tilt.rotation.z);
    ui.rx.textContent = `${rx.toFixed(1)}°`;
    ui.ry.textContent = `${ry.toFixed(1)}°`;
    ui.rz.textContent = `${rz.toFixed(1)}°`;
    ui.zoom.textContent = `${Math.round(baseDist / sph.radius * 100)} %`;
  }

  /* ================= Render-Schleife ================= */
  let last = performance.now();
  const delta = () => { const n = performance.now(), d = (n - last) / 1000; last = n; return d; };
  let t = 0, running = false, inView = false;
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(delta(), 0.05); t += dt;
    const k = 1 - Math.exp(-dt * 4.2);

    // Modus-Werte weich nachführen
    const target = MODES[mode];
    st.wire += (target.wire - st.wire) * k;
    st.explode += (target.explode - st.explode) * k;

    // Ebenen positionieren (Explosion + sanftes Schweben)
    for (const L of layers) {
      const f = reduce ? 0 : L.float;
      L.obj.position.z = L.z + L.ez * st.explode;
      L.obj.position.y = L.y + Math.sin(t * 0.9 + L.phase) * 0.035 * f;
      L.obj.rotation.x = Math.sin(t * 0.6 + L.phase) * 0.03 * f;
      L.obj.rotation.y = Math.cos(t * 0.5 + L.phase) * 0.04 * f;
    }

    // Struktur-Ansicht: Flächen ausblenden, Kanten einblenden
    const solid = 1 - st.wire * 0.93;
    for (const m of fadeMats) { m.opacity = m.userData.base * solid; m.depthWrite = st.wire < 0.5; }
    lineSilver.opacity = st.wire * 0.75 + st.explode * 0.12;
    lineAccent.opacity = st.wire * 0.95 + st.explode * 0.2;
    grid.material.opacity = 0.35 + st.wire * 0.35;
    spot.intensity = 70 * (1 - st.wire * 0.8);

    // Parallaxe
    const px = reduce ? 0 : ptr.x, py = reduce ? 0 : ptr.y;
    tilt.rotation.y += (px * 0.07 - tilt.rotation.y) * k;
    tilt.rotation.x += (py * 0.045 - tilt.rotation.x) * k;
    tilt.rotation.z += (-px * 0.012 - tilt.rotation.z) * k;

    // Kamera-Fahrt zu einer Modus-Ansicht
    if (camGoal) {
      sph.setFromVector3(tmp.copy(camera.position).sub(controls.target));
      const kk = 1 - Math.exp(-dt * 3);
      sph.theta += (camGoal.az - sph.theta) * kk;
      sph.phi += (camGoal.pol - sph.phi) * kk;
      if (camGoal.dist) sph.radius += (camGoal.dist - sph.radius) * kk;
      camera.position.copy(controls.target).add(tmp.setFromSpherical(sph));
      if (Math.abs(camGoal.az - sph.theta) < 0.002 && Math.abs(camGoal.pol - sph.phi) < 0.002 && (!camGoal.dist || Math.abs(camGoal.dist - sph.radius) < 0.01)) camGoal = null;
    }
    controls.update();
    renderer.render(scene, camera);

    // Inspector (gedrosselt)
    fpsFrames++; fpsTime += dt; uiTime += dt;
    if (uiTime > 0.1) { updateInspector(); uiTime = 0; }
    if (fpsTime > 0.5) { ui.fps.textContent = `${Math.min(120, Math.round(fpsFrames / fpsTime))} fps`; fpsFrames = 0; fpsTime = 0; }
  }
  function start() { if (running || !inView || document.hidden) return; running = true; delta(); requestAnimationFrame(frame); }
  function stop() { running = false; }

  // Nur rendern, wenn sichtbar
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? start() : stop(); }, { rootMargin: '100px' }).observe(viewport);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  resize();
  setMode('studio');
  camGoal = null;
  renderer.render(scene, camera);
  return { setMode };
}
