// paint.js: paints one panel of a scene on canvas. Backdrops, then every object,
// then the found-ring markers. Pure drawing: no game state lives here.
import { SCENE_WIDTH, SCENE_HEIGHT } from './scenes.js';
import { makeRng, rngRange } from './rng.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function ellipse(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function paintBackdrop(ctx, scene) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  sky.addColorStop(0, scene.sky[0]); sky.addColorStop(0.55, scene.sky[1]); sky.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  const rng = makeRng(scene.id.length * 977 + 13);
  for (let i = 0; i < 90; i++) { // fixed starfield, identical on both panels
    ctx.globalAlpha = rngRange(rng, 0.25, 0.95);
    circle(ctx, rng() * SCENE_WIDTH, rng() * 260, rngRange(rng, 0.7, 2), '#fff7dd');
  }
  ctx.globalAlpha = 1;
  circle(ctx, 528, 58, 26, '#f7ead0'); circle(ctx, 516, 50, 22, scene.sky[0]); // crescent
  ctx.fillStyle = scene.far;
  if (scene.backdrop === 'harbour' || scene.backdrop === 'cove') {
    ctx.beginPath(); ctx.moveTo(0, 250);
    for (let x = 0; x <= SCENE_WIDTH; x += 60) ctx.lineTo(x, 235 + Math.sin(x / 70) * 16);
    ctx.lineTo(SCENE_WIDTH, 300); ctx.lineTo(0, 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 292, SCENE_WIDTH, SCENE_HEIGHT - 292);
    ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const y = 306 + i * 6; ctx.beginPath(); ctx.moveTo((i * 67) % 520, y); ctx.lineTo((i * 67) % 520 + 46, y); ctx.stroke(); }
  } else if (scene.backdrop === 'hill' || scene.backdrop === 'greenhouse') {
    ctx.beginPath(); ctx.moveTo(0, 330);
    ctx.quadraticCurveTo(180, 240, 360, 315); ctx.quadraticCurveTo(500, 360, SCENE_WIDTH, 320);
    ctx.lineTo(SCENE_WIDTH, SCENE_HEIGHT); ctx.lineTo(0, SCENE_HEIGHT); ctx.closePath(); ctx.fill();
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 392, SCENE_WIDTH, SCENE_HEIGHT - 392);
    if (scene.backdrop === 'greenhouse') {
      ctx.strokeStyle = 'rgba(200,255,220,0.4)'; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(300, 430, 90 + i * 52, Math.PI, Math.PI * 2); ctx.stroke(); }
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(300, 430); ctx.lineTo(300 + i * 95, 60); ctx.stroke(); }
    }
  } else {
    // Rooflines and shopfronts: a row of silhouetted buildings with lit windows.
    let x = -10;
    const rngB = makeRng(scene.id.length * 331 + 7);
    while (x < SCENE_WIDTH) {
      const w = rngRange(rngB, 62, 108); const h = rngRange(rngB, 130, 250);
      ctx.fillStyle = scene.far; ctx.fillRect(x, 330 - h, w, h + 60);
      ctx.beginPath(); ctx.moveTo(x - 4, 330 - h); ctx.lineTo(x + w / 2, 330 - h - 30); ctx.lineTo(x + w + 4, 330 - h); ctx.closePath(); ctx.fill();
      for (let wy = 348 - h; wy < 318; wy += 36) for (let wx = x + 12; wx < x + w - 14; wx += 30) {
        ctx.fillStyle = rngB() < 0.5 ? 'rgba(255,205,110,0.55)' : 'rgba(30,24,60,0.85)';
        ctx.fillRect(wx, wy, 11, 15);
      }
      x += w + 6;
    }
    ctx.fillStyle = scene.ground; ctx.fillRect(0, 356, SCENE_WIDTH, SCENE_HEIGHT - 356);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    for (let i = 0; i < 8; i++) ctx.fillRect(0, 366 + i * 12, SCENE_WIDTH, 3);
  }
  // Festoon string lights across the top: the bazaar's signature.
  ctx.strokeStyle = 'rgba(20,12,30,0.75)'; ctx.lineWidth = 2;
  for (const sag of [26, 58]) {
    ctx.beginPath(); ctx.moveTo(-6, sag);
    ctx.quadraticCurveTo(SCENE_WIDTH / 2, sag + 64, SCENE_WIDTH + 6, sag); ctx.stroke();
    for (let i = 1; i < 16; i++) {
      const t = i / 16; const x = t * SCENE_WIDTH;
      const y = (1 - t) * (1 - t) * sag + 2 * (1 - t) * t * (sag + 64) + t * t * sag;
      const cols = ['#ffb347', '#ff5a6e', '#7ae0ff', '#ffd93d', '#ff8ac2'];
      glow(ctx, x, y + 8, 15, 'rgba(255,190,90,0.35)');
      circle(ctx, x, y + 8, 4.2, cols[i % cols.length]);
    }
  }
  const vig = ctx.createRadialGradient(300, 225, 200, 300, 225, 430);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
}

