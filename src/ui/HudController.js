class HudController {
  constructor(dom) {
    this.dom = dom;
  }
  update(engine) {
    const p = engine.player;
    if (!p) return;

    const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
    this.dom.hudHpText.textContent = `${Math.max(0, Math.ceil(p.hp))} HP`;
    this.dom.hudHpBar.style.width = `${hpPct}%`;
    this.dom.hudHpBar.className = `h-full transition-all duration-100 ${
      hpPct > 50 ? 'bg-gradient-to-r from-emerald-500 to-lime-400'
      : hpPct > 25 ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
      : 'bg-gradient-to-r from-rose-600 to-red-400'
    }`;

    const fuelPct = Math.max(0, (p.fuel / p.maxFuel) * 100);
    this.dom.hudFuelText.textContent = `${Math.round(fuelPct)}%`;
    this.dom.hudFuelBar.style.width = `${fuelPct}%`;

    this.dom.hudAmmoText.textContent = `AMMO ${p.ammo}/${p.maxAmmo}`;
    this.dom.hudReloadLabel.classList.toggle('hidden', !p.reloading);

    const secs = Math.max(0, Math.ceil(engine.matchTimer));
    const mins = String(Math.floor(secs / 60)).padStart(2, '0');
    const rem = String(secs % 60).padStart(2, '0');
    this.dom.hudTimer.textContent = `${mins}:${rem}`;
    this.dom.hudMapLabel.textContent = engine.map.name.toUpperCase();

    if (!p.alive) {
      this.dom.respawnBanner.classList.remove('hidden');
      this.dom.respawnTimerText.textContent = Math.max(0.1, p.respawnTimer).toFixed(1);
    } else {
      this.dom.respawnBanner.classList.add('hidden');
    }

    const sorted = [...engine.fighters].sort((a, b) => b.score - a.score || b.kills - a.kills);
    this.dom.hudScoreboard.innerHTML = sorted.map((f) => `
      <div class="flex items-center justify-between ${f.isPlayer ? 'text-amber-300 font-bold' : 'text-slate-200'}">
        <span class="truncate max-w-[95px]">${f.name}</span>
        <span>${f.kills}/${f.deaths}</span>
      </div>
    `).join('');
  }
}
