// Muster-Website, die auf Laptop, Tablet und Handy entsteht.
// "Tischlerei Mustermann" ist erkennbar ein Platzhalter-Name (wie "Max Mustermann"), keine echte Firma.
// Eigene Farben (Blau + Holz), damit sichtbar wird: jeder Kunde bekommt sein eigenes Branding.

export const DEMO = {
  page: '#f3f5f6',
  card: '#ffffff',
  ink: '#16212b',
  muted: '#5d6b77',
  lines: '#c9d1d7',
  brand: '#24496b',
  wood: '#c98a4b',
  woodDark: '#9a6334',
  woodLight: '#e2b88b',
  wall: '#dde3e7',
  font: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  name: 'Tischlerei Mustermann',
  services: ['Möbel nach Maß', 'Küchen', 'Reparaturen'],
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// Graue Balken als Fließtext
export function textLines(ctx, x, y, widths, gap = 26, height = 10) {
  ctx.fillStyle = DEMO.lines;
  widths.forEach((lw, k) => { rr(ctx, x, y + k * gap, lw, height, height / 2); ctx.fill(); });
}

export function logoMark(ctx, x, y, size) {
  rr(ctx, x, y, size, size, size * 0.18);
  ctx.fillStyle = DEMO.wood;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `800 ${Math.round(size * 0.6)}px ${DEMO.font}`;
  ctx.textAlign = 'center';
  ctx.fillText('M', x + size / 2, y + size * 0.72);
  ctx.textAlign = 'left';
}

export function button(ctx, x, y, w, h, label, size) {
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = DEMO.brand;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${size}px ${DEMO.font}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + size * 0.36);
  ctx.textAlign = 'left';
}

// Bild: Wandregal aus Holz mit ein paar Gegenständen
export function shelfImage(ctx, x, y, w, h, radius = 12) {
  ctx.save();
  rr(ctx, x, y, w, h, radius);
  ctx.clip();
  ctx.fillStyle = DEMO.wall;
  ctx.fillRect(x, y, w, h);

  const boardH = Math.max(8, h * 0.045);
  const boards = [0.38, 0.72];
  boards.forEach((by) => {
    const yy = y + h * by;
    // Gegenstände auf dem Brett
    const items = [
      [0.12, 0.07, 0.22, DEMO.brand], [0.2, 0.05, 0.17, '#e9edf0'], [0.26, 0.06, 0.25, DEMO.ink],
      [0.55, 0.12, 0.12, DEMO.woodLight], [0.74, 0.05, 0.2, '#7d8b96'], [0.8, 0.07, 0.15, DEMO.brand],
    ];
    items.forEach(([ix, iw, ih, color], k) => {
      if (by > 0.5 && k % 2 === 1) return; // unteres Brett etwas leerer
      ctx.fillStyle = color;
      ctx.fillRect(x + w * ix, yy - h * ih, w * iw, h * ih);
    });
    // Brett mit Maserung
    ctx.fillStyle = DEMO.wood;
    ctx.fillRect(x + w * 0.06, yy, w * 0.88, boardH);
    ctx.save();
    ctx.strokeStyle = DEMO.woodDark;
    ctx.globalAlpha *= 0.5;
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 3; g++) {
      ctx.beginPath();
      ctx.moveTo(x + w * 0.08, yy + boardH * (0.3 + g * 0.22));
      ctx.bezierCurveTo(x + w * 0.35, yy + boardH * (0.1 + g * 0.3), x + w * 0.6, yy + boardH * (0.6 + g * 0.1), x + w * 0.92, yy + boardH * (0.35 + g * 0.2));
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(22,33,43,0.12)';
    ctx.fillRect(x + w * 0.06, yy + boardH, w * 0.88, boardH * 0.6);
  });
  ctx.restore();
}

export function serviceCard(ctx, x, y, w, h, title, s = 1) {
  rr(ctx, x, y, w, h, 10 * s);
  ctx.fillStyle = DEMO.card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(22,33,43,0.1)';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  ctx.fillStyle = DEMO.wood;
  ctx.fillRect(x + 28 * s, y + 34 * s, 46 * s, 8 * s);
  ctx.fillStyle = DEMO.ink;
  ctx.font = `700 ${Math.round(30 * s)}px ${DEMO.font}`;
  ctx.fillText(title, x + 28 * s, y + 100 * s);
  textLines(ctx, x + 28 * s, y + 132 * s, [w - 80 * s, w - 120 * s, w - 170 * s].filter((v) => v > 0), 24 * s, 9 * s);
}

