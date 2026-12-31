export interface WarmPalette {
  id: 'sunset' | 'amber' | 'terracotta';
  name: string;
  sky: string;
  glow: string;
  horizon: string;
  colors: Record<string, string>;
}

export const WARM_PALETTES: WarmPalette[] = [
  {
    id: 'sunset',
    name: 'Sunset',
    sky: '#1B1114',
    glow: 'rgba(217, 78, 59, 0.16)',
    horizon: 'rgba(198, 139, 78, 0.45)',
    colors: {
      C: '#FBE8C8',
      G: '#F5B749',
      O: '#EE7A36',
      R: '#D94E3B',
      M: '#C84361',
      B: '#C68B4E',
      D: '#7F4F2B',
      E: '#241418',
    },
  },
  {
    id: 'amber',
    name: 'Amber CRT',
    sky: '#140E08',
    glow: 'rgba(255, 184, 51, 0.15)',
    horizon: 'rgba(196, 146, 56, 0.45)',
    colors: {
      C: '#FFECC2',
      G: '#FFB833',
      O: '#E68A00',
      R: '#B85C14',
      M: '#8F3D0E',
      B: '#C49238',
      D: '#6E4A16',
      E: '#1C1208',
    },
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    sky: '#1F1418',
    glow: 'rgba(216, 110, 66, 0.16)',
    horizon: 'rgba(201, 154, 107, 0.45)',
    colors: {
      C: '#F8E9D8',
      G: '#F2A65A',
      O: '#D86E42',
      R: '#B94A3E',
      M: '#9E3E56',
      B: '#C99A6B',
      D: '#7A5138',
      E: '#241519',
    },
  },
];

export const PALETTE: Record<string, string> = WARM_PALETTES[0].colors;

export const SPRITE_GRIDS = {
  player_ship: [
    '.......CC.......',
    '......CCCC......',
    '......CGOC......',
    '.....CCGGCC.....',
    '.....CGOOGC.....',
    '..CC.CROORC.CC..',
    '..COCCGGGGCCOC..',
    '.COOCOOOOOOCOOC.',
    '.CRRRRRRRRRRRRC.',
    'CCRRGGRRRRGGRRCC',
    'C.O.GG....GG.O.C',
    '....O......O....',
  ],
  invader_crab_a: [
    '..O......O..',
    '...O....O...',
    '..GGGGGGGG..',
    '.GGEGGGGEGG.',
    'GOOOOOOOOOOO',
    'O.OOOOOOOO.O',
    'O.O......O.O',
    '...GG..GG...',
  ],
  invader_crab_b: [
    '..O......O..',
    'O..O....O..O',
    'O.GGGGGGGG.O',
    'OGGEGGGGEGGO',
    'GOOOOOOOOOOO',
    '.OOOOOOOOOO.',
    '..O......O..',
    '.G........G.',
  ],
  invader_squid_a: [
    '....RRRR....',
    '...RRRRRR...',
    '..CCCCCCCC..',
    '.CCECCECCEC.',
    '.RRRRRRRRRR.',
    '...O.OO.O...',
    '..O.O..O.O..',
    '.G..G..G..G.',
  ],
  invader_squid_b: [
    '....RRRR....',
    '...RRRRRR...',
    '..CCCCCCCC..',
    '.CCECCECCEC.',
    '.RRRRRRRRRR.',
    '..O..OO..O..',
    '.O..O..O..O.',
    '..G......G..',
  ],
  invader_beetle_a: [
    '....GGGG....',
    '.GGGGGGGGGG.',
    'GGOOOOOOOOGG',
    'GGCECCCCECGG',
    'GOOOOOOOOOOG',
    '..RR.RR.RR..',
    '.R..R..R..R.',
    'R..........R',
  ],
  invader_beetle_b: [
    '....GGGG....',
    '.GGGGGGGGGG.',
    'GGOOOOOOOOGG',
    'GGCECCCCECGG',
    'GOOOOOOOOOOG',
    '..RR.RR.RR..',
    '..R..RR..R..',
    '...R....R...',
  ],
  invader_ufo: [
    '.....CCCCCC.....',
    '...MMMMMMMMMM...',
    '..MGGMMGGMMGGM..',
    '.MMMMMMMMMMMMMM.',
    'RRRRRRRRRRRRRRRR',
    '..O..O.OO.O..O..',
    '...G........G...',
    '................',
  ],
  bullet_player: [
    '.CC.',
    '.CG.',
    '.GC.',
    '.GO.',
    '.OR.',
    '.OR.',
    '.R..',
    '....',
  ],
  bullet_enemy: [
    '.CC.',
    'G..G',
    '.OO.',
    'R..R',
    '.OO.',
    'G..G',
    '.CC.',
    '....',
  ],
  bunker_block: [
    'BBBBBBBB',
    'BCCBBBDB',
    'BBBBBBDB',
    'BBBBDBDB',
    'BBBBBDDD',
    'DBBBDBDD',
    'DBDDDDBD',
    'DDDDDDDD',
  ],
  explosion: [
    'G...C..C...G',
    '.O..O..O..O.',
    '..G..CC..G..',
    'C..OCCCCO..C',
    '..G..CC..G..',
    '.O..O..O..O.',
    'G...C..C...G',
    '............',
  ],
  powerup_rapid: [
    '.GGGGGG.',
    'GEECCEEG',
    'GECCCEEG',
    'GEECCEEG',
    'GEECCCEG',
    'GECCCEEG',
    'GEEEEEEG',
    '.GGGGGG.',
  ],
  powerup_shield: [
    '.BBBBBB.',
    'BECCCCEB',
    'BECBBCEB',
    'BECBBCEB',
    'B.CCCC.B',
    'B..CC..B',
    '.B.CC.B.',
    '..BBBB..',
  ],
  powerup_life: [
    '.RRRRRR.',
    'R.CC.CCR',
    'RCCCCCCR',
    'RCCCCCCR',
    '.CCCCCC.',
    '..CCCC..',
    '...CC...',
    '.RRRRRR.',
  ],
} as const;

