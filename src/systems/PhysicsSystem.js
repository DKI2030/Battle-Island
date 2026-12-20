class PhysicsSystem {
  static applyBodyPhysics(body, dt, map, constants) {
    body.vy += constants.GRAVITY * dt;
    body.x += body.vx * dt;
    body.y += body.vy * dt;

    if (body.x < 12) { body.x = 12; body.vx = 0; }
    if (body.x + body.w > map.worldW - 12) { body.x = map.worldW - 12 - body.w; body.vx = 0; }
    if (body.y < 12) { body.y = 12; if (body.vy < 0) body.vy = 0; }

    const prevBottom = (body.y - body.vy * dt) + body.h;
    const currBottom = body.y + body.h;
    body.grounded = false;

    if (body.vy >= 0) {
      for (const p of map.platforms) {
        const withinX = body.x + body.w * 0.78 > p.x && body.x + body.w * 0.22 < p.x + p.w;
        if (withinX && prevBottom <= p.y + 10 && currBottom >= p.y) {
          body.y = p.y - body.h;
          body.vy = 0;
          body.grounded = true;
          break;
        }
      }
    }

    if (body.y > map.worldH + 80) {
      return { fellOut: true };
    }
    return { fellOut: false };
  }
}
