// Radar – Canvas-Komponente (ohne Bibliothek) mit denselben Props wie die React-Version:
// color, mode ('sweep' | 'pulse'), speed, trail, scale, ringCount, spokeCount, targets,
// clutter, mouseInteraction, lineWidth, fade
// Zusätzlich: stations (Winkel in Grad mit Beschriftung) und onStation(i) für das Fokus-Modul.

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.replace(/./g, (c) => c + c) : h;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
};
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const TAU = Math.PI * 2;
const norm = (a) => ((a % TAU) + TAU) % TAU;

export function initRadar(container, o = {}) {
  const p = {
    color: '#8f1838', mode: 'sweep', speed: 1, trail: 0.35, scale: 0.9, ringCount: 6, spokeCount: 9,
    targets: 6, clutter: 0.35, mouseInteraction: true, lineWidth: 1.75, fade: 0.2,
    stations: [], onStation: null, reduced: false, ...o,
  };
  const base = hexToRgb(p.color);
  const line = mix(base, [255, 255, 255], 0.28);   // Gitter: etwas heller, damit es auf Schwarz sichtbar bleibt
  const glow = mix(base, [255, 255, 255], 0.55);   // Sweep-Kante und aktive Ziele

  const canvas = document.createElement('canvas');
  canvas.className = 'radar__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let w = 1, h = 1, dpr = 1, cx = 0, cy = 0, R = 1;
  const resize = () => {
    const r = container.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    cx = w / 2; cy = h / 2; R = (Math.min(w, h) / 2) * p.scale;
    draw(0);
  };

  // Ziele: langsam driftende Punkte, leuchten auf, wenn der Sweep sie trifft
  const rand = (a, b) => a + Math.random() * (b - a);
  const blips = Array.from({ length: p.targets }, () => ({ a: rand(0, TAU), r: rand(0.22, 0.92), v: rand(-0.02, 0.02), e: 0 }));
  const noise = Array.from({ length: Math.round(p.clutter * 140) }, () => ({ a: rand(0, TAU), r: Math.sqrt(Math.random()) * 0.98, e: 0, s: rand(0.6, 1.4) }));
  const stations = p.stations.map((s) => ({ a: norm((s.angle - 90) * Math.PI / 180), r: s.r ?? 0.62, label: s.label, e: 0 }));

  let angle = -Math.PI / 2, prev = angle, active = -1, hold = 0, target = null;
  const mouse = { x: 0, y: 0, in: false, k: 0 };
  const decay = Math.max(0.05, p.fade) * 10;            // Nachleuchten in Sekunden (fade 0.2 → 2 s)
  const revPerSec = 0.25 * p.speed;                      // 1 Umdrehung in 4 s bei speed 1

  const passed = (a) => {                                // hat der Sweep den Winkel a in diesem Frame überstrichen?
    const d0 = norm(a - prev), step = norm(angle - prev);
    return d0 <= step && step < Math.PI;
  };

  function draw(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = p.lineWidth;

    // Ringe
    for (let i = 1; i <= p.ringCount; i++) {
      ctx.beginPath(); ctx.arc(cx, cy, (R * i) / p.ringCount, 0, TAU);
      ctx.strokeStyle = rgba(line, i === p.ringCount ? 0.55 : 0.2); ctx.stroke();
    }
    // Speichen
    for (let i = 0; i < p.spokeCount; i++) {
      const a = -Math.PI / 2 + (TAU * i) / p.spokeCount;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.strokeStyle = rgba(line, 0.13); ctx.stroke();
    }
    // Skalenstriche außen
    ctx.lineWidth = 1;
    for (let i = 0; i < 72; i++) {
      const a = (TAU * i) / 72, l = i % 6 === 0 ? 9 : 4;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.lineTo(cx + Math.cos(a) * (R + l), cy + Math.sin(a) * (R + l));
      ctx.strokeStyle = rgba(line, i % 6 === 0 ? 0.45 : 0.2); ctx.stroke();
    }
    ctx.lineWidth = p.lineWidth;

    if (p.mode === 'pulse') {
      const t = (performance.now() / 1000) * revPerSec % 1;
      ctx.beginPath(); ctx.arc(cx, cy, R * t, 0, TAU);
      ctx.strokeStyle = rgba(glow, 0.6 * (1 - t)); ctx.lineWidth = p.lineWidth * 2; ctx.stroke(); ctx.lineWidth = p.lineWidth;
    } else {
      // Sweep mit Schweif (trail = Anteil des Kreises)
      const span = Math.max(0.02, p.trail) * TAU;
      if (ctx.createConicGradient) {
        const g = ctx.createConicGradient(angle - span, cx, cy);
        const f = span / TAU;
        g.addColorStop(0, rgba(base, 0)); g.addColorStop(f * 0.85, rgba(base, 0.22)); g.addColorStop(f, rgba(base, 0.42)); g.addColorStop(Math.min(1, f + 0.0001), rgba(base, 0));
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, angle - span, angle); ctx.closePath();
        ctx.fillStyle = g; ctx.fill();
      }
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * R, cy + Math.sin(angle) * R);
      ctx.strokeStyle = rgba(glow, 0.95); ctx.shadowColor = rgba(glow, 0.8); ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
    }

    // Störechos (clutter)
    for (const n of noise) {
      if (dt && passed(n.a)) n.e = Math.random() * 0.7;
      n.e *= Math.exp(-dt / (decay * 0.5));
      if (n.e < 0.02) continue;
      ctx.fillStyle = rgba(line, n.e * 0.6);
      ctx.fillRect(cx + Math.cos(n.a) * n.r * R, cy + Math.sin(n.a) * n.r * R, n.s, n.s);
    }

    // Ziele
    for (const b of blips) {
      if (dt) { b.a = norm(b.a + b.v * dt); if (passed(b.a)) b.e = 1; b.e *= Math.exp(-dt / decay); }
      const x = cx + Math.cos(b.a) * b.r * R, y = cy + Math.sin(b.a) * b.r * R;
      let e = b.e;
      if (p.mouseInteraction && mouse.k > 0.01) { const d = Math.hypot(x - mouse.x, y - mouse.y); e = Math.max(e, mouse.k * Math.max(0, 1 - d / 90)); }
      if (e < 0.03) continue;
      ctx.beginPath(); ctx.arc(x, y, 2.6 + e * 1.6, 0, TAU); ctx.fillStyle = rgba(glow, e); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 6 + (1 - e) * 10, 0, TAU); ctx.strokeStyle = rgba(glow, e * 0.35); ctx.lineWidth = 1; ctx.stroke(); ctx.lineWidth = p.lineWidth;
    }

    // Stationen 01–03
    stations.forEach((s, i) => {
      if (dt && passed(s.a) && hold <= 0) setActive(i);
      s.e += ((i === active ? 1 : 0.25) - s.e) * (dt ? 1 - Math.exp(-dt * 6) : 1);
      const x = cx + Math.cos(s.a) * s.r * R, y = cy + Math.sin(s.a) * s.r * R;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fillStyle = rgba(glow, 0.5 + s.e * 0.5); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 9 + s.e * 4, 0, TAU); ctx.strokeStyle = rgba(glow, 0.2 + s.e * 0.6); ctx.lineWidth = 1.25; ctx.stroke(); ctx.lineWidth = p.lineWidth;
      ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = `rgba(230,230,234,${0.45 + s.e * 0.55})`;
      ctx.textAlign = x < cx - 4 ? 'right' : 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(s.label, x + (x < cx - 4 ? -16 : 16), y);
    });

    // Maus: dezentes Fadenkreuz
    if (p.mouseInteraction && mouse.k > 0.01) {
      ctx.strokeStyle = rgba(line, 0.35 * mouse.k); ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(mouse.x, cy - R); ctx.lineTo(mouse.x, cy + R); ctx.moveTo(cx - R, mouse.y); ctx.lineTo(cx + R, mouse.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 14, 0, TAU); ctx.strokeStyle = rgba(glow, 0.6 * mouse.k); ctx.stroke();
      ctx.lineWidth = p.lineWidth;
    }
    // Mittelpunkt
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.fillStyle = rgba(glow, 0.9); ctx.fill();
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    p.onStation?.(i);
  }

  // Schleife: läuft nur, wenn sichtbar
  let raf = 0, last = 0, visible = false;
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    prev = angle;
    if (target !== null) {                                    // zu einer gewählten Station drehen
      const d = norm(target - angle);
      const stepA = Math.min(d, Math.max(0.04, d * 0.12));
      angle = norm(angle + stepA);
      if (d < 0.01) { angle = target; target = null; }
    } else if (hold > 0) hold -= dt;
    else angle = norm(angle + TAU * revPerSec * dt);
    mouse.k += ((mouse.in ? 1 : 0) - mouse.k) * (1 - Math.exp(-dt * 6));
    draw(dt);
    if (visible && !document.hidden && !p.reduced) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && visible && !document.hidden && !p.reduced) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  if (p.mouseInteraction) {
    container.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = container.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.in = true;
    });
    container.addEventListener('pointerleave', () => { mouse.in = false; });
  }
  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(container);
  document.addEventListener('visibilitychange', wake);
  resize();

  return {
    // Station von außen wählen (Klick auf eine Karte): Sweep dreht dorthin und verweilt kurz
    focus(i) {
      const s = stations[i]; if (!s) return;
      hold = 3.5; setActive(i);
      if (p.reduced) { angle = s.a; draw(0); return; }
      target = s.a; wake();
    },
  };
}
