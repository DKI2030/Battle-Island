class Fighter {
  constructor({ name, helmet, primary, accent, isPlayer, spawn }) {
    this.name = name;
    this.helmet = helmet;
    this.primary = primary;
    this.accent = accent;
    this.isPlayer = isPlayer;

    this.w = 34;
    this.h = 54;
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.facing = 1;
    this.aimAngle = 0;

    this.hp = GAME_CONSTANTS.MAX_HP;
    this.maxHp = GAME_CONSTANTS.MAX_HP;
    this.fuel = GAME_CONSTANTS.JETPACK_MAX_FUEL;
    this.maxFuel = GAME_CONSTANTS.JETPACK_MAX_FUEL;
    this.jetting = false;

    this.ammo = GAME_CONSTANTS.MAX_AMMO;
    this.maxAmmo = GAME_CONSTANTS.MAX_AMMO;
    this.reloading = false;
    this.reloadTimer = 0;
    this.reloadDuration = GAME_CONSTANTS.RELOAD_DURATION_SEC;
    this.fireCooldown = 0;

    this.alive = true;
    this.respawnTimer = 0;
    this.hitFlash = 0;
    this.walkPhase = 0;

    this.kills = 0;
    this.deaths = 0;
    this.score = 0;

    this.aiDir = Math.random() < 0.5 ? -1 : 1;
    this.aiDecisionTimer = 0;
    this.aiJumpTimer = 0;
  }

  respawn(spawn) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.hp = this.maxHp;
    this.fuel = this.maxFuel;
    this.ammo = this.maxAmmo;
    this.reloading = false;
    this.reloadTimer = 0;
    this.alive = true;
    this.hitFlash = 0.25;
  }

  startReload(audio) {
    if (this.reloading || this.ammo >= this.maxAmmo || !this.alive) return;
    this.reloading = true;
    this.reloadTimer = this.reloadDuration;
    if (this.isPlayer) audio.reload();
  }

  update(dt, engine) {
    if (!this.alive) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.respawn(engine.getBestSpawn(this));
      }
      return;
    }

    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;

    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.ammo = this.maxAmmo;
        this.reloading = false;
      }
    }

    let moveDir = 0;
    let wantJump = false;
    let wantJet = false;
    let wantFire = false;

    if (this.isPlayer) {
      if (engine.input.isLeft()) moveDir -= 1;
      if (engine.input.isRight()) moveDir += 1;
      wantJump = engine.input.consumeJump();
      wantJet = engine.input.isJetpack();
      wantFire = engine.input.isFire();
      if (engine.input.consumeReload()) this.startReload(engine.audio);

      if (!engine.usingTouch || engine.input.mouse.down) {
        const worldMouseX = engine.input.mouse.x + engine.camera.x;
        const worldMouseY = engine.input.mouse.y + engine.camera.y;
        this.aimAngle = Math.atan2(worldMouseY - (this.y + this.h * 0.42), worldMouseX - (this.x + this.w * 0.5));
      } else {
        this.aimAngle = this.facing === 1 ? 0 : Math.PI;
      }
      this.facing = Math.cos(this.aimAngle) >= 0 ? 1 : -1;
    } else {
      const aiOut = this.runAI(dt, engine);
      moveDir = aiOut.moveDir;
      wantJump = aiOut.wantJump;
      wantJet = aiOut.wantJet;
      wantFire = aiOut.wantFire;
    }

    const maxSpeed = GAME_CONSTANTS.MOVE_SPEED * (this.isPlayer ? 1 : DIFFICULTIES[engine.difficulty].speedMult);
    const accel = this.grounded ? 2600 : 1500;
    if (moveDir !== 0) {
      this.vx += moveDir * accel * dt;
      if (Math.abs(this.vx) > maxSpeed) this.vx = moveDir * maxSpeed;
    } else {
      const friction = this.grounded ? 2400 : 450;
      if (Math.abs(this.vx) <= friction * dt) this.vx = 0;
      else this.vx -= Math.sign(this.vx) * friction * dt;
    }

    if (wantJump && this.grounded) {
      this.vy = GAME_CONSTANTS.JUMP_VELOCITY;
      this.grounded = false;
      if (this.isPlayer) engine.audio.jump();
      engine.spawnDust(this.x + this.w * 0.5, this.y + this.h, 6);
    }

    this.jetting = false;
    if (wantJet && this.fuel > 0) {
      this.jetting = true;
      this.vy += GAME_CONSTANTS.JETPACK_ACCEL * dt;
      if (this.vy < GAME_CONSTANTS.JETPACK_MAX_UP_SPEED) this.vy = GAME_CONSTANTS.JETPACK_MAX_UP_SPEED;
      this.fuel = Math.max(0, this.fuel - GAME_CONSTANTS.JETPACK_DRAIN_PER_SEC * dt);
      if (Math.random() < 0.75) {
        engine.particles.push(new Particle(
          this.x + this.w * 0.5 - this.facing * 12,
          this.y + this.h * 0.65,
          -this.facing * 50 + (Math.random() - 0.5) * 70,
          140 + Math.random() * 90,
          Math.random() < 0.5 ? '#fb923c' : '#fde047',
          4 + Math.random() * 3,
          0.22
        ));
      }
    } else if (this.grounded) {
      this.fuel = Math.min(this.maxFuel, this.fuel + GAME_CONSTANTS.JETPACK_REGEN_PER_SEC * dt);
    }

    if (this.isPlayer) {
      engine.audio.setJetpack(this.jetting);
    }

    if (wantFire && !this.reloading && this.fireCooldown <= 0) {
      if (this.ammo > 0) {
        this.fireWeapon(engine);
      } else {
        this.startReload(engine.audio);
      }
    }

    const res = PhysicsSystem.applyBodyPhysics(this, dt, engine.map, GAME_CONSTANTS);
    if (res.fellOut) {
      engine.handleElimination(this, null);
      return;
    }

    if (this.grounded && Math.abs(this.vx) > 25) {
      this.walkPhase += Math.abs(this.vx) * dt * 0.045;
    } else {
      this.walkPhase = 0;
    }
  }

  runAI(dt, engine) {
    const diff = DIFFICULTIES[engine.difficulty];
    this.aiDecisionTimer -= dt;
    this.aiJumpTimer -= dt;

    let nearest = null;
    let bestDist = Infinity;
    for (const other of engine.fighters) {
      if (other === this || !other.alive) continue;
      const d = Math.hypot(other.x - this.x, other.y - this.y);
      if (d < bestDist) { bestDist = d; nearest = other; }
    }

    if (this.aiDecisionTimer <= 0) {
      this.aiDecisionTimer = diff.reaction + Math.random() * 0.25;
      if (nearest) {
        const dx = nearest.x - this.x;
        if (Math.abs(dx) > 360) this.aiDir = Math.sign(dx);
        else if (Math.abs(dx) < 130) this.aiDir = -Math.sign(dx);
        else if (Math.random() < 0.45) this.aiDir = Math.random() < 0.5 ? -1 : 1;
      } else {
        this.aiDir = Math.random() < 0.5 ? -1 : 1;
      }
    }

    let wantJump = false;
    let wantJet = false;
    let wantFire = false;

    if (this.grounded && this.aiJumpTimer <= 0 && Math.random() < 0.35) {
      wantJump = true;
      this.aiJumpTimer = 0.7 + Math.random() * 0.8;
    }

    if (nearest) {
      const dy = nearest.y - this.y;
      const dx = nearest.x - this.x;
      if (dy < -85 && this.fuel > 35) wantJet = true;
      if (this.y > 760 && this.fuel > 40) wantJet = true;

      const baseAngle = Math.atan2((nearest.y + nearest.h * 0.42) - (this.y + this.h * 0.42), dx);
      this.aimAngle = baseAngle + (Math.random() - 0.5) * diff.aimSpread;
      this.facing = Math.cos(this.aimAngle) >= 0 ? 1 : -1;

      if (bestDist < 780 && !this.reloading && this.ammo > 0 && this.fireCooldown <= 0 && Math.random() < dt / diff.fireDelay) {
        wantFire = true;
      }
    } else {
      this.aimAngle = this.aiDir >= 0 ? 0 : Math.PI;
      this.facing = this.aiDir >= 0 ? 1 : -1;
    }

    return { moveDir: this.aiDir, wantJump, wantJet, wantFire };
  }

  fireWeapon(engine) {
    this.ammo--;
    this.fireCooldown = GAME_CONSTANTS.FIRE_COOLDOWN_SEC;
    const cx = this.x + this.w * 0.5;
    const cy = this.y + this.h * 0.44;
    const muzzleX = cx + Math.cos(this.aimAngle) * 26;
    const muzzleY = cy + Math.sin(this.aimAngle) * 26;

    engine.projectiles.push(new Projectile(muzzleX, muzzleY, this.aimAngle, this));
    if (this.isPlayer) engine.audio.shoot();

    for (let i = 0; i < 4; i++) {
      engine.particles.push(new Particle(
        muzzleX, muzzleY,
        Math.cos(this.aimAngle) * (120 + Math.random() * 140) + (Math.random() - 0.5) * 90,
        Math.sin(this.aimAngle) * (120 + Math.random() * 140) + (Math.random() - 0.5) * 90,
        this.accent, 3.5, 0.14
      ));
    }

    if (this.ammo <= 0) {
      this.startReload(engine.audio);
    }
  }

  draw(ctx) {
    if (!this.alive) return;
    ctx.save();
    if (this.hitFlash > 0 && Math.floor(this.hitFlash * 30) % 2 === 0) {
      ctx.filter = 'brightness(1.8)';
    }

    const cx = this.x + this.w * 0.5;
    const legSwing = this.grounded ? Math.sin(this.walkPhase) * 8 : 5;

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 5, this.y + 34);
    ctx.lineTo(cx - 5 + legSwing, this.y + this.h - 2);
    ctx.moveTo(cx + 5, this.y + 34);
    ctx.lineTo(cx + 5 - legSwing, this.y + this.h - 2);
    ctx.stroke();

    ctx.strokeStyle = this.primary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 5, this.y + 34);
    ctx.lineTo(cx - 5 + legSwing, this.y + this.h - 2);
    ctx.moveTo(cx + 5, this.y + 34);
    ctx.lineTo(cx + 5 - legSwing, this.y + this.h - 2);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    const packX = this.facing === 1 ? this.x - 4 : this.x + this.w - 6;
    ctx.beginPath();
    ctx.roundRect(packX, this.y + 18, 10, 18, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.primary;
    ctx.beginPath();
    ctx.roundRect(this.x + 4, this.y + 16, this.w - 8, 20, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.accent;
    ctx.beginPath();
    ctx.arc(cx, this.y + 11, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    const eyeOffsetX = this.facing * 4;
    if (this.helmet === 'visor') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx + eyeOffsetX - 5, this.y + 7, 13, 6);
    } else if (this.helmet === 'crest') {
      ctx.fillStyle = this.primary;
      ctx.beginPath();
      ctx.moveTo(cx - 4, this.y);
      ctx.lineTo(cx - this.facing * 12, this.y - 7);
      ctx.lineTo(cx + 4, this.y + 2);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(cx + eyeOffsetX - 4, this.y + 8, 11, 5);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx + eyeOffsetX + 1, this.y + 10, 4.5, 0, Math.PI * 2);
      ctx.arc(cx + eyeOffsetX + 7, this.y + 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(cx, this.y + 24);
    ctx.rotate(this.aimAngle);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(2, -4, 22, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = this.accent;
    ctx.fillRect(16, -2, 6, 4);
    ctx.restore();

    ctx.font = 'bold 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = this.isPlayer ? '#fef08a' : '#f8fafc';
    ctx.strokeStyle = 'rgba(15,23,42,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeText(this.name, cx, this.y - 20);
    ctx.fillText(this.name, cx, this.y - 20);

    const barW = 38;
    const barH = 5;
    const bx = cx - barW * 0.5;
    const by = this.y - 14;
    ctx.fillStyle = 'rgba(15,23,42,0.8)';
    ctx.fillRect(bx, by, barW, barH);
    const hpRatio = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = hpRatio > 0.5 ? '#22c55e' : hpRatio > 0.25 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(bx, by, barW * hpRatio, barH);

    ctx.restore();
  }
}
