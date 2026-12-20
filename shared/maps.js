const MAPS = [
  {
    id: 'jungle',
    name: 'Jungle Island',
    subtitle: 'Sunny Canopy & Ruins',
    worldW: 2000,
    worldH: 980,
    skyTop: '#38bdf8',
    skyBot: '#fef08a',
    hillColor1: '#15803d',
    hillColor2: '#166534',
    platformTop: '#84cc16',
    platformBody: '#78350f',
    border: '#451a03',
    theme: 'jungle',
    platforms: [
      { x: 0,    y: 890, w: 2000, h: 120, solid: true },
      { x: 140,  y: 710, w: 280, h: 28 },
      { x: 560,  y: 620, w: 260, h: 28 },
      { x: 900,  y: 490, w: 220, h: 28 },
      { x: 1210, y: 620, w: 260, h: 28 },
      { x: 1580, y: 710, w: 280, h: 28 },
      { x: 320,  y: 460, w: 200, h: 26 },
      { x: 1480, y: 460, w: 200, h: 26 },
      { x: 860,  y: 310, w: 290, h: 26 }
    ],
    spawns: [
      { x: 240, y: 620 }, { x: 1700, y: 620 },
      { x: 980, y: 410 }, { x: 640,  y: 530 },
      { x: 1320, y: 530 }, { x: 980, y: 230 }
    ]
  },
  {
    id: 'desert',
    name: 'Desert Arena',
    subtitle: 'Sandstone Mesas',
    worldW: 2000,
    worldH: 980,
    skyTop: '#f97316',
    skyBot: '#fde68a',
    hillColor1: '#c2410c',
    hillColor2: '#9a3412',
    platformTop: '#fbbf24',
    platformBody: '#b45309',
    border: '#78350f',
    theme: 'desert',
    platforms: [
      { x: 0,    y: 890, w: 2000, h: 120, solid: true },
      { x: 180,  y: 720, w: 240, h: 30 },
      { x: 520,  y: 560, w: 300, h: 30 },
      { x: 910,  y: 700, w: 190, h: 30 },
      { x: 1180, y: 560, w: 300, h: 30 },
      { x: 1580, y: 720, w: 240, h: 30 },
      { x: 250,  y: 390, w: 220, h: 26 },
      { x: 830,  y: 380, w: 340, h: 28 },
      { x: 1530, y: 390, w: 220, h: 26 }
    ],
    spawns: [
      { x: 280, y: 630 }, { x: 1680, y: 630 },
      { x: 660, y: 470 }, { x: 1320, y: 470 },
      { x: 990, y: 290 }, { x: 990,  y: 610 }
    ]
  },
  {
    id: 'base',
    name: 'Abandoned Base',
    subtitle: 'Twilight Steel Decks',
    worldW: 2000,
    worldH: 980,
    skyTop: '#0f172a',
    skyBot: '#334155',
    hillColor1: '#1e293b',
    hillColor2: '#0f172a',
    platformTop: '#94a3b8',
    platformBody: '#334155',
    border: '#020617',
    theme: 'base',
    platforms: [
      { x: 0,    y: 890, w: 2000, h: 120, solid: true },
      { x: 120,  y: 680, w: 320, h: 24 },
      { x: 560,  y: 680, w: 200, h: 24 },
      { x: 880,  y: 550, w: 240, h: 24 },
      { x: 1240, y: 680, w: 200, h: 24 },
      { x: 1560, y: 680, w: 320, h: 24 },
      { x: 350,  y: 440, w: 270, h: 24 },
      { x: 1380, y: 440, w: 270, h: 24 },
      { x: 820,  y: 300, w: 360, h: 24 }
    ],
    spawns: [
      { x: 250, y: 590 }, { x: 1700, y: 590 },
      { x: 470, y: 350 }, { x: 1500, y: 350 },
      { x: 990, y: 460 }, { x: 990,  y: 210 }
    ]
  }
];

if (typeof module !== 'undefined') {
  module.exports = { MAPS };
}