export type SpriteName = keyof typeof SPRITE_GRIDS;

export const SPRITE_META: { name: SpriteName; label: string; size: string; role: string }[] = [
  { name: 'player_ship', label: 'Player Ship', size: '16x12', role: 'Defender craft' },
  { name: 'invader_squid_a', label: 'Squid (A)', size: '12x8', role: 'Top row · 30 pts' },
  { name: 'invader_squid_b', label: 'Squid (B)', size: '12x8', role: 'Walk frame' },
  { name: 'invader_crab_a', label: 'Crab (A)', size: '12x8', role: 'Mid rows · 20 pts' },
  { name: 'invader_crab_b', label: 'Crab (B)', size: '12x8', role: 'Walk frame' },
  { name: 'invader_beetle_a', label: 'Beetle (A)', size: '12x8', role: 'Front rows · 10 pts' },
  { name: 'invader_beetle_b', label: 'Beetle (B)', size: '12x8', role: 'Walk frame' },
  { name: 'invader_ufo', label: 'Solar UFO', size: '16x8', role: 'Bonus · 100-300 pts' },
  { name: 'bullet_player', label: 'Solar Bolt', size: '4x8', role: 'Player shot' },
  { name: 'bullet_enemy', label: 'Ember Shot', size: '4x8', role: 'Enemy shot' },
  { name: 'bunker_block', label: 'Shield Brick', size: '8x8', role: '3-hit bunker tile' },
  { name: 'explosion', label: 'Pixel Burst', size: '12x8', role: 'Impact frame' },
  { name: 'powerup_rapid', label: 'Rapid Fire', size: '8x8', role: '7s fast shot' },
  { name: 'powerup_shield', label: 'Shield Repair', size: '8x8', role: 'Restores bunkers' },
  { name: 'powerup_life', label: 'Extra Life', size: '8x8', role: '+1 life (max 5)' },
];

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  name: SpriteName,
  x: number,
  y: number,
  pixelScale: number,
  tintAlpha = 1,
  colorMap: Record<string, string> = PALETTE
) {
  const rows = SPRITE_GRIDS[name];
  if (!rows) return;
  const prevAlpha = ctx.globalAlpha;
  ctx.globalAlpha = prevAlpha * tintAlpha;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const color = colorMap[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x + c * pixelScale),
        Math.round(y + r * pixelScale),
        Math.ceil(pixelScale),
        Math.ceil(pixelScale)
      );
    }
  }
  ctx.globalAlpha = prevAlpha;
}
