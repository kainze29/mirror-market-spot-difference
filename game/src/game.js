// game.js: Mirror Market rules and screens. Tour, Blitz and Zen modes, hint tools,
// combo scoring, strikes, pause, scene map, grades and saved progress.
import { SCENES, SCENE_WIDTH, SCENE_HEIGHT, DIFFERENCES_PER_SCENE } from './scenes.js';
import { buildSceneObjects, chooseDifferences, applyMutations, leftPanelObjects, hitDifference, quadrantName } from './differences.js';
import { paintPanel, paintFoundRing, paintHintPulse } from './paint.js';
import { BazaarSounds } from './audio.js';

export const MODES = {
  tour: { label: 'Grand Tour', seconds: 0 },
  blitz: { label: 'Blitz · 90 seconds', seconds: 90 },
  zen: { label: 'Zen · no clock', seconds: 0 },
};
const PROGRESS_KEY = 'mirror-market-progress-v1';
const $ = (id) => document.getElementById(id);
const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

export class MirrorMarketGame {
  constructor() {
    this.sounds = new BazaarSounds();
    this.mode = 'tour';
    this.sceneIndex = 0;
    this.score = 0; this.tourScore = 0; this.combo = 1; this.strikes = 0;
    this.elapsed = 0; this.remaining = 0; this.lastFindAt = -99; this.lastTickSecond = -1;
    this.playing = false; this.paused = false; this.overlayOpen = false;
    this.hints = { lantern: 3, whisper: 3, blink: 2 }; this.hintsUsed = 0;
    this.magnifier = false; this.mouse = { panel: null, x: 0, y: 0 };
    this.hintPulse = null; this.blinkUntil = 0; this.wrongMark = null;
    this.keyboardCursor = { x: 300, y: 225, visible: false };
    this.progress = this.loadProgress();
    this.offLeft = document.createElement('canvas'); this.offLeft.width = SCENE_WIDTH; this.offLeft.height = SCENE_HEIGHT;
    this.offRight = document.createElement('canvas'); this.offRight.width = SCENE_WIDTH; this.offRight.height = SCENE_HEIGHT;
    this.bindControls();
    this.startScene(0);
    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  loadProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || { stars: {}, best: {} }; }
    catch { return { stars: {}, best: {} }; }
  }
  saveProgress() { try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(this.progress)); } catch { /* private mode */ } }
  totalStars() { return Object.values(this.progress.stars).reduce((a, b) => a + b, 0); }

  bindControls() {
    for (const btn of document.querySelectorAll('.mode-btn')) {
      btn.addEventListener('click', () => this.setMode(btn.dataset.mode));
    }
    $('btn-lantern').addEventListener('click', () => this.useLantern());
    $('btn-whisper').addEventListener('click', () => this.useWhisper());
    $('btn-blink').addEventListener('click', () => this.useSecondLook());
    $('btn-magnifier').addEventListener('click', () => this.toggleMagnifier());
    $('btn-map').addEventListener('click', () => this.showMap());
    $('btn-pause').addEventListener('click', () => this.togglePause());
    $('btn-sound').addEventListener('click', () => {
      this.sounds.muted = !this.sounds.muted;
      $('btn-sound').textContent = this.sounds.muted ? 'Sound off' : 'Sound on';
    });
    $('btn-help').addEventListener('click', () => this.showHelp());
    for (const [id, panel] of [['panel-left', 'left'], ['panel-right', 'right']]) {
      const canvas = $(id);
      canvas.addEventListener('click', (ev) => { const p = this.canvasPoint(canvas, ev); this.guess(p.x, p.y, panel); });
      canvas.addEventListener('mousemove', (ev) => { const p = this.canvasPoint(canvas, ev); this.mouse = { panel, x: p.x, y: p.y }; });
      canvas.addEventListener('mouseleave', () => { if (this.mouse.panel === panel) this.mouse.panel = null; });
    }
    window.addEventListener('keydown', (ev) => this.onKey(ev));
  }

  canvasPoint(canvas, ev) {
    const rect = canvas.getBoundingClientRect();
    return { x: (ev.clientX - rect.left) * SCENE_WIDTH / rect.width, y: (ev.clientY - rect.top) * SCENE_HEIGHT / rect.height };
  }

  onKey(ev) {
    const key = ev.key.toLowerCase();
    if (key === 'escape' || key === 'p') { this.togglePause(); return; }
    if (this.overlayOpen || this.paused) return;
    if (key === 'h') this.useLantern();
    else if (key === 'w') this.useWhisper();
    else if (key === 'b') this.useSecondLook();
    else if (key === 'm') this.toggleMagnifier();
    else if (key.startsWith('arrow')) {
      ev.preventDefault(); this.keyboardCursor.visible = true;
      const step = ev.shiftKey ? 42 : 15;
      if (key === 'arrowleft') this.keyboardCursor.x = Math.max(8, this.keyboardCursor.x - step);
      if (key === 'arrowright') this.keyboardCursor.x = Math.min(SCENE_WIDTH - 8, this.keyboardCursor.x + step);
      if (key === 'arrowup') this.keyboardCursor.y = Math.max(8, this.keyboardCursor.y - step);
      if (key === 'arrowdown') this.keyboardCursor.y = Math.min(SCENE_HEIGHT - 8, this.keyboardCursor.y + step);
    } else if (key === 'enter' && this.keyboardCursor.visible) {
      this.guess(this.keyboardCursor.x, this.keyboardCursor.y, 'left');
    }
  }

  setMode(mode) {
    this.mode = mode;
    for (const btn of document.querySelectorAll('.mode-btn')) btn.classList.toggle('active', btn.dataset.mode === mode);
    this.tourScore = 0;
    this.startScene(this.sceneIndex);
    this.setMessage(mode === 'blitz' ? 'Blitz: 90 seconds, three strikes and the scene ends. Wrong clicks cost 3 seconds.'
      : mode === 'zen' ? 'Zen: no clock, no strikes. Just you and the almosts.'
      : 'Grand Tour: all 14 scenes in order. The clock only watches.');
  }

  startScene(index) {
    this.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
    this.scene = SCENES[this.sceneIndex];
    const objects = buildSceneObjects(this.scene, this.sceneIndex);
    this.differences = chooseDifferences(this.scene, this.sceneIndex, objects);
    this.leftObjects = leftPanelObjects(objects, this.differences);
    this.rightObjects = applyMutations(objects, this.differences);
    this.score = 0; this.combo = 1; this.strikes = 0; this.clicks = 0;
    this.elapsed = 0; this.remaining = MODES[this.mode].seconds; this.lastFindAt = -99; this.lastTickSecond = -1;
    this.hints = { lantern: 3, whisper: 3, blink: 2 }; this.hintsUsed = 0;
    this.hintPulse = null; this.blinkUntil = 0; this.wrongMark = null;
    this.playing = true; this.paused = false;
    this.hideOverlay();
    $('scene-name').textContent = this.scene.name;
    $('scene-place').textContent = `${this.scene.place} · scene ${this.sceneIndex + 1} of 14`;
    $('mode-label').textContent = MODES[this.mode].label;
    this.setMessage(this.scene.blurb);
    this.refreshHud();
  }

  foundCount() { return this.differences.filter((d) => d.found).length; }
  unfound() { return this.differences.filter((d) => !d.found); }

  refreshHud() {
    const found = this.foundCount(); const remain = DIFFERENCES_PER_SCENE - found;
    $('counter').textContent = `${found} of ${DIFFERENCES_PER_SCENE} found`;
    $('remain').textContent = remain === 1 ? '1 remains' : `${remain} remain`;
    $('score').textContent = `Score ${this.score.toLocaleString('en-US')}`;
    $('combo').textContent = this.mode === 'zen'
      ? `Combo ×${this.combo} · no strikes in Zen`
      : `Combo ×${this.combo} · Strikes ${this.strikes}${this.mode === 'blitz' ? ' of 3' : ''}`;
    $('charges-lantern').textContent = `×${this.hints.lantern}`;
    $('charges-whisper').textContent = `×${this.hints.whisper}`;
    $('charges-blink').textContent = `×${this.hints.blink}`;
    $('btn-lantern').disabled = this.hints.lantern <= 0 || !this.playing;
    $('btn-whisper').disabled = this.hints.whisper <= 0 || !this.playing;
    $('btn-blink').disabled = this.hints.blink <= 0 || !this.playing;
    $('btn-magnifier').classList.toggle('active', this.magnifier);
    const fill = $('timer-fill'); const text = $('timer-text');
    if (this.mode === 'blitz') {
      const frac = Math.max(0, this.remaining / MODES.blitz.seconds);
      fill.style.width = `${frac * 100}%`;
      fill.classList.toggle('danger', this.remaining <= 20);
      text.textContent = fmtTime(Math.ceil(this.remaining));
      text.classList.toggle('danger', this.remaining <= 20);
    } else {
      fill.style.width = `${(found / DIFFERENCES_PER_SCENE) * 100}%`;
      fill.classList.remove('danger'); text.classList.remove('danger');
      text.textContent = fmtTime(this.elapsed);
    }
  }

  setMessage(text) { $('message').textContent = text; }

  guess(x, y, panel) {
    if (!this.playing || this.paused || this.overlayOpen) return;
    this.sounds.ensureContext();
    const diff = hitDifference(this.differences, x, y);
    if (diff) {
      diff.found = true; diff.foundAt = performance.now();
      this.clicks++;
      this.combo = (this.elapsed - this.lastFindAt <= 7) ? Math.min(8, this.combo + 1) : 1;
      this.lastFindAt = this.elapsed;
      const points = 100 * this.combo + (this.mode === 'blitz' ? 25 : 0);
      this.score += points;
      this.hintPulse = null;
      this.sounds.found(this.combo);
      const remain = DIFFERENCES_PER_SCENE - this.foundCount();
      this.setMessage(remain > 0
        ? `Found it: ${diff.label}. +${points} points, combo ×${this.combo}. ${remain} still hiding.`
        : `Found it: ${diff.label}. That was the last almost.`);
      this.refreshHud();
      if (remain === 0) this.finishScene(true);
      return;
    }
    // Clicking an already-ringed difference is free; anywhere else is a strike.
    if (this.differences.some((d) => d.found && Math.hypot(d.x - x, d.y - y) <= d.radius)) return;
    this.clicks++;
    this.combo = 1;
    this.wrongMark = { x, y, panel, until: performance.now() + 650 };
    const wrap = $(panel === 'left' ? 'wrap-left' : 'wrap-right');
    wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
    this.sounds.wrong();
    if (this.mode === 'zen') {
      this.setMessage('Not there. Zen forgives; keep looking.');
    } else {
      this.strikes++;
      if (this.mode === 'blitz') {
        this.remaining = Math.max(0, this.remaining - 3);
        this.setMessage(`Strike ${this.strikes} of 3, and 3 seconds gone. The bazaar winces.`);
        if (this.strikes >= 3) { this.refreshHud(); this.finishScene(false, 'Three strikes. The stallholders shake their heads.'); return; }
        if (this.remaining <= 0) { this.refreshHud(); this.finishScene(false, 'Time. The lanterns dim.'); return; }
      } else {
        this.setMessage(`Strike ${this.strikes}. That part is honestly identical.`);
      }
    }
    this.refreshHud();
  }

  useLantern() {
    if (!this.playing || this.paused || this.overlayOpen || this.hints.lantern <= 0) return;
    const target = this.unfound()[0]; if (!target) return;
    this.hints.lantern--; this.hintsUsed++; this.sounds.hint();
    const colW = SCENE_WIDTH / 3; const rowH = SCENE_HEIGHT / 3;
    const col = Math.min(2, Math.floor(target.x / colW)); const row = Math.min(2, Math.floor(target.y / rowH));
    this.hintPulse = { x: col * colW + colW / 2, y: row * rowH + rowH / 2, rect: [col * colW, row * rowH, colW, rowH], until: performance.now() + 4200 };
    this.setMessage(`The lantern glows over the ${quadrantName(target.x, target.y)} of the picture. Something there is almost.`);
    this.refreshHud();
  }

  useWhisper() {
    if (!this.playing || this.paused || this.overlayOpen || this.hints.whisper <= 0) return;
    const target = this.unfound()[0]; if (!target) return;
    this.hints.whisper--; this.hintsUsed++; this.sounds.hint();
    this.setMessage(`A whisper from the next stall: ${target.label}, somewhere ${quadrantName(target.x, target.y)}.`);
    this.refreshHud();
  }

  useSecondLook() {
    if (!this.playing || this.paused || this.overlayOpen || this.hints.blink <= 0) return;
    this.hints.blink--; this.hintsUsed++; this.sounds.hint();
    this.blinkUntil = performance.now() + 2100;
    this.setMessage('Second Look: the Almost flickers back to the Bazaar. Watch what jumps.');
    this.refreshHud();
  }

  toggleMagnifier() {
    this.magnifier = !this.magnifier;
    this.setMessage(this.magnifier ? 'Magnifier on: hover either picture to inspect it up close.' : 'Magnifier off.');
    this.refreshHud();
  }

  togglePause() {
    if (!this.playing) return;
    if (this.paused) { this.paused = false; this.hideOverlay(); this.setMessage('Back to the hunt.'); return; }
    if (this.overlayOpen) { this.hideOverlay(); return; }
    this.paused = true;
    this.showOverlay(`
      <div class="overlay-card"><h2>Paused</h2>
      <p>The bazaar holds its breath. ${this.foundCount()} of ${DIFFERENCES_PER_SCENE} found in ${this.scene.name}.</p>
      <div class="overlay-actions"><button class="primary-btn" data-act="resume">Resume hunting</button>
      <button data-act="map">Scene map</button><button data-act="restart">Restart scene</button></div></div>`);
  }

  gradeFor(won) {
    const accuracy = this.clicks ? this.foundCount() / this.clicks : 0;
    if (!won) return { grade: '—', stars: 0, accuracy };
    let points = accuracy * 60 + Math.max(0, 25 - this.hintsUsed * 5);
    if (this.mode === 'blitz') points += Math.min(15, this.remaining / 6);
    else points += Math.max(0, 15 - this.elapsed / 24);
    const grade = points >= 88 ? 'S' : points >= 74 ? 'A' : points >= 58 ? 'B' : 'C';
    const stars = points >= 80 ? 3 : points >= 60 ? 2 : 1;
    return { grade, stars, accuracy };
  }

  finishScene(won, reason = '') {
    this.playing = false;
    const { grade, stars, accuracy } = this.gradeFor(won);
    if (won) {
      this.sounds.win();
      const timeBonus = this.mode === 'blitz' ? Math.round(this.remaining) * 10 : 0;
      this.score += timeBonus;
      this.tourScore += this.score;
      const prev = this.progress.stars[this.scene.id] || 0;
      if (stars > prev) this.progress.stars[this.scene.id] = stars;
      if (this.score > (this.progress.best[this.scene.id] || 0)) this.progress.best[this.scene.id] = this.score;
      this.saveProgress();
      const isFinale = this.sceneIndex === SCENES.length - 1;
      if (isFinale && this.mode === 'tour') { this.showGrandTotal(grade, stars, accuracy, timeBonus); this.refreshHud(); return; }
      this.showOverlay(`
        <div class="overlay-card"><h2>${this.scene.name} solved</h2>
        <div class="big-grade">${grade}</div>
        <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <div class="stat-row">
          <div class="stat"><b>${this.foundCount()} / ${DIFFERENCES_PER_SCENE}</b><span>found</span></div>
          <div class="stat"><b>${fmtTime(this.elapsed)}</b><span>time</span></div>
          <div class="stat"><b>${Math.round(accuracy * 100)}%</b><span>accuracy</span></div>
          <div class="stat"><b>${this.score.toLocaleString('en-US')}</b><span>score${timeBonus ? ` incl. +${timeBonus} time` : ''}</span></div>
        </div>
        <p>${this.totalStars()} of 42 stars across the bazaar. ${isFinale ? 'That was the finale.' : `Next: ${SCENES[this.sceneIndex + 1].name}.`}</p>
        <div class="overlay-actions">
          ${isFinale ? '' : '<button class="primary-btn" data-act="next">Next scene</button>'}
          <button data-act="replay">Replay</button><button data-act="map">Scene map</button>
        </div></div>`);
    } else {
      this.sounds.lose();
      this.showOverlay(`
        <div class="overlay-card"><h2>The almosts win this round</h2>
        <p>${reason}</p>
        <div class="stat-row">
          <div class="stat"><b>${this.foundCount()} / ${DIFFERENCES_PER_SCENE}</b><span>found</span></div>
          <div class="stat"><b>${DIFFERENCES_PER_SCENE - this.foundCount()}</b><span>still hiding</span></div>
          <div class="stat"><b>${this.score.toLocaleString('en-US')}</b><span>score</span></div>
        </div>
        <div class="overlay-actions"><button class="primary-btn" data-act="replay">Try again</button>
        <button data-act="zen">Switch to Zen</button><button data-act="map">Scene map</button></div></div>`);
    }
    this.refreshHud();
  }

  showGrandTotal(grade, stars, accuracy, timeBonus) {
    this.showOverlay(`
      <div class="overlay-card"><h1>Grand Tour complete</h1>
      <div class="big-grade">${grade}</div>
      <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p>Fourteen scenes, 210 almosts, one very patient pair of eyes.</p>
      <div class="stat-row">
        <div class="stat"><b>${this.tourScore.toLocaleString('en-US')}</b><span>tour score</span></div>
        <div class="stat"><b>${this.totalStars()} / 42</b><span>stars</span></div>
        <div class="stat"><b>${Math.round(accuracy * 100)}%</b><span>finale accuracy</span></div>
        <div class="stat"><b>${fmtTime(this.elapsed)}</b><span>finale time</span></div>
      </div>
      <div class="overlay-actions"><button class="primary-btn" data-act="map">Scene map</button>
      <button data-act="restart-tour">Tour again</button></div></div>`);
  }

  showMap() {
    const cards = SCENES.map((scene, i) => {
      const stars = this.progress.stars[scene.id] || 0;
      return `<div class="map-card${i === this.sceneIndex ? ' current' : ''}" data-scene="${i}">
        <canvas width="150" height="112"></canvas>
        <div class="map-name">${i + 1}. ${scene.name}</div>
        <div class="map-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div></div>`;
    }).join('');
    this.showOverlay(`
      <div class="overlay-card"><h2>The Night Bazaar map</h2>
      <p>14 scenes · 15 differences each · 210 almosts · you hold ${this.totalStars()} of 42 stars. Pick a stall.</p>
      <div id="map-grid">${cards}</div>
      <div class="overlay-actions"><button class="primary-btn" data-act="resume">Back to the hunt</button></div></div>`);
    document.querySelectorAll('.map-card').forEach((card, i) => {
      const ctx = card.querySelector('canvas').getContext('2d');
      ctx.save(); ctx.scale(150 / SCENE_WIDTH, 112 / SCENE_HEIGHT);
      const objs = buildSceneObjects(SCENES[i], i);
      paintPanel(ctx, SCENES[i], leftPanelObjects(objs, chooseDifferences(SCENES[i], i, objs)));
      ctx.restore();
      card.addEventListener('click', () => { this.hideOverlay(); this.paused = false; this.startScene(i); });
    });
  }

  showHelp() {
    this.showOverlay(`
      <div class="overlay-card"><h2>How to play</h2>
      <div class="help-list">
        <p>Two pictures: <b>The Bazaar</b> and <b>The Almost</b>. Fifteen things changed between them: colours, letters, stripes, lights, sizes, things vanished, things appeared. Click a difference on <b>either</b> picture to ring it on both.</p>
        <p><b>Grand Tour</b> walks all 14 scenes. <b>Blitz</b> gives 90 seconds and three strikes. <b>Zen</b> has no clock and no strikes. Fast finds build a <b>combo</b> worth up to ×8.</p>
        <p><b>Lantern</b> (H) glows over the region hiding one. <b>Whisper</b> (W) names what changed. <b>Second Look</b> (B) flickers the Almost back to the Bazaar. <b>Magnifier</b> (M) is a lens on your cursor. Arrow keys + Enter hunt by keyboard; Esc pauses.</p>
      </div>
      <div class="overlay-actions"><button class="primary-btn" data-act="resume">Start hunting</button></div></div>`);
  }

  showOverlay(html) {
    const overlay = $('overlay');
    overlay.innerHTML = html; overlay.classList.remove('hidden'); this.overlayOpen = true;
    overlay.querySelectorAll('[data-act]').forEach((btn) => btn.addEventListener('click', () => this.overlayAction(btn.dataset.act)));
  }
  hideOverlay() { const o = $('overlay'); o.classList.add('hidden'); o.innerHTML = ''; this.overlayOpen = false; }

  overlayAction(act) {
    if (act === 'resume') { this.paused = false; this.hideOverlay(); if (!this.playing) this.startScene(this.sceneIndex); }
    else if (act === 'next') this.startScene(this.sceneIndex + 1);
    else if (act === 'replay' || act === 'restart') { this.paused = false; this.startScene(this.sceneIndex); }
    else if (act === 'restart-tour') { this.tourScore = 0; this.startScene(0); }
    else if (act === 'map') this.showMap();
    else if (act === 'zen') this.setMode('zen');
  }

  // Attract/demo state for screenshots and sharing a mid-hunt moment by link.
  applyDemo({ scene = 0, found = 0, mode = 'tour', time = null, screen = 'play' } = {}) {
    if (MODES[mode]) {
      this.mode = mode;
      for (const btn of document.querySelectorAll('.mode-btn')) btn.classList.toggle('active', btn.dataset.mode === mode);
    }
    this.startScene(scene);
    const order = [...this.differences].sort((a, b) => ((a.index * 7) % 15) - ((b.index * 7) % 15));
    for (let i = 0; i < Math.min(found, DIFFERENCES_PER_SCENE); i++) {
      order[i].found = true; order[i].foundAt = performance.now() - 4000;
    }
    this.clicks = found + 1; this.combo = Math.min(8, 1 + Math.floor(found / 2));
    this.score = found ? found * 175 + this.combo * 40 : 0; this.strikes = mode === 'blitz' ? 1 : 0;
    this.hints = { lantern: 2, whisper: 3, blink: 1 }; this.hintsUsed = 2;
    if (mode === 'blitz') { this.remaining = time ?? 64; this.elapsed = MODES.blitz.seconds - this.remaining; }
    else this.elapsed = time ?? 96;
    this.lastFindAt = this.elapsed;
    if (screen === 'map') {
      for (let i = 0; i < 9; i++) this.progress.stars[SCENES[i].id] = i % 3 === 0 ? 3 : 2;
      this.showMap();
    } else if (screen === 'win') {
      for (const d of this.differences) { d.found = true; d.foundAt = performance.now() - 4000; }
      this.clicks = 17; this.finishScene(true);
    } else {
      const remain = DIFFERENCES_PER_SCENE - this.foundCount();
      this.setMessage(`${this.foundCount()} ringed, ${remain} still hiding in ${this.scene.name}. Combo ×${this.combo}.`);
    }
    this.refreshHud();
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (this.playing && !this.paused && !this.overlayOpen) {
      this.elapsed += dt;
      if (this.mode === 'blitz') {
        this.remaining -= dt;
        const whole = Math.ceil(this.remaining);
        if (whole !== this.lastTickSecond) {
          this.lastTickSecond = whole;
          if (whole <= 10 && whole > 0) this.sounds.tick();
          this.refreshHud();
        }
        if (this.remaining <= 0) { this.remaining = 0; this.refreshHud(); this.finishScene(false, 'Time. The lanterns dim and the almosts keep their secrets.'); }
      } else if (Math.floor(this.elapsed) !== Math.floor(this.elapsed - dt)) this.refreshHud();
      if (this.mode === 'blitz' && Math.floor(now / 120) !== Math.floor((now - dt * 1000) / 120)) this.refreshHud();
    }
    this.render(now);
    requestAnimationFrame((t) => this.frame(t));
  }

  render(now) {
    const blinking = now < this.blinkUntil && Math.floor(now / 210) % 2 === 0;
    paintPanel(this.offLeft.getContext('2d'), this.scene, this.leftObjects);
    paintPanel(this.offRight.getContext('2d'), this.scene, blinking ? this.leftObjects : this.rightObjects);
    this.drawPanel($('panel-left'), this.offLeft, 'left', now);
    this.drawPanel($('panel-right'), this.offRight, 'right', now);
  }

  drawPanel(canvas, offscreen, panel, now) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    ctx.drawImage(offscreen, 0, 0);
    if (this.hintPulse && now < this.hintPulse.until) {
      const [rx, ry, rw, rh] = this.hintPulse.rect;
      ctx.save();
      ctx.fillStyle = 'rgba(255,217,61,0.13)'; ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = 'rgba(255,217,61,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
      ctx.strokeRect(rx + 4, ry + 4, rw - 8, rh - 8); ctx.restore();
      paintHintPulse(ctx, this.hintPulse.x, this.hintPulse.y, 52, now / 1000);
    }
    for (const diff of this.differences) {
      if (!diff.found) continue;
      const age = (now - (diff.foundAt || 0)) / 1000;
      const pulse = age < 0.45 ? Math.sin(age / 0.45 * Math.PI) : 0;
      paintFoundRing(ctx, diff.x, diff.y, Math.min(44, diff.radius), pulse);
    }
    if (this.wrongMark && this.wrongMark.panel === panel && now < this.wrongMark.until) {
      const { x, y } = this.wrongMark;
      ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
      ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15); ctx.stroke();
    }
    if (panel === 'left' && this.keyboardCursor.visible) {
      const { x, y } = this.keyboardCursor;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 9, y); ctx.moveTo(x + 9, y); ctx.lineTo(x + 24, y);
      ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 9); ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 24); ctx.stroke();
    }
    if (this.magnifier && this.mouse.panel === panel) {
      const { x, y } = this.mouse; const r = 88; const zoom = 2.2; const src = (r * 2) / zoom;
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(offscreen, x - src / 2, y - src / 2, src, src, x - r, y - r, r * 2, r * 2);
      ctx.restore();
      ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + r * 0.72, y + r * 0.72); ctx.lineTo(x + r * 1.18, y + r * 1.18); ctx.stroke();
    }
  }
}