function stripes(ctx, x, y, w, h, colour) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = colour;
  for (let sx = x - h; sx < x + w; sx += 13) { ctx.beginPath(); ctx.moveTo(sx, y + h); ctx.lineTo(sx + 6, y + h); ctx.lineTo(sx + 6 + h, y); ctx.lineTo(sx + h, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

const PAINTERS = {
  lantern(ctx, o) {
    if (o.lit) glow(ctx, 0, 0, o.s * 1.5, 'rgba(255,190,90,0.5)');
    ctx.strokeStyle = '#241430'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -o.s * 1.25); ctx.lineTo(0, -o.s * 0.62); ctx.stroke();
    ellipse(ctx, 0, 0, o.s * 0.62, o.s * 0.78, o.lit ? o.color : '#4a4258');
    ctx.strokeStyle = 'rgba(36,20,48,0.55)'; ctx.lineWidth = 1.6;
    for (const f of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, o.s * 0.62 * (1 - Math.abs(f))), o.s * 0.78, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (o.stripes) stripes(ctx, -o.s * 0.6, -o.s * 0.5, o.s * 1.2, o.s, 'rgba(255,255,255,0.5)');
    ctx.fillStyle = '#2b1a3a'; ctx.fillRect(-o.s * 0.3, -o.s * 0.86, o.s * 0.6, o.s * 0.16); ctx.fillRect(-o.s * 0.3, o.s * 0.7, o.s * 0.6, o.s * 0.16);
    ctx.strokeStyle = o.accent; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, o.s * 0.86); ctx.lineTo(0, o.s * 1.2); ctx.stroke();
  },
  lamp(ctx, o) {
    ctx.strokeStyle = '#1d1430'; ctx.lineWidth = Math.max(3, o.s * 0.12);
    ctx.beginPath(); ctx.moveTo(0, o.s); ctx.lineTo(0, -o.s * 0.7); ctx.stroke();
    if (o.lit) glow(ctx, 0, -o.s * 0.85, o.s * 1.45, 'rgba(255,205,110,0.55)');
    circle(ctx, 0, -o.s * 0.85, o.s * 0.34, o.lit ? '#ffe9b0' : '#554c66');
    ctx.strokeStyle = '#1d1430'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -o.s * 0.85, o.s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = o.color; ctx.beginPath(); ctx.moveTo(-o.s * 0.5, -o.s * 1.05); ctx.lineTo(0, -o.s * 1.45); ctx.lineTo(o.s * 0.5, -o.s * 1.05); ctx.closePath(); ctx.fill();
    if (o.stripes) stripes(ctx, -o.s * 0.5, -o.s * 1.4, o.s, o.s * 0.4, 'rgba(255,255,255,0.55)');
  },
  stall(ctx, o) {
    ctx.fillStyle = '#5a3a26'; ctx.fillRect(-o.s * 0.85, o.s * 0.1, o.s * 1.7, o.s * 0.85);
    ctx.fillStyle = o.accent; ctx.fillRect(-o.s * 0.85, o.s * 0.1, o.s * 1.7, o.s * 0.18);
    for (let i = 0; i < 5; i++) circle(ctx, -o.s * 0.6 + i * o.s * 0.3, o.s * 0.52, o.s * 0.13, ['#ff5a6e', '#ffb347', '#ffd93d', '#6ee07a', '#ff8ac2'][i]);
    ctx.fillStyle = o.color; ctx.beginPath();
    ctx.moveTo(-o.s, -o.s * 0.15); ctx.lineTo(-o.s * 0.72, -o.s * 0.95); ctx.lineTo(o.s * 0.72, -o.s * 0.95); ctx.lineTo(o.s, -o.s * 0.15);
    for (let i = 6; i >= 0; i--) ctx.arc(-o.s + (i + 0.5) * (o.s * 2 / 7), -o.s * 0.15, o.s / 7, 0, Math.PI);
    ctx.closePath(); ctx.fill();
    if (o.stripes) stripes(ctx, -o.s, -o.s, o.s * 2, o.s * 0.9, 'rgba(255,255,255,0.6)');
    ctx.strokeStyle = '#3a2415'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-o.s * 0.82, o.s); ctx.lineTo(-o.s * 0.82, -o.s * 0.2); ctx.moveTo(o.s * 0.82, o.s); ctx.lineTo(o.s * 0.82, -o.s * 0.2); ctx.stroke();
  },
  sign(ctx, o) {
    ctx.strokeStyle = '#241430'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, o.s); ctx.lineTo(0, o.s * 0.3); ctx.stroke();
    roundRect(ctx, -o.s * 0.68, -o.s * 0.78, o.s * 1.36, o.s * 1.02, o.s * 0.15);
    ctx.fillStyle = o.color; ctx.fill(); ctx.strokeStyle = '#f2e8cf'; ctx.lineWidth = 3; ctx.stroke();
    if (o.stripes) stripes(ctx, -o.s * 0.68, -o.s * 0.78, o.s * 1.36, o.s * 1.02, 'rgba(255,255,255,0.35)');
    ctx.fillStyle = '#fff8e6'; ctx.font = `900 ${o.s * 0.8}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.letter, 0, -o.s * 0.26);
    circle(ctx, -o.s * 0.52, -o.s * 0.62, 3, '#2b1a3a'); circle(ctx, o.s * 0.52, -o.s * 0.62, 3, '#2b1a3a');
  },
  jar(ctx, o) {
    ctx.beginPath(); ctx.moveTo(-o.s * 0.42, -o.s * 0.55); ctx.quadraticCurveTo(-o.s * 0.78, 0, -o.s * 0.55, o.s * 0.8);
    ctx.lineTo(o.s * 0.55, o.s * 0.8); ctx.quadraticCurveTo(o.s * 0.78, 0, o.s * 0.42, -o.s * 0.55); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill(); ctx.strokeStyle = 'rgba(20,10,30,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    if (o.stripes) stripes(ctx, -o.s * 0.7, -o.s * 0.4, o.s * 1.4, o.s * 1.1, 'rgba(255,255,255,0.45)');
    ellipse(ctx, 0, -o.s * 0.58, o.s * 0.46, o.s * 0.16, o.accent);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-o.s * 0.3, -o.s * 0.92, o.s * 0.6, o.s * 0.3);
    ellipse(ctx, -o.s * 0.3, 0, o.s * 0.13, o.s * 0.42, 'rgba(255,255,255,0.4)');
  },
  cat(ctx, o) {
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-o.s * 0.55, o.s * 0.55); ctx.quadraticCurveTo(-o.s * 1.15, o.s * 0.3, -o.s * 0.95, -o.s * 0.45); ctx.stroke();
    ellipse(ctx, 0, o.s * 0.38, o.s * 0.68, o.s * 0.5, o.color);
    circle(ctx, o.s * 0.42, -o.s * 0.28, o.s * 0.46, o.color);
    for (const d of [-0.3, 0.3]) { ctx.fillStyle = o.color; ctx.beginPath(); ctx.moveTo(o.s * (0.42 + d - 0.18), -o.s * 0.6); ctx.lineTo(o.s * (0.42 + d), -o.s * 1.02); ctx.lineTo(o.s * (0.42 + d + 0.2), -o.s * 0.58); ctx.closePath(); ctx.fill(); }
    if (o.stripes) stripes(ctx, -o.s * 0.65, -o.s * 0.1, o.s * 1.3, o.s * 0.95, 'rgba(30,18,40,0.45)');
    circle(ctx, o.s * 0.3, -o.s * 0.32, o.s * 0.07, o.lit ? '#ffe97a' : '#241430');
    circle(ctx, o.s * 0.56, -o.s * 0.32, o.s * 0.07, o.lit ? '#ffe97a' : '#241430');
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.4;
    for (const d of [-0.12, 0, 0.12]) { ctx.beginPath(); ctx.moveTo(o.s * 0.72, o.s * (-0.18 + d)); ctx.lineTo(o.s * 1.12, o.s * (-0.24 + d * 1.6)); ctx.stroke(); }
  },
  flower(ctx, o) {
    ctx.fillStyle = '#a0522d'; ctx.beginPath(); ctx.moveTo(-o.s * 0.5, o.s * 0.25); ctx.lineTo(o.s * 0.5, o.s * 0.25); ctx.lineTo(o.s * 0.36, o.s * 0.9); ctx.lineTo(-o.s * 0.36, o.s * 0.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.accent; ctx.fillRect(-o.s * 0.56, o.s * 0.08, o.s * 1.12, o.s * 0.2);
    ctx.strokeStyle = '#2e7a44'; ctx.lineWidth = 3.4;
    for (const d of [-0.35, 0, 0.35]) { ctx.beginPath(); ctx.moveTo(0, o.s * 0.15); ctx.quadraticCurveTo(o.s * d, -o.s * 0.3, o.s * d * 1.4, -o.s * 0.62); ctx.stroke(); ellipse(ctx, o.s * d * 0.8, -o.s * 0.22, o.s * 0.2, o.s * 0.1, '#3fae5a'); }
    for (const [fx, fy] of [[-0.5, -0.66], [0, -0.85], [0.5, -0.66]]) {
      for (let p = 0; p < 6; p++) { const a = p * Math.PI / 3; ellipse(ctx, o.s * fx + Math.cos(a) * o.s * 0.17, o.s * fy + Math.sin(a) * o.s * 0.17, o.s * 0.16, o.s * 0.11, o.color); }
      circle(ctx, o.s * fx, o.s * fy, o.s * 0.12, '#ffd93d');
    }
    if (o.stripes) stripes(ctx, -o.s * 0.5, o.s * 0.25, o.s, o.s * 0.65, 'rgba(255,255,255,0.5)');
  },
  cup(ctx, o) {
    if (o.lit) { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (const d of [-0.25, 0.15]) { ctx.beginPath(); ctx.moveTo(o.s * d, -o.s * 0.45); ctx.quadraticCurveTo(o.s * (d + 0.22), -o.s * 0.75, o.s * d, -o.s * 1.05); ctx.stroke(); } }
    ctx.fillStyle = o.color; ctx.beginPath(); ctx.moveTo(-o.s * 0.62, -o.s * 0.35); ctx.lineTo(o.s * 0.62, -o.s * 0.35);
    ctx.quadraticCurveTo(o.s * 0.55, o.s * 0.55, 0, o.s * 0.6); ctx.quadraticCurveTo(-o.s * 0.55, o.s * 0.55, -o.s * 0.62, -o.s * 0.35); ctx.closePath(); ctx.fill();
    if (o.stripes) stripes(ctx, -o.s * 0.62, -o.s * 0.35, o.s * 1.24, o.s * 0.95, 'rgba(255,255,255,0.5)');
    ellipse(ctx, 0, -o.s * 0.35, o.s * 0.62, o.s * 0.15, '#6e421c');
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.16; ctx.beginPath(); ctx.arc(o.s * 0.78, o.s * 0.05, o.s * 0.3, -1.2, 1.2); ctx.stroke();
    ellipse(ctx, 0, o.s * 0.78, o.s * 0.85, o.s * 0.16, o.accent);
  },
  hat(ctx, o) {
    ellipse(ctx, 0, o.s * 0.42, o.s * 0.95, o.s * 0.24, o.color);
    ctx.fillStyle = o.color; ctx.beginPath(); ctx.moveTo(-o.s * 0.55, o.s * 0.42); ctx.quadraticCurveTo(-o.s * 0.5, -o.s * 0.75, 0, -o.s * 0.85);
    ctx.quadraticCurveTo(o.s * 0.55, -o.s * 0.7, o.s * 0.55, o.s * 0.42); ctx.closePath(); ctx.fill();
    if (o.stripes) stripes(ctx, -o.s * 0.55, -o.s * 0.85, o.s * 1.1, o.s * 1.27, 'rgba(255,255,255,0.45)');
    ctx.fillStyle = o.accent; ctx.fillRect(-o.s * 0.56, o.s * 0.12, o.s * 1.12, o.s * 0.26);
    circle(ctx, o.s * 0.34, o.s * 0.25, o.s * 0.13, '#ffd93d');
  },
  star(ctx, o) {
    if (o.lit) glow(ctx, 0, 0, o.s * 1.4, 'rgba(255,230,150,0.55)');
    ctx.fillStyle = o.lit ? o.color : '#5a5470'; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? o.s * 0.45 : o.s; const a = -Math.PI / 2 + i * Math.PI / 5;
      const x = Math.cos(a) * r; const y = Math.sin(a) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(36,20,48,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    if (o.stripes) stripes(ctx, -o.s, -o.s, o.s * 2, o.s * 2, 'rgba(255,255,255,0.4)');
  },
  boat(ctx, o) {
    ctx.strokeStyle = '#3a2415'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(0, o.s * 0.4); ctx.lineTo(0, -o.s * 1.05); ctx.stroke();
    ctx.fillStyle = o.color; ctx.beginPath(); ctx.moveTo(o.s * 0.06, -o.s * 1.02); ctx.lineTo(o.s * 0.06, o.s * 0.28); ctx.lineTo(o.s * 0.78, o.s * 0.28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.accent; ctx.beginPath(); ctx.moveTo(-o.s * 0.06, -o.s * 0.85); ctx.lineTo(-o.s * 0.06, o.s * 0.28); ctx.lineTo(-o.s * 0.62, o.s * 0.28); ctx.closePath(); ctx.fill();
    if (o.stripes) stripes(ctx, 0, -o.s, o.s * 0.8, o.s * 1.3, 'rgba(255,255,255,0.55)');
    ctx.fillStyle = '#6e3a1e'; ctx.beginPath(); ctx.moveTo(-o.s * 0.95, o.s * 0.4); ctx.lineTo(o.s * 0.95, o.s * 0.4);
    ctx.lineTo(o.s * 0.62, o.s * 0.92); ctx.lineTo(-o.s * 0.62, o.s * 0.92); ctx.closePath(); ctx.fill();
    if (o.lit) { glow(ctx, 0, -o.s * 1.12, o.s * 0.8, 'rgba(255,205,110,0.6)'); circle(ctx, 0, -o.s * 1.12, o.s * 0.14, '#ffe9b0'); }
  },
  bird(ctx, o) {
    ellipse(ctx, 0, o.s * 0.15, o.s * 0.62, o.s * 0.45, o.color);
    circle(ctx, o.s * 0.5, -o.s * 0.3, o.s * 0.34, o.color);
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(o.s * 0.8, -o.s * 0.34); ctx.lineTo(o.s * 1.18, -o.s * 0.2); ctx.lineTo(o.s * 0.8, -o.s * 0.08); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.accent; ctx.beginPath(); ctx.ellipse(-o.s * 0.08, o.s * 0.12, o.s * 0.42, o.s * 0.26, -0.5, 0, Math.PI * 2); ctx.fill();
    if (o.stripes) stripes(ctx, -o.s * 0.6, -o.s * 0.3, o.s * 1.2, o.s * 0.9, 'rgba(255,255,255,0.45)');
    ctx.fillStyle = o.color; ctx.beginPath(); ctx.moveTo(-o.s * 0.55, o.s * 0.3); ctx.lineTo(-o.s * 1.15, o.s * 0.62); ctx.lineTo(-o.s * 0.5, o.s * 0.62); ctx.closePath(); ctx.fill();
    circle(ctx, o.s * 0.58, -o.s * 0.36, o.s * 0.07, '#18102a');
    ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-o.s * 0.1, o.s * 0.58); ctx.lineTo(-o.s * 0.1, o.s * 0.9); ctx.moveTo(o.s * 0.2, o.s * 0.58); ctx.lineTo(o.s * 0.2, o.s * 0.9); ctx.stroke();
  },
  window(ctx, o) {
    roundRect(ctx, -o.s * 0.58, -o.s * 0.85, o.s * 1.16, o.s * 1.7, o.s * 0.5);
    ctx.fillStyle = o.lit ? '#ffd98a' : '#2e2a4a'; ctx.fill();
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.16; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,36,20,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.85); ctx.lineTo(0, o.s * 0.85); ctx.moveTo(-o.s * 0.58, 0); ctx.lineTo(o.s * 0.58, 0); ctx.stroke();
    if (o.lit) { ctx.fillStyle = 'rgba(90,50,20,0.85)'; circle(ctx, o.s * 0.28, o.s * 0.42, o.s * 0.17, 'rgba(90,50,20,0.85)'); }
    if (o.stripes) stripes(ctx, -o.s * 0.58, -o.s * 0.85, o.s * 1.16, o.s * 1.7, 'rgba(255,90,110,0.45)');
    ctx.fillStyle = o.accent; ctx.fillRect(-o.s * 0.72, o.s * 0.85, o.s * 1.44, o.s * 0.16);
  },
  moon(ctx, o) {
    if (o.lit) glow(ctx, 0, 0, o.s * 1.5, 'rgba(255,240,190,0.5)');
    ctx.beginPath();
    ctx.arc(0, 0, o.s * 0.8, -Math.PI / 2, Math.PI / 2, true);
    ctx.quadraticCurveTo(o.s * 0.05, 0, 0, -o.s * 0.8);
    ctx.closePath(); ctx.fillStyle = o.lit ? '#f7ead0' : '#8a8296'; ctx.fill();
    if (o.stripes) stripes(ctx, -o.s * 0.8, -o.s * 0.8, o.s * 1.6, o.s * 1.6, 'rgba(255,179,71,0.4)');
  },
  clock(ctx, o) {
    ctx.strokeStyle = '#241430'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, o.s); ctx.lineTo(0, o.s * 0.55); ctx.stroke();
    circle(ctx, 0, -o.s * 0.15, o.s * 0.78, '#f7ead0');
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.16; ctx.beginPath(); ctx.arc(0, -o.s * 0.15, o.s * 0.78, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; circle(ctx, Math.cos(a) * o.s * 0.6, -o.s * 0.15 + Math.sin(a) * o.s * 0.6, 2.2, '#3a2a4a'); }
    const hourA = (o.variant * 2.1) + (o.stripes ? 1.4 : 0);
    ctx.strokeStyle = '#241430'; ctx.lineCap = 'round';
    ctx.lineWidth = o.s * 0.11; ctx.beginPath(); ctx.moveTo(0, -o.s * 0.15); ctx.lineTo(Math.cos(hourA) * o.s * 0.42, -o.s * 0.15 + Math.sin(hourA) * o.s * 0.42); ctx.stroke();
    ctx.lineWidth = o.s * 0.07; ctx.beginPath(); ctx.moveTo(0, -o.s * 0.15); ctx.lineTo(Math.cos(hourA + 2.4) * o.s * 0.62, -o.s * 0.15 + Math.sin(hourA + 2.4) * o.s * 0.62); ctx.stroke();
    circle(ctx, 0, -o.s * 0.15, o.s * 0.09, o.accent);
  },
  tree(ctx, o) {
    ctx.fillStyle = '#5a3a26'; ctx.beginPath(); ctx.moveTo(-o.s * 0.16, o.s); ctx.lineTo(-o.s * 0.07, 0); ctx.lineTo(o.s * 0.07, 0); ctx.lineTo(o.s * 0.16, o.s); ctx.closePath(); ctx.fill();
    const greens = [o.color, '#2e7a44', '#3fae5a'];
    circle(ctx, 0, -o.s * 0.62, o.s * 0.58, greens[1]); circle(ctx, -o.s * 0.48, -o.s * 0.28, o.s * 0.44, greens[2]);
    circle(ctx, o.s * 0.48, -o.s * 0.28, o.s * 0.44, greens[1]); circle(ctx, 0, -o.s * 0.2, o.s * 0.5, o.color);
    for (let i = 0; i < 6; i++) circle(ctx, Math.cos(i * 2.4 + o.variant) * o.s * 0.45, -o.s * 0.45 + Math.sin(i * 2.4) * o.s * 0.35, o.s * 0.1, i % 2 ? '#ff5a6e' : '#ffd93d');
    if (o.stripes) stripes(ctx, -o.s * 0.9, -o.s * 1.2, o.s * 1.8, o.s * 1.4, 'rgba(255,255,255,0.3)');
  },
  chimney(ctx, o) {
    ctx.fillStyle = '#8a4a3a'; ctx.fillRect(-o.s * 0.42, -o.s * 0.3, o.s * 0.84, o.s * 1.25);
    ctx.fillStyle = o.color; ctx.fillRect(-o.s * 0.55, -o.s * 0.55, o.s * 1.1, o.s * 0.28);
    ctx.strokeStyle = 'rgba(40,20,20,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-o.s * 0.42, o.s * (0.05 + i * 0.3)); ctx.lineTo(o.s * 0.42, o.s * (0.05 + i * 0.3)); ctx.stroke(); }
    if (o.stripes) stripes(ctx, -o.s * 0.42, -o.s * 0.3, o.s * 0.84, o.s * 1.25, 'rgba(255,255,255,0.4)');
    if (o.lit) for (let i = 0; i < 3; i++) circle(ctx, o.s * (0.1 + i * 0.22), -o.s * (0.85 + i * 0.34), o.s * (0.2 + i * 0.09), 'rgba(240,235,255,0.75)');
  },
  book(ctx, o) {
    roundRect(ctx, -o.s * 0.55, -o.s * 0.85, o.s * 1.1, o.s * 1.7, o.s * 0.1);
    ctx.fillStyle = o.color; ctx.fill(); ctx.strokeStyle = 'rgba(20,10,30,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = o.accent; ctx.fillRect(-o.s * 0.55, -o.s * 0.62, o.s * 1.1, o.s * 0.14); ctx.fillRect(-o.s * 0.55, o.s * 0.5, o.s * 1.1, o.s * 0.14);
    if (o.stripes) stripes(ctx, -o.s * 0.55, -o.s * 0.85, o.s * 1.1, o.s * 1.7, 'rgba(255,255,255,0.4)');
    ctx.fillStyle = '#fff8e6'; ctx.font = `900 ${o.s * 0.85}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.letter, 0, -o.s * 0.05);
    ctx.strokeStyle = '#f2e8cf'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.s * 0.38, -o.s * 0.85); ctx.lineTo(o.s * 0.38, o.s * 0.85); ctx.stroke();
  },
};

