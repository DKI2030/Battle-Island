class Platform {
  static drawAll(ctx, map) {
    for (const p of map.platforms) {
      if (p.solid) continue;
      ctx.save();
      ctx.fillStyle = map.platformBody;
      ctx.strokeStyle = map.border;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = map.platformTop;
      ctx.beginPath();
      ctx.roundRect(p.x - 2, p.y - 2, p.w + 4, 9, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
