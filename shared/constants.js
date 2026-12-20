const GAME_CONSTANTS = {
  WORLD_W: 2000,
  WORLD_H: 980,
  GRAVITY: 1450,
  MOVE_SPEED: 340,
  JUMP_VELOCITY: -620,
  JETPACK_ACCEL: -1950,
  JETPACK_MAX_UP_SPEED: -360,
  JETPACK_MAX_FUEL: 100,
  JETPACK_DRAIN_PER_SEC: 42,
  JETPACK_REGEN_PER_SEC: 26,
  MAX_HP: 100,
  MAX_AMMO: 12,
  RELOAD_DURATION_SEC: 1.15,
  FIRE_COOLDOWN_SEC: 0.16,
  PROJECTILE_SPEED: 980,
  PROJECTILE_DAMAGE: 20,
  MATCH_DURATION_SEC: 120,
  RESPAWN_DELAY_SEC: 2.0
};

const CHARACTERS = [
  { id: 'kai',  name: 'KAI',  helmet: 'visor',   desc: 'Tactical Visor' },
  { id: 'nova', name: 'NOVA', helmet: 'crest',   desc: 'Aero Crest' },
  { id: 'bolt', name: 'BOLT', helmet: 'goggles', desc: 'Twin Goggles' }
];

const OUTFIT_COLORS = [
  { id: 'sky',     name: 'Sky',     primary: '#0ea5e9', accent: '#bae6fd' },
  { id: 'amber',   name: 'Solar',   primary: '#f59e0b', accent: '#fef08a' },
  { id: 'rose',    name: 'Crimson', primary: '#f43f5e', accent: '#fecdd3' },
  { id: 'emerald', name: 'Viper',   primary: '#10b981', accent: '#a7f3d0' }
];

const DIFFICULTIES = {
  easy:   { label: 'Easy',   aimSpread: 0.32, fireDelay: 0.78, reaction: 0.45, speedMult: 0.85 },
  normal: { label: 'Normal', aimSpread: 0.16, fireDelay: 0.48, reaction: 0.25, speedMult: 0.96 },
  hard:   { label: 'Hard',   aimSpread: 0.06, fireDelay: 0.30, reaction: 0.12, speedMult: 1.05 }
};

if (typeof module !== 'undefined') {
  module.exports = { GAME_CONSTANTS, CHARACTERS, OUTFIT_COLORS, DIFFICULTIES };
}