export function paintObject(ctx, obj) {
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.rotate(obj.tilt || 0);
  if (obj.flip) ctx.scale(-1, 1);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 4;
  ellipse(ctx, 0, obj.s * 0.98, obj.s * 0.72, obj.s * 0.16, 'rgba(8,4,18,0.35)');
  (PAINTERS[obj.kind] || PAINTERS.star)(ctx, obj);
  ctx.restore();
}

export function paintPanel(ctx, scene, objects) {
  ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  paintBackdrop(ctx, scene);
  const sorted = [...objects].sort((a, b) => a.y - b.y);
  for (const obj of sorted) paintObject(ctx, obj);
}

// The satisfying ring: double circle, tick, and a soft halo. Drawn on both panels.
export function paintFoundRing(ctx, x, y, radius, pulse = 0) {
  const r = radius * (1 + pulse * 0.12);
  ctx.save();
  glow(ctx, x, y, r * 1.7, 'rgba(110,224,122,0.4)');
  ctx.strokeStyle = '#173d1e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#6ee07a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(x, y, r - 6, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, x + r * 0.72, y - r * 0.72, 11, '#6ee07a');
  ctx.strokeStyle = '#123d1a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72); ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 4);
  ctx.lineTo(x + r * 0.72 + 5.5, y - r * 0.72 - 4.5); ctx.stroke();
  ctx.restore();
}

export function paintHintPulse(ctx, x, y, radius, t) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.9 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,217,61,${0.85 * (1 - phase)})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, radius * (0.4 + phase * 1.5), 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
