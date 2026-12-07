// 3D-Logo im Hero: das „A“-Zeichen aus logo.svg, als echtes Metall (Bordeaux + Chrom).
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export async function initScene(canvas, { reduced = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { return null; }

  const small = window.matchMedia('(max-width: 760px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Licht: weiches Studio + Bordeaux-Kante von hinten
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight(0xb3234d, 60, 20); rim.position.set(-3, 1, -3); scene.add(rim);
  const rim2 = new THREE.PointLight(0xffffff, 18, 20); rim2.position.set(4, -2, 2); scene.add(rim2);

  // Logo laden und nur das „A“-Zeichen (oberer Teil) extrudieren
  const svgText = await fetch('logo.svg').then((r) => r.text());
  const data = new SVGLoader().parse(svgText);
  const mats = {
    bordeaux: new THREE.MeshPhysicalMaterial({ color: 0x8f1838, metalness: 0.55, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 }),
    silber: new THREE.MeshPhysicalMaterial({ color: 0xe4e4e6, metalness: 1, roughness: 0.14, clearcoat: 0.6, envMapIntensity: 1.5 }),
  };
  const mark = new THREE.Group();
  const extrude = { depth: 46, bevelEnabled: true, bevelThickness: 7, bevelSize: 3.2, bevelSegments: 6, curveSegments: 18 };

  data.paths.forEach((path) => {
    const fill = path.userData?.style?.fill || '';
    if (fill.includes('uebergang')) return;
    const mat = fill.includes('silber') ? mats.silber : mats.bordeaux;
    path.toShapes(true).forEach((shape) => {
      const pts = shape.getPoints();
      const maxY = Math.max(...pts.map((p) => p.y));
      if (maxY > 470) return; // Schriftzug „alb-it“ weglassen, nur das Zeichen
      const geo = new THREE.ExtrudeGeometry(shape, extrude);
      mark.add(new THREE.Mesh(geo, mat));
    });
  });

  // zentrieren, Y spiegeln (SVG zeigt nach unten), skalieren
  const box = new THREE.Box3().setFromObject(mark);
  const center = box.getCenter(new THREE.Vector3());
  mark.children.forEach((m) => m.geometry.translate(-center.x, -center.y, -center.z));
  const size = box.getSize(new THREE.Vector3());
  const pivot = new THREE.Group();
  mark.scale.set(1, -1, 1).multiplyScalar(3.1 / size.y);
  pivot.add(mark);
  scene.add(pivot);

  // Zustand
  const state = { progress: 0, mx: 0, my: 0, tx: 0, ty: 0, visible: true, baseY: 0, baseX: 2 };
  let w = 0, h = 0;
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const narrow = w < 861;
    const halfW = Math.tan(THREE.MathUtils.degToRad(15)) * 10 * camera.aspect;
    const halfH = Math.tan(THREE.MathUtils.degToRad(15)) * 10;
    if (narrow) { state.baseX = 0; state.baseY = -halfH + 1.25; pivot.scale.setScalar(Math.min(0.75, halfW / 2.6)); }
    else { state.baseX = halfW * 0.5; state.baseY = 0.05; pivot.scale.setScalar(Math.min(0.95, halfW / 4.8)); }
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    state.tx = (e.clientX / window.innerWidth) * 2 - 1;
    state.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  new IntersectionObserver(([en]) => { state.visible = en.isIntersecting; if (state.visible) loop(); }).observe(canvas);

  const t0 = performance.now();
  let raf = 0;
  function frame() {
    const t = (performance.now() - t0) / 1000;
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;
    const p = state.progress;
    const idle = reduced ? 0 : Math.sin(t * 0.6) * 0.12;
    pivot.rotation.y = -0.22 + idle + state.mx * 0.25 + p * Math.PI * 0.9;
    pivot.rotation.x = 0.08 + state.my * 0.12 - p * 0.25;
    pivot.position.x = state.baseX - p * state.baseX * 0.4;
    pivot.position.y = state.baseY + (reduced ? 0 : Math.sin(t * 0.9) * 0.05) + p * 2.2;
    pivot.position.z = p * 1.5;
    rim.position.x = -3 + Math.sin(t * 0.4) * 2;
    renderer.render(scene, camera);
  }
  function loop() {
    cancelAnimationFrame(raf);
    const tick = () => {
      if (!state.visible || document.hidden) return;
      frame();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  frame();
  loop();
  canvas.classList.add('is-ready');

  return { setProgress: (p) => { state.progress = p; } };
}
