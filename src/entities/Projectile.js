class Projectile {
  constructor(x, y, angle, owner, speed = 980, damage = 20) {
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.owner = owner;
    this.color = owner.accent;
    this.radius = 5.5;
    this.life = 1.4;
    this.trail = [];
    this.damage = damage;
  }
  update(dt, map) {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 7) this.trail.shift();

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;

    if (this.x < 0 || this.x > map.worldW || this.y < 0 || this.y > map.worldH) {
      this.life = 0;
      return true;
    }
    for (const p of map.platforms) {
      if (p.solid && this.x > p.x && this.x < p.x + p.w && this.y > p.y && this.y < p.y + p.h) {
        this.life = 0;
        return true;
      }
    }
    return false;
  }
  draw(ctx) {
    if (this.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = this.owner.primary;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      for (let i = 1; i < this.trail.length; i++) ctx.lineTo(this.trail[i].x, this.trail[i].y);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.owner.primary;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