// ---------- Desktop (1600 × 1000): wird Kasten für Kasten aus dem Wireframe aufgebaut ----------
export function drawDesktopPart(ctx, i, x, y, bw, bh) {
  switch (i) {
    case 0: // Navigation
      logoMark(ctx, x, y + 10, 50);
      ctx.fillStyle = DEMO.ink;
      ctx.font = `700 28px ${DEMO.font}`;
      ctx.fillText(DEMO.name, x + 68, y + 45);
      ctx.font = `500 22px ${DEMO.font}`;
      ctx.fillStyle = DEMO.muted;
      ['Möbel', 'Küchen', 'Werkstatt', 'Kontakt'].forEach((t, k) => ctx.fillText(t, x + 760 + k * 130, y + 43));
      button(ctx, x + bw - 190, y + 10, 190, 50, 'Anfragen', 21);
      break;
    case 1: // Überschrift
      ctx.fillStyle = DEMO.ink;
      ctx.font = `800 54px ${DEMO.font}`;
      ctx.fillText('Möbel nach Maß, gebaut', x, y + 48);
      ctx.fillText('in der eigenen Werkstatt.', x, y + 110);
      break;
    case 2: // Kurzer Text
      textLines(ctx, x, y + 24, [560, 470]);
      break;
    case 3: // Button
      button(ctx, x, y + 6, bw + 40, 60, 'Beratung vereinbaren', 22);
      break;
    case 4: // Bild
      shelfImage(ctx, x, y, bw, bh, 14);
      break;
    default: // Leistungen
      serviceCard(ctx, x, y, bw, bh, DEMO.services[i - 5] ?? '');
  }
}

// ---------- Tablet (900 × 1200) ----------
export function drawTablet(ctx, w, h) {
  ctx.fillStyle = DEMO.page;
  ctx.fillRect(0, 0, w, h);
  const m = 48;
  logoMark(ctx, m, 40, 46);
  ctx.fillStyle = DEMO.ink;
  ctx.font = `700 26px ${DEMO.font}`;
  ctx.fillText(DEMO.name, m + 62, 73);
  hamburger(ctx, w - m - 34, 52, 34);

  ctx.font = `800 50px ${DEMO.font}`;
  ctx.fillText('Möbel nach Maß, gebaut', m, 190);
  ctx.fillText('in der eigenen Werkstatt.', m, 248);
  textLines(ctx, m, 290, [620, 540], 28, 11);
  button(ctx, m, 360, 330, 64, 'Beratung vereinbaren', 22);
  shelfImage(ctx, m, 470, w - m * 2, 360, 14);
  const cw = (w - m * 2 - 24) / 2;
  serviceCard(ctx, m, 860, cw, 300, DEMO.services[0], 0.95);
  serviceCard(ctx, m + cw + 24, 860, cw, 300, DEMO.services[1], 0.95);
}

// ---------- Handy (600 × 1200) ----------
export function drawPhone(ctx, w, h) {
  ctx.fillStyle = DEMO.page;
  ctx.fillRect(0, 0, w, h);
  const m = 36;
  logoMark(ctx, m, 52, 44);
  ctx.fillStyle = DEMO.ink;
  ctx.font = `700 24px ${DEMO.font}`;
  ctx.fillText('Tischlerei', m + 58, 72);
  ctx.fillText('Mustermann', m + 58, 98);
  hamburger(ctx, w - m - 32, 62, 32);

  shelfImage(ctx, 0, 140, w, 330, 0);
  ctx.fillStyle = DEMO.ink;
  ctx.font = `800 46px ${DEMO.font}`;
  ['Möbel nach Maß,', 'gebaut in der', 'eigenen Werkstatt.'].forEach((t, k) => ctx.fillText(t, m, 548 + k * 54));
  textLines(ctx, m, 690, [500, 450, 380], 26, 11);
  button(ctx, m, 790, w - m * 2, 74, 'Beratung vereinbaren', 26);
  serviceCard(ctx, m, 900, w - m * 2, 300, DEMO.services[0], 1);
}

function hamburger(ctx, x, y, size) {
  ctx.fillStyle = DEMO.ink;
  for (let k = 0; k < 3; k++) ctx.fillRect(x, y + k * size * 0.32, size, size * 0.1);
}
