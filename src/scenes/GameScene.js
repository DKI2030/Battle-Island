class GameScene {
  constructor({ canvas, dom, audio, input, hud }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dom = dom;
    this.audio = audio;
    this.input = input;
    this.hud = hud;

    this.state = 'menu';
    this.selectedMapId = MAPS[0].id;
    this.selectedCharId = CHARACTERS[0].id;
    this.selectedColorId = OUTFIT_COLORS[0].id;
    this.difficulty = 'normal';
    this.touchMode = 'auto';
    this.usingTouch = false;

    this.map = MAPS[0];
    this.fighters = [];
    this.player = null;
    this.projectiles = [];
    this.particles = [];
    this.matchTimer = GAME_CONSTANTS.MATCH_DURATION_SEC;
    this.camera = { x: 0, y: 0, shake: 0 };
    this.lastTime = performance.now();
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    this.canvas.width = Math.floor(this.viewW * dpr);
    this.canvas.height = Math.floor(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.refreshTouchVisibility();
  }

  refreshTouchVisibility() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    this.usingTouch = this.touchMode === 'on' || (this.touchMode === 'auto' && coarse);
    const showTouch = this.usingTouch && this.state === 'playing';
    this.dom.touchControls.classList.toggle('hidden', !showTouch);
  }

  startMatch() {
    this.audio.init();
    this.map = MAPS.find((m) => m.id === this.selectedMapId) || MAPS[0];
    const charDef = CHARACTERS.find((c) => c.id === this.selectedCharId) || CHARACTERS[0];
    const colorDef = OUTFIT_COLORS.find((c) => c.id === this.selectedColorId) || OUTFIT_COLORS[0];

    this.projectiles = [];
    this.particles = [];
    this.matchTimer = GAME_CONSTANTS.MATCH_DURATION_SEC;
    this.camera.shake = 0;

    const shuffledSpawns = [...this.map.spawns].sort(() => Math.random() - 0.5);
    this.player = new Fighter({
      name: charDef.name,
      helmet: charDef.helmet,
      primary: colorDef.primary,
      accent: colorDef.accent,
      isPlayer: true,
      spawn: shuffledSpawns[0] || { x: 240, y: 600 }
    });

    const botPresets = [
      { name: 'BOT-REX',  helmet: 'visor',   primary: '#ef4444', accent: '#fecaca' },
      { name: 'BOT-ZAP',  helmet: 'goggles', primary: '#a855f7', accent: '#e9d5ff' },
      { name: 'BOT-VEX',  helmet: 'crest',   primary: '#14b8a6', accent: '#99f6e4' }
    ];

    this.fighters = [
      this.player,
      ...botPresets.map((bot, idx) => new Fighter({
        ...bot,
        isPlayer: false,
        spawn: shuffledSpawns[(idx + 1) % shuffledSpawns.length] || { x: 1400, y: 500 }
      }))
    ];

    this.state = 'playing';
    this.dom.menuOverlay.classList.add('hidden');
    this.dom.pauseOverlay.classList.add('hidden');
    this.dom.resultsOverlay.classList.add('hidden');
    this.dom.hudOverlay.classList.remove('hidden');
    this.refreshTouchVisibility();
    this.audio.matchStart();
  }

  getBestSpawn(fighter) {
    let best = this.map.spawns[0];
    let bestScore = -Infinity;
    for (const sp of this.map.spawns) {
      let minDist = Infinity;
      for (const other of this.fighters) {
        if (other === fighter || !other.alive) continue;
        minDist = Math.min(minDist, Math.hypot(other.x - sp.x, other.y - sp.y));
      }
      const score = minDist + Math.random() * 80;
      if (score > bestScore) { bestScore = score; best = sp; }
    }
    return best;
  }

  spawnDust(x, y, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(
        x + (Math.random() - 0.5) * 18,
        y,
        (Math.random() - 0.5) * 120,
        -20 - Math.random() * 80,
        '#e2e8f0',
        3 + Math.random() * 3,
        0.25 + Math.random() * 0.15
      ));
    }
  }

  handleElimination(victim, attacker) {
    if (!victim.alive) return;
    victim.alive = false;
    victim.respawnTimer = GAME_CONSTANTS.RESPAWN_DELAY_SEC;
    victim.deaths += 1;
    if (victim.isPlayer) this.audio.setJetpack(false);

    if (attacker && attacker !== victim) {
      attacker.kills += 1;
      attacker.score += 100;
    }

    this.audio.explode();
    this.camera.shake = Math.max(this.camera.shake, 12);

    const cx = victim.x + victim.w * 0.5;
    const cy = victim.y + victim.h * 0.5;
    for (let i = 0; i < 22; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 280;
      this.particles.push(new Particle(
        cx, cy,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 60,
        i % 2 === 0 ? victim.primary : '#fb923c',
        4 + Math.random() * 5,
        0.4 + Math.random() * 0.3
      ));
    }
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.audio.setJetpack(false);
      this.dom.pauseOverlay.classList.remove('hidden');
      this.dom.pauseOverlay.classList.add('flex');
      this.refreshTouchVisibility();
    } else if (this.state === 'paused') {
      this.resumeMatch();
    }
  }

  resumeMatch() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.lastTime = performance.now();
    this.dom.pauseOverlay.classList.add('hidden');
    this.dom.pauseOverlay.classList.remove('flex');
    this.refreshTouchVisibility();
  }

  returnToMenu() {
    this.state = 'menu';
    this.audio.setJetpack(false);
    this.dom.hudOverlay.classList.add('hidden');
    this.dom.pauseOverlay.classList.add('hidden');
    this.dom.pauseOverlay.classList.remove('flex');
    this.dom.resultsOverlay.classList.add('hidden');
    this.dom.resultsOverlay.classList.remove('flex');
    this.dom.respawnBanner.classList.add('hidden');
    this.dom.menuOverlay.classList.remove('hidden');
    this.refreshTouchVisibility();
  }

  endMatch() {
    this.state = 'results';
    this.audio.setJetpack(false);
    this.audio.matchEnd();
    this.dom.hudOverlay.classList.add('hidden');
    this.dom.respawnBanner.classList.add('hidden');
    this.refreshTouchVisibility();

    const sorted = [...this.fighters].sort((a, b) => b.score - a.score || b.kills - a.kills);
    const playerRank = sorted.findIndex((f) => f.isPlayer) + 1;
    const isWin = playerRank === 1;

    this.dom.resultBadge.textContent = isWin ? 'ARENA CHAMPION' : `RANK #${playerRank} OF ${sorted.length}`;
    this.dom.resultHeadline.textContent = isWin ? 'VICTORY!' : 'MATCH COMPLETE';
    this.dom.resultHeadline.className = `text-4xl font-bold mb-4 ${isWin ? 'text-amber-300' : 'text-sky-300'}`;

    this.dom.resultsTable.innerHTML = sorted.map((f, idx) => `
      <div class="grid grid-cols-4 items-center py-2.5 ${f.isPlayer ? 'bg-amber-400/10 text-amber-200 font-bold rounded-lg' : 'text-slate-200'}">
        <div class="text-left pl-2 flex items-center gap-2">
          <span class="text-xs text-slate-400">#${idx + 1}</span>
          <span class="w-3 h-3 rounded-full inline-block" style="background:${f.primary}"></span>
          <span class="truncate">${f.name}</span>
        </div>
        <span>${f.kills}</span>
        <span>${f.deaths}</span>
        <span class="text-emerald-300">${f.score}</span>
      </div>
    `).join('');

    this.dom.resultsOverlay.classList.remove('hidden');
    this.dom.resultsOverlay.classList.add('flex');
  }

  update(dt) {
    if (this.state !== 'playing') return;

    this.matchTimer -= dt;
    if (this.matchTimer <= 0) {
      this.matchTimer = 0;
      this.endMatch();
      return;
    }

    for (const f of this.fighters) {
      f.update(dt, this);
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const b = this.projectiles[i];
      const expired = b.update(dt, this.map);
      let hitFighter = false;

      if (!expired) {
        for (const f of this.fighters) {
          if (!f.alive || f === b.owner) continue;
          if (b.x + b.radius > f.x && b.x - b.radius < f.x + f.w && b.y + b.radius > f.y && b.y - b.radius < f.y + f.h) {
            f.hp -= b.damage;
            f.hitFlash = 0.14;
            hitFighter = true;
            if (b.owner && b.owner.isPlayer) b.owner.score += 10;

            for (let k = 0; k < 6; k++) {
              this.particles.push(new Particle(
                b.x, b.y,
                (Math.random() - 0.5) * 220,
                (Math.random() - 0.5) * 220,
                b.color, 4, 0.2
              ));
            }

            if (f.hp <= 0) {
              this.handleElimination(f, b.owner);
            } else if (f.isPlayer || (b.owner && b.owner.isPlayer)) {
              this.audio.hit();
            }
            break;
          }
        }
      }

      if (expired || hitFighter) {
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }

    const targetX = (this.player.x + this.player.w * 0.5) - this.viewW * 0.5;
    const targetY = (this.player.y + this.player.h * 0.5) - this.viewH * 0.55;
    const maxCamX = Math.max(0, this.map.worldW - this.viewW);
    const maxCamY = Math.max(0, this.map.worldH - this.viewH);
    const clampedX = Math.max(0, Math.min(maxCamX, targetX));
    const clampedY = Math.max(0, Math.min(maxCamY, targetY));

    this.camera.x += (clampedX - this.camera.x) * Math.min(1, dt * 8);
    this.camera.y += (clampedY - this.camera.y) * Math.min(1, dt * 8);

    if (this.camera.shake > 0) {
      this.camera.shake = Math.max(0, this.camera.shake - dt * 28);
    }

    this.hud.update(this);
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    skyGrad.addColorStop(0, this.map.skyTop);
    skyGrad.addColorStop(1, this.map.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    if (this.map.theme === 'base') {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 197 - this.camera.x * 0.08) % this.viewW + this.viewW) % this.viewW;
        const sy = ((i * 89) % (this.viewH * 0.55));
        ctx.fillRect(sx, sy, 2, 2);
      }
    } else {
      ctx.save();
      ctx.fillStyle = this.map.theme === 'jungle' ? 'rgba(254, 240, 138, 0.85)' : 'rgba(255, 251, 235, 0.85)';
      ctx.beginPath();
      ctx.arc(this.viewW * 0.78 - this.camera.x * 0.05, 120, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = this.map.hillColor1;
    ctx.beginPath();
    ctx.moveTo(0, this.viewH);
    for (let x = 0; x <= this.viewW + 80; x += 80) {
      const wx = x + this.camera.x * 0.25;
      const hy = this.viewH - 190 - Math.sin(wx * 0.004) * 65 - Math.cos(wx * 0.009) * 30;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(this.viewW, this.viewH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = this.map.hillColor2;
    ctx.beginPath();
    ctx.moveTo(0, this.viewH);
    for (let x = 0; x <= this.viewW + 60; x += 60) {
      const wx = x + this.camera.x * 0.45;
      const hy = this.viewH - 120 - Math.sin(wx * 0.007 + 1.4) * 42;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(this.viewW, this.viewH);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    const shakeX = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;
    const shakeY = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;
    ctx.translate(-Math.round(this.camera.x + shakeX), -Math.round(this.camera.y + shakeY));

    const ground = this.map.platforms[0];
    ctx.fillStyle = this.map.platformBody;
    ctx.fillRect(ground.x, ground.y, ground.w, ground.h);
    ctx.fillStyle = this.map.platformTop;
    ctx.fillRect(ground.x, ground.y, ground.w, 16);
    ctx.strokeStyle = this.map.border;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ground.x, ground.y);
    ctx.lineTo(ground.x + ground.w, ground.y);
    ctx.stroke();

    Platform.drawAll(ctx, this.map);

    for (const f of this.fighters) f.draw(ctx);
    for (const b of this.projectiles) b.draw(ctx);
    for (const pt of this.particles) pt.draw(ctx);

    if (this.state === 'playing' && !this.usingTouch && this.player && this.player.alive) {
      const rx = this.input.mouse.x + this.camera.x;
      const ry = this.input.mouse.y + this.camera.y;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.moveTo(rx - 15, ry); ctx.lineTo(rx - 6, ry);
      ctx.moveTo(rx + 6, ry);  ctx.lineTo(rx + 15, ry);
      ctx.moveTo(rx, ry - 15); ctx.lineTo(rx, ry - 6);
      ctx.moveTo(rx, ry + 6);  ctx.lineTo(rx, ry + 15);
      ctx.stroke();
    }

    ctx.restore();
  }

  tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.tick(t));
  }
}
