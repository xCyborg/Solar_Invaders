(() => {
  'use strict';

  const WARM_PALETTES = [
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

  const SPRITE_GRIDS = {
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
    bullet_player: ['.CC.', '.CG.', '.GC.', '.GO.', '.OR.', '.OR.', '.R..', '....'],
    bullet_enemy: ['.CC.', 'G..G', '.OO.', 'R..R', '.OO.', 'G..G', '.CC.', '....'],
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
  };

  const SPRITE_META = [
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

  const UNITY_GITIGNORE = `# This .gitignore file should be placed at the root of your Unity project directory

/[Ll]ibrary/
/[Tt]emp/
/[Oo]bj/
/[Bb]uild/
/[Bb]uilds/
/[Ll]ogs/
/[Uu]ser[Ss]ettings/

/[Mm]emoryCaptures/
/[Rr]ecordings/

!/[Aa]ssets/**/*.meta
/[Aa]ssets/Plugins/Editor/JetBrains*

.vs/
.gradle/
ExportedObj/
.consulo/
*.csproj
*.unityproj
*.sln
*.suo
*.tmp
*.user
*.userprefs
*.pidb
*.booproj
*.svd
*.pdb
*.mdb
*.opendb
*.VC.db
*.pidb.meta
*.pdb.meta
*.mdb.meta
sysinfo.crashreport.txt
*.apk
*.aab
*.unitypackage
*.app
.DS_Store
Thumbs.db
`;

  const UNITY_FILE_LIST = [
    '.gitignore',
    'README.md',
    'Packages/manifest.json',
    'ProjectSettings/ProjectVersion.txt',
    'Assets/Editor/AutoSetupScene.cs',
    'Assets/Editor/PixelSpriteImporter.cs',
    'Assets/Scripts/Bullet.cs',
    'Assets/Scripts/BunkerBlock.cs',
    'Assets/Scripts/GameManager.cs',
    'Assets/Scripts/Invader.cs',
    'Assets/Scripts/InvaderManager.cs',
    'Assets/Scripts/JuiceFX.cs',
    'Assets/Scripts/PaletteConfig.cs',
    'Assets/Scripts/PlayerController.cs',
    'Assets/Scripts/PowerUp.cs',
    'Assets/Scripts/RetroAudio.cs',
    'Assets/Scripts/UfoSaucer.cs',
    'Assets/Scripts/WaveConfig.cs',
    'Assets/Sprites/bullet_enemy.png',
    'Assets/Sprites/bullet_player.png',
    'Assets/Sprites/bunker_block.png',
    'Assets/Sprites/explosion.png',
    'Assets/Sprites/invader_beetle_a.png',
    'Assets/Sprites/invader_beetle_b.png',
    'Assets/Sprites/invader_crab_a.png',
    'Assets/Sprites/invader_crab_b.png',
    'Assets/Sprites/invader_squid_a.png',
    'Assets/Sprites/invader_squid_b.png',
    'Assets/Sprites/invader_ufo.png',
    'Assets/Sprites/player_ship.png',
    'Assets/Sprites/powerup_life.png',
    'Assets/Sprites/powerup_rapid.png',
    'Assets/Sprites/powerup_shield.png',
  ];

  const DIFFICULTY_SCALE = {
    easy: { speed: 0.8, fire: 0.72, label: 'Easy' },
    normal: { speed: 1, fire: 1, label: 'Normal' },
    hard: { speed: 1.25, fire: 1.32, label: 'Hard' },
  };

  const HIGH_SCORE_KEY = 'solar_invaders_web_highscore';
  const SETTINGS_KEY = 'solar_invaders_web_settings';

  // --- Safe storage ---
  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeStorage(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {
      // ignore
    }
  }

  const saved = readJson(SETTINGS_KEY) || {};
  let paletteIndex =
    typeof saved.paletteIndex === 'number' && Number.isFinite(saved.paletteIndex)
      ? Math.abs(Math.floor(saved.paletteIndex)) % WARM_PALETTES.length
      : 0;
  let scanlines = typeof saved.scanlines === 'boolean' ? saved.scanlines : true;
  let difficulty = saved.difficulty && saved.difficulty in DIFFICULTY_SCALE ? saved.difficulty : 'normal';
  let volume =
    typeof saved.volume === 'number' && Number.isFinite(saved.volume)
      ? Math.max(0, Math.min(1, saved.volume))
      : 0.8;
  let muted = typeof saved.muted === 'boolean' ? saved.muted : false;
  let highScore = Number(readJson(HIGH_SCORE_KEY) || 0) || 0;

  function saveSettings() {
    writeStorage(SETTINGS_KEY, JSON.stringify({ paletteIndex, scanlines, difficulty, volume, muted }));
  }

  // --- Procedural Web Audio ---
  let audioCtx = null;
  function getAudioCtx() {
    if (muted || volume <= 0) return null;
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(startF, endF, duration, baseVol) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(startF, now);
    if (endF !== startF) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endF), now + duration);
    gain.gain.setValueAtTime(Math.max(0.002, baseVol * volume), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNoise(duration, baseVol) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let held = 0;
    for (let i = 0; i < len; i++) {
      if (i % 4 === 0) held = Math.random() * 2 - 1;
      data[i] = held * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(baseVol * volume, ctx.currentTime);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  const sfx = {
    shoot: () => playTone(880, 220, 0.09, 0.07),
    invaderHit: () => playNoise(0.08, 0.11),
    playerHit: () => playNoise(0.32, 0.16),
    ufoHit: () => playTone(520, 1180, 0.22, 0.09),
    step: (i) => {
      const f = [140, 125, 110, 98][Math.abs(i) % 4];
      playTone(f, f, 0.045, 0.04);
    },
    powerUp: () => [523.25, 659.25, 1046.5].forEach((f, i) => setTimeout(() => playTone(f, f, 0.06, 0.08), i * 55)),
    waveClear: () => [440, 554.37, 659.25, 880].forEach((f, i) => setTimeout(() => playTone(f, f, 0.08, 0.07), i * 80)),
  };

  // --- Pixel sprite drawing ---
  function drawSprite(ctx, name, x, y, scale, alpha, colors) {
    const rows = SPRITE_GRIDS[name];
    if (!rows) return;
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * alpha;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const col = colors[row[c]];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }
    ctx.globalAlpha = prev;
  }

  // --- Pure-JS STORE ZIP builder (zero dependencies) ---
  const CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    CRC_TABLE[n] = c >>> 0;
  }
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function buildZip(entries) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = enc.encode(entry.name);
      const data = entry.data;
      const crc = crc32(data);

      const local = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(8, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      local.set(nameBytes, 30);
      parts.push(local, data);

      const cd = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      cd.set(nameBytes, 46);
      central.push(cd);

      offset += local.length + data.length;
    }

    const centralSize = central.reduce((s, b) => s + b.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...parts, ...central, eocd], { type: 'application/zip' });
  }

  // --- Tabs ---
  function switchTab(tabId) {
    document.querySelectorAll('.tab-panel').forEach((el) => el.classList.toggle('active', el.id === `tab-${tabId}`));
    document.querySelectorAll('[data-tab]').forEach((el) => {
      if (el.classList.contains('nav-link')) el.classList.toggle('active', el.dataset.tab === tabId);
    });
    if (tabId === 'files' && !filesInitialized) initFilesTab();
    if (tabId === 'sprites') renderSpritesTab();
  }

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // --- Palette & Settings UI ---
  const hudScore = document.getElementById('hud-score');
  const hudHigh = document.getElementById('hud-high');
  const hudWave = document.getElementById('hud-wave');
  const hudLives = document.getElementById('hud-lives');
  const hudRapid = document.getElementById('hud-rapid');
  const btnSettings = document.getElementById('btn-settings');
  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');
  const btnMute = document.getElementById('btn-mute');
  const iconSound = document.getElementById('icon-sound');
  const iconPause = document.getElementById('icon-pause');
  const labelPause = document.getElementById('label-pause');
  const labelCopy = document.getElementById('label-copy');
  const iconCopy = document.getElementById('icon-copy');
  const downloadLabel = document.getElementById('download-label');
  const settingsBar = document.getElementById('settings-bar');
  const btnScanlines = document.getElementById('btn-scanlines');
  const volumeSlider = document.getElementById('volume-slider');
  const titleMeta = document.getElementById('title-meta');
  const pausedMeta = document.getElementById('paused-meta');
  const gameoverMeta = document.getElementById('gameover-meta');
  const waveTitle = document.getElementById('wave-title');

  const SVG_SOUND_ON = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
  const SVG_SOUND_OFF = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>';
  const SVG_PAUSE = '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>';
  const SVG_PLAY = '<polygon points="6 3 20 12 6 21 6 3"/>';
  const SVG_COPY = '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
  const SVG_CHECK = '<path d="M20 6 9 17l-5-5"/>';
  const SVG_FILE_CS = '<svg class="icon tangerine" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/></svg>';
  const SVG_FILE_IMG = '<svg class="icon gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><circle cx="10" cy="13" r="2"/><path d="m20 17-1.1-1.1a2 2 0 0 0-2.81.01L10 22"/></svg>';
  const SVG_FILE_TXT = '<svg class="icon muted-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>';

  function syncSettingsUI() {
    const pal = WARM_PALETTES[paletteIndex];
    const diff = DIFFICULTY_SCALE[difficulty];
    btnScanlines.textContent = `CRT Scanlines: ${scanlines ? 'On' : 'Off'}`;
    btnScanlines.classList.toggle('active-outline', scanlines);
    btnMute.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
    iconSound.innerHTML = muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
    volumeSlider.value = muted ? '0' : String(volume);
    titleMeta.textContent = `${pal.name} palette · ${diff.label} mode · Screen shake, hit particles, and power-ups active.`;
    pausedMeta.textContent = `${pal.name} · ${diff.label} · Scanlines ${scanlines ? 'On' : 'Off'}`;

    document.querySelectorAll('#palette-buttons button, #sprite-palette-buttons button').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.idx) === paletteIndex);
    });
    document.querySelectorAll('#difficulty-buttons button').forEach((b) => {
      b.classList.toggle('active', b.dataset.diff === difficulty);
    });
    renderSpritesTab();
  }

  function buildPaletteButtons(containerId) {
    const el = document.getElementById(containerId);
    el.innerHTML = '';
    WARM_PALETTES.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = p.name;
      btn.dataset.idx = String(idx);
      btn.addEventListener('click', () => {
        paletteIndex = idx;
        saveSettings();
        syncSettingsUI();
      });
      el.appendChild(btn);
    });
  }
  buildPaletteButtons('palette-buttons');
  buildPaletteButtons('sprite-palette-buttons');

  document.querySelectorAll('#difficulty-buttons button').forEach((btn) => {
    btn.addEventListener('click', () => {
      difficulty = btn.dataset.diff;
      saveSettings();
      syncSettingsUI();
    });
  });

  btnSettings.addEventListener('click', () => {
    settingsBar.hidden = !settingsBar.hidden;
  });
  document.getElementById('btn-close-settings').addEventListener('click', () => {
    settingsBar.hidden = true;
  });
  btnScanlines.addEventListener('click', () => {
    scanlines = !scanlines;
    saveSettings();
    syncSettingsUI();
  });
  btnMute.addEventListener('click', () => {
    muted = !muted;
    saveSettings();
    syncSettingsUI();
  });
  volumeSlider.addEventListener('input', (e) => {
    volume = Number(e.target.value);
    if (volume > 0 && muted) muted = false;
    saveSettings();
    syncSettingsUI();
  });

  // --- Sprites Tab ---
  function renderSpritesTab() {
    const pal = WARM_PALETTES[paletteIndex];
    const grid = document.getElementById('sprite-grid');
    grid.innerHTML = '';
    for (const meta of SPRITE_META) {
      const tile = document.createElement('div');
      tile.className = 'card sprite-tile';
      const frame = document.createElement('div');
      frame.className = 'sprite-tile-frame';
      const c = document.createElement('canvas');
      c.className = 'pixelated';
      const rows = SPRITE_GRIDS[meta.name];
      c.width = rows[0].length * 4;
      c.height = rows.length * 4;
      c.style.maxHeight = '56px';
      c.style.width = 'auto';
      drawSprite(c.getContext('2d'), meta.name, 0, 0, 4, 1, pal.colors);
      frame.appendChild(c);

      const label = document.createElement('div');
      label.className = 'sprite-tile-name';
      label.textContent = meta.label;

      const sub = document.createElement('div');
      sub.className = 'sprite-tile-meta';
      sub.textContent = `${meta.size} · ${meta.role}`;

      tile.append(frame, label, sub);
      grid.appendChild(tile);
    }

    document.getElementById('swatch-title').textContent = `${pal.name} Palette`;
    const swatchGrid = document.getElementById('swatch-grid');
    swatchGrid.innerHTML = '';
    const swatches = [
      ['Sky', pal.sky],
      ['Cream', pal.colors.C],
      ['Accent', pal.colors.G],
      ['Primary', pal.colors.O],
      ['Threat', pal.colors.R],
      ['UFO', pal.colors.M],
      ['Shield', pal.colors.B],
    ];
    for (const [name, hex] of swatches) {
      const box = document.createElement('div');
      box.className = 'swatch';
      box.innerHTML = `<div class="swatch-color" style="background:${hex}"></div><div class="swatch-info"><strong>${name}</strong><span>${hex}</span></div>`;
      swatchGrid.appendChild(box);
    }
  }

  // --- Unity Files Tab ---
  let filesInitialized = false;
  let activeFileText = '';
  const btnCopyFile = document.getElementById('btn-copy-file');

  async function selectUnityFile(relPath, btnEl) {
    document.querySelectorAll('.tree-item').forEach((b) => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    document.getElementById('viewer-path').textContent = `UnityProject/${relPath}`;
    const body = document.getElementById('viewer-body');
    const url = `./UnityProject/${relPath}`;

    if (relPath.endsWith('.png')) {
      btnCopyFile.hidden = true;
      activeFileText = '';
      body.innerHTML = `<div class="sprite-preview-box"><img src="${url}" alt="${relPath}" class="pixelated" /><span>Auto-imported with Point filtering, uncompressed RGBA, and 16 Pixels Per Unit.</span></div>`;
      return;
    }

    let text = '';
    if (relPath === '.gitignore') {
      text = UNITY_GITIGNORE;
    } else {
      try {
        const res = await fetch(url);
        text = res.ok ? await res.text() : `Could not load ${relPath} (HTTP ${res.status})`;
      } catch {
        text = `Could not load ${relPath}`;
      }
    }
    activeFileText = text;
    btnCopyFile.hidden = false;
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.textContent = text;
    pre.appendChild(code);
    body.innerHTML = '';
    body.appendChild(pre);
  }

  function initFilesTab() {
    filesInitialized = true;
    document.getElementById('file-count').textContent = `${UNITY_FILE_LIST.length} files`;
    const tree = document.getElementById('file-tree');
    const folders = new Map();
    for (const p of UNITY_FILE_LIST) {
      const idx = p.lastIndexOf('/');
      const folder = idx > -1 ? p.slice(0, idx) : 'Root';
      if (!folders.has(folder)) folders.set(folder, []);
      folders.get(folder).push(p);
    }

    let defaultBtn = null;
    for (const [folder, items] of folders.entries()) {
      const wrap = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'tree-folder-title';
      title.textContent = folder;
      wrap.appendChild(title);
      for (const rel of items) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tree-item';
        const iconSvg = rel.endsWith('.png') ? SVG_FILE_IMG : rel.endsWith('.cs') ? SVG_FILE_CS : SVG_FILE_TXT;
        btn.innerHTML = `${iconSvg}<span>${rel.split('/').pop()}</span>`;
        btn.addEventListener('click', () => selectUnityFile(rel, btn));
        if (rel === 'Assets/Scripts/GameManager.cs') defaultBtn = btn;
        wrap.appendChild(btn);
      }
      tree.appendChild(wrap);
    }
    selectUnityFile('Assets/Scripts/GameManager.cs', defaultBtn);
  }

  btnCopyFile.addEventListener('click', async () => {
    if (!activeFileText) return;
    try {
      await navigator.clipboard.writeText(activeFileText);
      labelCopy.textContent = 'Copied';
      iconCopy.innerHTML = SVG_CHECK;
      iconCopy.classList.add('gold');
      setTimeout(() => {
        labelCopy.textContent = 'Copy';
        iconCopy.innerHTML = SVG_COPY;
        iconCopy.classList.remove('gold');
      }, 1600);
    } catch {
      // ignore
    }
  });

  // --- Download UnityProject ZIP ---
  const btnZip = document.getElementById('download-zip');
  btnZip.addEventListener('click', async () => {
    btnZip.disabled = true;
    downloadLabel.textContent = 'Packing...';
    const enc = new TextEncoder();
    const entries = [];
    try {
      for (const rel of UNITY_FILE_LIST) {
        let bytes;
        if (rel === '.gitignore') {
          bytes = enc.encode(UNITY_GITIGNORE);
        } else {
          const res = await fetch(`./UnityProject/${rel}`);
          if (!res.ok) continue;
          bytes = new Uint8Array(await res.arrayBuffer());
        }
        entries.push({ name: `SolarInvaders-Unity/${rel}`, data: bytes });
      }
      const blob = buildZip(entries);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SolarInvaders-Unity.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      btnZip.disabled = false;
      downloadLabel.textContent = 'Download Zip';
    }
  });

  // --- Game Simulation ---
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const W = 640;
  const H = 440;

  const STARS = Array.from({ length: 60 }, (_, i) => {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 43758.5453;
    return {
      x: Math.floor((s1 - Math.floor(s1)) * W),
      y: Math.floor((s2 - Math.floor(s2)) * (H - 36)),
      size: i % 5 === 0 ? 2 : 1,
      alpha: 0.2 + (i % 4) * 0.11,
      colorKey: ['C', 'G', 'O'][i % 3],
    };
  });

  function makeBunkers() {
    const shape = ['011110', '111111', '110011', '100001'];
    const centers = [112, 250, 390, 528];
    const cells = [];
    for (const cx of centers) {
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c] === '1') cells.push({ x: cx + (c - 3) * 12, y: 314 + r * 12, hp: 3 });
        }
      }
    }
    return cells;
  }

  function makeInvaders() {
    const list = [];
    const startX = (W - 10 * 44) / 2 - 15;
    for (let r = 0; r < 5; r++) {
      const type = r === 0 ? 'squid' : r <= 2 ? 'crab' : 'beetle';
      const points = r === 0 ? 30 : r <= 2 ? 20 : 10;
      for (let c = 0; c < 11; c++) {
        list.push({ x: startX + c * 44, y: 74 + r * 32, type, points, alive: true });
      }
    }
    return list;
  }

  let phase = 'TITLE_MENU';
  let score = 0;
  let lives = 3;
  let wave = 1;
  const sim = {
    playerX: W / 2 - 20,
    invuln: 0,
    cooldown: 0,
    rapidTimer: 0,
    invaders: makeInvaders(),
    dir: 1,
    stepTimer: 0.6,
    stepIndex: 0,
    frameA: true,
    enemyFireTimer: 1.1,
    bullets: [],
    powerUps: [],
    bunkers: makeBunkers(),
    explosions: [],
    particles: [],
    popups: [],
    shakeTime: 0,
    shakePower: 0,
    ufo: { active: false, x: -60, dir: 1, timer: 9 },
    waveTimer: 0,
    keys: new Set(),
    pointerFire: false,
    touchLeft: false,
    touchRight: false,
    touchFire: false,
  };

  function syncHud() {
    hudScore.textContent = String(score).padStart(5, '0');
    hudHigh.textContent = String(highScore).padStart(5, '0');
    hudWave.textContent = String(wave);
    hudLives.textContent = String(lives);
    if (sim.rapidTimer > 0) {
      hudRapid.hidden = false;
      hudRapid.textContent = `Rapid ${Math.ceil(sim.rapidTimer)}s`;
    } else {
      hudRapid.hidden = true;
    }
  }

  function setPhase(next) {
    phase = next;
    document.getElementById('overlay-title').hidden = next !== 'TITLE_MENU';
    document.getElementById('overlay-paused').hidden = next !== 'PAUSED';
    document.getElementById('overlay-wave').hidden = next !== 'ROUND_SUMMARY';
    document.getElementById('overlay-gameover').hidden = next !== 'GAME_OVER';
    btnPause.hidden = !(next === 'PLAYING' || next === 'PAUSED');
    labelPause.textContent = next === 'PAUSED' ? 'Resume' : 'Pause';
    iconPause.innerHTML = next === 'PAUSED' ? SVG_PLAY : SVG_PAUSE;
    if (next === 'ROUND_SUMMARY') waveTitle.textContent = `Wave ${wave} Cleared`;
    if (next === 'GAME_OVER') gameoverMeta.textContent = `Final Score ${String(score).padStart(5, '0')} · Wave ${wave}`;
  }

  function addScore(pts) {
    score += pts;
    if (score > highScore) {
      highScore = score;
      writeStorage(HIGH_SCORE_KEY, String(highScore));
    }
    syncHud();
  }

  function burst(x, y, key, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const spd = 45 + Math.random() * 110;
      const maxLife = 0.2 + Math.random() * 0.22;
      sim.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: maxLife, maxLife, size: Math.random() > 0.5 ? 3 : 2, key });
    }
  }

  function popup(x, y, text, key = 'G') {
    sim.popups.push({ x, y, text, life: 0.72, maxLife: 0.72, key });
  }

  function shake(dur, pow) {
    sim.shakeTime = Math.max(sim.shakeTime, dur);
    sim.shakePower = Math.max(sim.shakePower, pow);
  }

  function dropPowerUp(x, y, chance) {
    if (Math.random() > chance) return;
    const r = Math.random();
    sim.powerUps.push({ x, y, type: r < 0.5 ? 'rapid' : r < 0.85 ? 'shield' : 'life' });
  }

  function startNewGame() {
    getAudioCtx();
    score = 0;
    lives = 3;
    wave = 1;
    sim.playerX = W / 2 - 20;
    sim.invuln = 0;
    sim.cooldown = 0;
    sim.rapidTimer = 0;
    sim.invaders = makeInvaders();
    sim.dir = 1;
    sim.stepTimer = 0.6;
    sim.stepIndex = 0;
    sim.frameA = true;
    sim.enemyFireTimer = 1.15;
    sim.bullets = [];
    sim.powerUps = [];
    sim.bunkers = makeBunkers();
    sim.explosions = [];
    sim.particles = [];
    sim.popups = [];
    sim.shakeTime = 0;
    sim.ufo = { active: false, x: -60, dir: 1, timer: 9 };
    settingsBar.hidden = true;
    syncHud();
    setPhase('PLAYING');
  }

  function togglePause() {
    if (phase === 'PLAYING') setPhase('PAUSED');
    else if (phase === 'PAUSED') setPhase('PLAYING');
  }

  document.getElementById('btn-start').addEventListener('click', startNewGame);
  document.getElementById('btn-play-again').addEventListener('click', startNewGame);
  document.getElementById('btn-resume').addEventListener('click', togglePause);
  btnPause.addEventListener('click', togglePause);
  btnRestart.addEventListener('click', startNewGame);

  // Keyboard
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', ' ', 'tab'].includes(k)) {
      if (phase === 'PLAYING' || phase === 'TITLE_MENU') e.preventDefault();
    }
    sim.keys.add(k);
    if ((k === ' ' || k === 'enter') && (phase === 'TITLE_MENU' || phase === 'GAME_OVER')) {
      e.preventDefault();
      startNewGame();
    } else if (k === 'escape' || k === 'p') {
      togglePause();
    } else if (k === 'c') {
      scanlines = !scanlines;
      saveSettings();
      syncSettingsUI();
    } else if (k === 'tab') {
      paletteIndex = (paletteIndex + 1) % WARM_PALETTES.length;
      saveSettings();
      syncSettingsUI();
    } else if (k === 'm') {
      muted = !muted;
      saveSettings();
      syncSettingsUI();
    }
  });
  window.addEventListener('keyup', (e) => sim.keys.delete(e.key.toLowerCase()));

  // Canvas pointer & touch buttons
  function movePointer(e) {
    if (phase !== 'PLAYING' || e.buttons === 0) return;
    const rect = canvas.getBoundingClientRect();
    sim.playerX = Math.max(24, Math.min(W - 64, ((e.clientX - rect.left) / rect.width) * W - 20));
  }
  canvas.addEventListener('pointerdown', (e) => {
    getAudioCtx();
    sim.pointerFire = true;
    movePointer(e);
  });
  canvas.addEventListener('pointermove', movePointer);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
    canvas.addEventListener(ev, () => {
      sim.pointerFire = false;
    })
  );

  function bindHold(id, prop, startIfTitle) {
    const el = document.getElementById(id);
    el.addEventListener('pointerdown', () => {
      getAudioCtx();
      if (startIfTitle && (phase === 'TITLE_MENU' || phase === 'GAME_OVER')) startNewGame();
      sim[prop] = true;
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
      el.addEventListener(ev, () => {
        sim[prop] = false;
      })
    );
  }
  bindHold('touch-left', 'touchLeft', false);
  bindHold('touch-right', 'touchRight', false);
  bindHold('touch-fire', 'touchFire', true);

  // Main loop
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pal = WARM_PALETTES[paletteIndex];
    const diff = DIFFICULTY_SCALE[difficulty];

    if (sim.shakeTime > 0) sim.shakeTime = Math.max(0, sim.shakeTime - dt);

    if (phase === 'PLAYING') {
      if (sim.keys.has('arrowleft') || sim.keys.has('a') || sim.touchLeft) sim.playerX -= 285 * dt;
      if (sim.keys.has('arrowright') || sim.keys.has('d') || sim.touchRight) sim.playerX += 285 * dt;
      sim.playerX = Math.max(24, Math.min(W - 64, sim.playerX));

      if (sim.rapidTimer > 0) {
        sim.rapidTimer = Math.max(0, sim.rapidTimer - dt);
        syncHud();
      }
      sim.cooldown = Math.max(0, sim.cooldown - dt);
      if ((sim.keys.has(' ') || sim.keys.has('arrowup') || sim.pointerFire || sim.touchFire) && sim.cooldown <= 0) {
        sim.bullets.push({ x: sim.playerX + 16, y: 374, vy: -450, fromPlayer: true });
        sim.cooldown = sim.rapidTimer > 0 ? 0.11 : 0.27;
        sfx.shoot();
      }
      if (sim.invuln > 0) sim.invuln = Math.max(0, sim.invuln - dt);

      if (!sim.ufo.active) {
        sim.ufo.timer -= dt;
        if (sim.ufo.timer <= 0) {
          sim.ufo.dir = Math.random() > 0.5 ? 1 : -1;
          sim.ufo.x = sim.ufo.dir > 0 ? -52 : W + 8;
          sim.ufo.active = true;
        }
      } else {
        sim.ufo.x += sim.ufo.dir * 145 * dt;
        if (sim.ufo.x > W + 64 || sim.ufo.x < -72) {
          sim.ufo.active = false;
          sim.ufo.timer = 11 + Math.random() * 8;
        }
      }

      const alive = sim.invaders.filter((i) => i.alive);
      const stepInt = ((0.08 + (alive.length / sim.invaders.length) * 0.52) * Math.max(0.58, 1 - (wave - 1) * 0.06)) / diff.speed;
      sim.stepTimer -= dt;
      if (sim.stepTimer <= 0 && alive.length > 0) {
        sim.stepTimer = stepInt;
        const dx = sim.dir * 13;
        if (alive.some((i) => i.x + dx < 20 || i.x + dx + 30 > W - 20)) {
          sim.dir = -sim.dir;
          alive.forEach((i) => (i.y += 14));
        } else {
          alive.forEach((i) => (i.x += dx));
        }
        sim.frameA = !sim.frameA;
        sfx.step(sim.stepIndex++);
        if (alive.some((i) => i.y + 20 >= 312)) setPhase('GAME_OVER');
      }

      sim.enemyFireTimer -= dt;
      if (sim.enemyFireTimer <= 0 && alive.length > 0) {
        const sh = alive[Math.floor(Math.random() * alive.length)];
        sim.bullets.push({ x: sh.x + 11, y: sh.y + 22, vy: (195 + Math.min(100, (wave - 1) * 14)) * diff.speed, fromPlayer: false });
        sim.enemyFireTimer = Math.max(0.42, 0.72 + Math.random() * 0.6 - (wave - 1) * 0.06) / diff.fire;
      }

      sim.powerUps = sim.powerUps.filter((p) => {
        p.y += 98 * dt;
        if (p.y > H + 16) return false;
        if (p.x + 16 > sim.playerX && p.x < sim.playerX + 40 && p.y + 16 > 380 && p.y < 414) {
          sfx.powerUp();
          burst(p.x + 8, p.y + 8, 'G', 10);
          if (p.type === 'rapid') {
            sim.rapidTimer = 7;
            popup(sim.playerX + 20, 368, 'RAPID FIRE', 'G');
          } else if (p.type === 'shield') {
            sim.bunkers.forEach((c) => (c.hp = 3));
            popup(sim.playerX + 20, 368, 'SHIELDS REPAIRED', 'C');
          } else {
            lives = Math.min(5, lives + 1);
            popup(sim.playerX + 20, 368, 'EXTRA LIFE', 'R');
          }
          syncHud();
          return false;
        }
        return true;
      });

      const nextBullets = [];
      for (const b of sim.bullets) {
        b.y += b.vy * dt;
        if (b.y < -20 || b.y > H + 20) continue;
        let hit = false;
        for (const c of sim.bunkers) {
          if (c.hp > 0 && b.x + 6 > c.x && b.x < c.x + 12 && b.y + 12 > c.y && b.y < c.y + 12) {
            c.hp -= 1;
            burst(c.x + 6, c.y + 6, 'B', 4);
            hit = true;
            break;
          }
        }
        if (hit) continue;

        if (b.fromPlayer) {
          for (const inv of sim.invaders) {
            if (inv.alive && b.x + 6 > inv.x && b.x < inv.x + 30 && b.y + 12 > inv.y && b.y < inv.y + 20) {
              inv.alive = false;
              hit = true;
              addScore(inv.points);
              sim.explosions.push({ x: inv.x, y: inv.y, life: 0.16, scale: 2.5 });
              burst(inv.x + 15, inv.y + 10, 'O', 7);
              popup(inv.x + 15, inv.y, `+${inv.points}`, 'G');
              shake(0.08, 3);
              dropPowerUp(inv.x + 8, inv.y + 6, 0.09);
              sfx.invaderHit();
              break;
            }
          }
          if (!hit && sim.ufo.active && b.x + 6 > sim.ufo.x && b.x < sim.ufo.x + 48 && b.y + 12 > 34 && b.y < 58) {
            const bonus = [100, 150, 200, 300][Math.floor(Math.random() * 4)];
            addScore(bonus);
            sim.explosions.push({ x: sim.ufo.x + 8, y: 34, life: 0.24, scale: 2.8 });
            burst(sim.ufo.x + 24, 46, 'G', 12);
            popup(sim.ufo.x + 24, 34, `+${bonus}`, 'G');
            shake(0.18, 5);
            dropPowerUp(sim.ufo.x + 16, 48, 0.85);
            sim.ufo.active = false;
            sim.ufo.timer = 14;
            sfx.ufoHit();
            hit = true;
          }
        } else if (sim.invuln <= 0 && b.x + 6 > sim.playerX + 4 && b.x < sim.playerX + 36 && b.y + 12 > 382 && b.y < 410) {
          hit = true;
          lives -= 1;
          sim.invuln = 1.5;
          sim.explosions.push({ x: sim.playerX + 4, y: 382, life: 0.3, scale: 3 });
          burst(sim.playerX + 20, 396, 'R', 14);
          shake(0.28, 7);
          sfx.playerHit();
          syncHud();
          if (lives <= 0) setPhase('GAME_OVER');
        }
        if (!hit) nextBullets.push(b);
      }
      sim.bullets = nextBullets;

      if (sim.invaders.every((i) => !i.alive) && phase === 'PLAYING') {
        sim.waveTimer = 1.65;
        sfx.waveClear();
        setPhase('ROUND_SUMMARY');
      }
    } else if (phase === 'ROUND_SUMMARY') {
      sim.waveTimer -= dt;
      if (sim.waveTimer <= 0) {
        wave += 1;
        sim.invaders = makeInvaders();
        sim.bullets = [];
        sim.powerUps = [];
        sim.dir = 1;
        syncHud();
        setPhase('PLAYING');
      }
    }

    if (phase !== 'PAUSED') {
      sim.explosions = sim.explosions.filter((e) => (e.life -= dt) > 0);
      sim.particles = sim.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        return (p.life -= dt) > 0;
      });
      sim.popups = sim.popups.filter((p) => {
        p.y -= 36 * dt;
        return (p.life -= dt) > 0;
      });
    }

    // Draw frame
    ctx.save();
    if (sim.shakeTime > 0) {
      ctx.translate((Math.random() * 2 - 1) * sim.shakePower, (Math.random() * 2 - 1) * sim.shakePower);
    }
    ctx.fillStyle = pal.sky;
    ctx.fillRect(-10, -10, W + 20, H + 20);

    const g = ctx.createLinearGradient(0, H - 150, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, pal.glow);
    ctx.fillStyle = g;
    ctx.fillRect(0, H - 150, W, 150);

    for (const s of STARS) {
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = pal.colors[s.colorKey];
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = pal.horizon;
    ctx.fillRect(24, 418, W - 48, 2);

    for (const c of sim.bunkers) {
      if (c.hp > 0) drawSprite(ctx, 'bunker_block', c.x, c.y, 1.5, c.hp === 3 ? 1 : c.hp === 2 ? 0.72 : 0.45, pal.colors);
    }
    for (const inv of sim.invaders) {
      if (inv.alive) drawSprite(ctx, `invader_${inv.type}_${sim.frameA ? 'a' : 'b'}`, inv.x, inv.y, 2.5, 1, pal.colors);
    }
    if (sim.ufo.active) drawSprite(ctx, 'invader_ufo', sim.ufo.x, 34, 3, 1, pal.colors);
    for (const p of sim.powerUps) drawSprite(ctx, `powerup_${p.type}`, p.x, p.y, 2, 1, pal.colors);
    if (!(sim.invuln > 0 && Math.floor(sim.invuln * 14) % 2 === 1)) {
      drawSprite(ctx, 'player_ship', sim.playerX, 382, 2.5, 1, pal.colors);
    }
    for (const b of sim.bullets) drawSprite(ctx, b.fromPlayer ? 'bullet_player' : 'bullet_enemy', b.x, b.y, 2, 1, pal.colors);
    for (const ex of sim.explosions) drawSprite(ctx, 'explosion', ex.x, ex.y, ex.scale, 1, pal.colors);

    for (const pt of sim.particles) {
      ctx.globalAlpha = pt.life / pt.maxLife;
      ctx.fillStyle = pal.colors[pt.key] || pal.colors.G;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    for (const pp of sim.popups) {
      ctx.globalAlpha = pp.life / pp.maxLife;
      ctx.fillStyle = pal.colors[pp.key] || pal.colors.G;
      ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (scanlines) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    }

    requestAnimationFrame(frame);
  }

  syncSettingsUI();
  syncHud();
  setPhase('TITLE_MENU');
  requestAnimationFrame(frame);
})();
