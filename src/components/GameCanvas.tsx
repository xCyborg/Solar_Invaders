import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  X,
} from 'lucide-react';
import { drawSprite, WARM_PALETTES, type SpriteName } from '../game/sprites';
import { retroAudio } from '../game/audio';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';
type Difficulty = 'easy' | 'normal' | 'hard';
type PowerUpType = 'rapid' | 'shield' | 'life';

interface Invader {
  x: number;
  y: number;
  type: 'squid' | 'crab' | 'beetle';
  points: number;
  alive: boolean;
}

interface Bullet {
  x: number;
  y: number;
  vy: number;
  fromPlayer: boolean;
}

interface PowerUpDrop {
  x: number;
  y: number;
  type: PowerUpType;
}

interface BunkerCell {
  x: number;
  y: number;
  hp: number;
}

interface Explosion {
  x: number;
  y: number;
  life: number;
  scale: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  colorKey: string;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
  colorKey: string;
}

const CANVAS_W = 640;
const CANVAS_H = 440;
const HIGH_SCORE_KEY = 'solar_invaders_web_highscore';
const SETTINGS_KEY = 'solar_invaders_web_settings';

const DIFFICULTY_SCALE: Record<Difficulty, { speed: number; fire: number; label: string }> = {
  easy: { speed: 0.8, fire: 0.72, label: 'Easy' },
  normal: { speed: 1, fire: 1, label: 'Normal' },
  hard: { speed: 1.25, fire: 1.32, label: 'Hard' },
};

const STARS = Array.from({ length: 60 }, (_, i) => {
  const seed = Math.sin(i * 12.9898) * 43758.5453;
  const r1 = seed - Math.floor(seed);
  const seed2 = Math.sin(i * 78.233) * 43758.5453;
  const r2 = seed2 - Math.floor(seed2);
  const keys = ['C', 'G', 'O'];
  return {
    x: Math.floor(r1 * CANVAS_W),
    y: Math.floor(r2 * (CANVAS_H - 36)),
    size: i % 5 === 0 ? 2 : 1,
    alpha: 0.2 + (i % 4) * 0.11,
    colorKey: keys[i % keys.length],
  };
});

function buildBunkers(): BunkerCell[] {
  const shape = ['011110', '111111', '110011', '100001'];
  const centers = [112, 250, 390, 528];
  const cellSize = 12;
  const cells: BunkerCell[] = [];
  for (const cx of centers) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== '1') continue;
        cells.push({
          x: cx + (c - 3) * cellSize,
          y: 314 + r * cellSize,
          hp: 3,
        });
      }
    }
  }
  return cells;
}

function buildInvaders(): Invader[] {
  const rows = 5;
  const cols = 11;
  const spacingX = 44;
  const spacingY = 32;
  const startX = (CANVAS_W - (cols - 1) * spacingX) / 2 - 15;
  const startY = 74;
  const list: Invader[] = [];
  for (let r = 0; r < rows; r++) {
    const type: Invader['type'] = r === 0 ? 'squid' : r <= 2 ? 'crab' : 'beetle';
    const points = r === 0 ? 30 : r <= 2 ? 20 : 10;
    for (let c = 0; c < cols; c++) {
      list.push({
        x: startX + c * spacingX,
        y: startY + r * spacingY,
        type,
        points,
        alive: true,
      });
    }
  }
  return list;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as {
      paletteIndex?: number;
      scanlines?: boolean;
      difficulty?: Difficulty;
      volume?: number;
      muted?: boolean;
    };
  } catch {
    return null;
  }
}

export function GameCanvas({
  paletteIndex,
  onPaletteChange,
}: {
  paletteIndex: number;
  onPaletteChange: (idx: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const initialSettings = useRef(loadSettings()).current;

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
    } catch {
      return 0;
    }
  });
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [rapidLeft, setRapidLeft] = useState(0);
  const [scanlines, setScanlines] = useState(
    typeof initialSettings?.scanlines === 'boolean' ? initialSettings.scanlines : true
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initialSettings?.difficulty && initialSettings.difficulty in DIFFICULTY_SCALE
      ? initialSettings.difficulty
      : 'normal'
  );
  const [volume, setVolume] = useState(
    typeof initialSettings?.volume === 'number' && Number.isFinite(initialSettings.volume)
      ? Math.max(0, Math.min(1, initialSettings.volume))
      : 0.8
  );
  const [muted, setMuted] = useState(
    typeof initialSettings?.muted === 'boolean' ? initialSettings.muted : false
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  const stateRef = useRef<GameState>('TITLE_MENU');
  const scoreRef = useRef(0);
  const highScoreRef = useRef(highScore);
  const livesRef = useRef(3);
  const waveRef = useRef(1);
  const paletteIndexRef = useRef(paletteIndex);
  const scanlinesRef = useRef(scanlines);
  const difficultyRef = useRef<Difficulty>(difficulty);

  useEffect(() => {
    paletteIndexRef.current = paletteIndex;
  }, [paletteIndex]);

  useEffect(() => {
    scanlinesRef.current = scanlines;
  }, [scanlines]);

  useEffect(() => {
    difficultyRef.current = difficulty;
  }, [difficulty]);

  useEffect(() => {
    retroAudio.volume = volume;
    retroAudio.muted = muted;
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ paletteIndex, scanlines, difficulty, volume, muted })
      );
    } catch {
      // ignore storage errors
    }
  }, [paletteIndex, scanlines, difficulty, volume, muted]);

  const simRef = useRef({
    playerX: CANVAS_W / 2 - 20,
    playerInvuln: 0,
    fireCooldown: 0,
    rapidTimer: 0,
    invaders: buildInvaders(),
    dir: 1,
    stepTimer: 0.6,
    stepIndex: 0,
    frameA: true,
    enemyFireTimer: 1.1,
    bullets: [] as Bullet[],
    powerUps: [] as PowerUpDrop[],
    bunkers: buildBunkers(),
    explosions: [] as Explosion[],
    particles: [] as Particle[],
    popups: [] as Popup[],
    shakeTime: 0,
    shakePower: 0,
    ufo: { active: false, x: -60, dir: 1, timer: 9 },
    waveTimer: 0,
    keys: new Set<string>(),
    pointerFire: false,
    touchLeft: false,
    touchRight: false,
    touchFire: false,
  });

  const syncHighScore = useCallback((next: number) => {
    if (next > highScoreRef.current) {
      highScoreRef.current = next;
      setHighScore(next);
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const setPhase = useCallback((next: GameState) => {
    stateRef.current = next;
    setGameState(next);
  }, []);

  const spawnBurst = (x: number, y: number, colorKey: string, count = 8) => {
    const sim = simRef.current;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const spd = 45 + Math.random() * 110;
      const maxLife = 0.2 + Math.random() * 0.22;
      sim.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: maxLife,
        maxLife,
        size: Math.random() > 0.5 ? 3 : 2,
        colorKey,
      });
    }
  };

  const spawnPopup = (x: number, y: number, text: string, colorKey = 'G') => {
    simRef.current.popups.push({ x, y, text, life: 0.72, maxLife: 0.72, colorKey });
  };

  const triggerShake = (duration: number, power: number) => {
    const sim = simRef.current;
    sim.shakeTime = Math.max(sim.shakeTime, duration);
    sim.shakePower = Math.max(sim.shakePower, power);
  };

  const maybeDropPowerUp = (x: number, y: number, chance: number) => {
    if (Math.random() > chance) return;
    const roll = Math.random();
    const type: PowerUpType = roll < 0.5 ? 'rapid' : roll < 0.85 ? 'shield' : 'life';
    simRef.current.powerUps.push({ x, y, type });
  };

  const startNewGame = useCallback(() => {
    retroAudio.unlock();
    const sim = simRef.current;
    scoreRef.current = 0;
    livesRef.current = 3;
    waveRef.current = 1;
    setScore(0);
    setLives(3);
    setWave(1);
    setRapidLeft(0);
    setSettingsOpen(false);
    sim.playerX = CANVAS_W / 2 - 20;
    sim.playerInvuln = 0;
    sim.fireCooldown = 0;
    sim.rapidTimer = 0;
    sim.invaders = buildInvaders();
    sim.dir = 1;
    sim.stepTimer = 0.6;
    sim.stepIndex = 0;
    sim.frameA = true;
    sim.enemyFireTimer = 1.15;
    sim.bullets = [];
    sim.powerUps = [];
    sim.bunkers = buildBunkers();
    sim.explosions = [];
    sim.particles = [];
    sim.popups = [];
    sim.shakeTime = 0;
    sim.ufo = { active: false, x: -60, dir: 1, timer: 9 };
    setPhase('PLAYING');
  }, [setPhase]);

  const togglePause = useCallback(() => {
    if (stateRef.current === 'PLAYING') setPhase('PAUSED');
    else if (stateRef.current === 'PAUSED') {
      setSettingsOpen(false);
      setPhase('PLAYING');
    }
  }, [setPhase]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'Tab'].includes(e.key)) {
        if (stateRef.current === 'PLAYING' || stateRef.current === 'TITLE_MENU') {
          e.preventDefault();
        }
      }
      simRef.current.keys.add(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'Enter') {
        if (stateRef.current === 'TITLE_MENU' || stateRef.current === 'GAME_OVER') {
          e.preventDefault();
          startNewGame();
        }
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        togglePause();
      } else if (e.key.toLowerCase() === 'c') {
        setScanlines((prev) => !prev);
      } else if (e.key === 'Tab') {
        onPaletteChange((paletteIndexRef.current + 1) % WARM_PALETTES.length);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [startNewGame, togglePause, toggleMute, onPaletteChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let rapidDisplayTimer = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const sim = simRef.current;
      const phase = stateRef.current;
      const pal = WARM_PALETTES[paletteIndexRef.current] || WARM_PALETTES[0];
      const diff = DIFFICULTY_SCALE[difficultyRef.current];

      if (sim.shakeTime > 0) sim.shakeTime = Math.max(0, sim.shakeTime - dt);

      if (phase === 'PLAYING') {
        // Player movement
        const left = sim.keys.has('arrowleft') || sim.keys.has('a') || sim.touchLeft;
        const right = sim.keys.has('arrowright') || sim.keys.has('d') || sim.touchRight;
        const speed = 285;
        if (left) sim.playerX -= speed * dt;
        if (right) sim.playerX += speed * dt;
        sim.playerX = Math.max(24, Math.min(CANVAS_W - 64, sim.playerX));

        // Rapid fire countdown
        if (sim.rapidTimer > 0) {
          sim.rapidTimer = Math.max(0, sim.rapidTimer - dt);
          rapidDisplayTimer += dt;
          if (rapidDisplayTimer >= 0.1 || sim.rapidTimer === 0) {
            rapidDisplayTimer = 0;
            setRapidLeft(Math.ceil(sim.rapidTimer));
          }
        }

        // Player firing
        sim.fireCooldown = Math.max(0, sim.fireCooldown - dt);
        const wantsFire =
          sim.keys.has(' ') || sim.keys.has('arrowup') || sim.pointerFire || sim.touchFire;
        if (wantsFire && sim.fireCooldown <= 0) {
          sim.bullets.push({ x: sim.playerX + 16, y: 374, vy: -450, fromPlayer: true });
          sim.fireCooldown = sim.rapidTimer > 0 ? 0.11 : 0.27;
          retroAudio.shoot();
        }

        if (sim.playerInvuln > 0) sim.playerInvuln = Math.max(0, sim.playerInvuln - dt);

        // UFO logic
        if (!sim.ufo.active) {
          sim.ufo.timer -= dt;
          if (sim.ufo.timer <= 0) {
            sim.ufo.dir = Math.random() > 0.5 ? 1 : -1;
            sim.ufo.x = sim.ufo.dir > 0 ? -52 : CANVAS_W + 8;
            sim.ufo.active = true;
          }
        } else {
          sim.ufo.x += sim.ufo.dir * 145 * dt;
          if (sim.ufo.x > CANVAS_W + 64 || sim.ufo.x < -72) {
            sim.ufo.active = false;
            sim.ufo.timer = 11 + Math.random() * 8;
          }
        }

        // Invader march
        const alive = sim.invaders.filter((i) => i.alive);
        const ratio = alive.length / sim.invaders.length;
        const stepInterval =
          ((0.08 + ratio * 0.52) * Math.max(0.58, 1 - (waveRef.current - 1) * 0.06)) / diff.speed;
        sim.stepTimer -= dt;
        if (sim.stepTimer <= 0 && alive.length > 0) {
          sim.stepTimer = stepInterval;
          const dx = sim.dir * 13;
          let hitEdge = false;
          for (const inv of alive) {
            if (inv.x + dx < 20 || inv.x + dx + 30 > CANVAS_W - 20) {
              hitEdge = true;
              break;
            }
          }
          if (hitEdge) {
            sim.dir = -sim.dir;
            for (const inv of alive) inv.y += 14;
          } else {
            for (const inv of alive) inv.x += dx;
          }
          sim.frameA = !sim.frameA;
          retroAudio.step(sim.stepIndex++);

          for (const inv of alive) {
            if (inv.y + 20 >= 312) {
              setPhase('GAME_OVER');
              break;
            }
          }
        }

        // Enemy fire
        sim.enemyFireTimer -= dt;
        if (sim.enemyFireTimer <= 0 && alive.length > 0) {
          const shooter = alive[Math.floor(Math.random() * alive.length)];
          sim.bullets.push({
            x: shooter.x + 11,
            y: shooter.y + 22,
            vy: (195 + Math.min(100, (waveRef.current - 1) * 14)) * diff.speed,
            fromPlayer: false,
          });
          sim.enemyFireTimer =
            Math.max(0.42, 0.72 + Math.random() * 0.6 - (waveRef.current - 1) * 0.06) / diff.fire;
        }

        // Power-up capsules
        const nextPowerUps: PowerUpDrop[] = [];
        for (const p of sim.powerUps) {
          p.y += 98 * dt;
          if (p.y > CANVAS_H + 16) continue;
          const caught =
            p.x + 16 > sim.playerX &&
            p.x < sim.playerX + 40 &&
            p.y + 16 > 380 &&
            p.y < 414;
          if (caught) {
            retroAudio.powerUp();
            spawnBurst(p.x + 8, p.y + 8, 'G', 10);
            if (p.type === 'rapid') {
              sim.rapidTimer = 7;
              setRapidLeft(7);
              spawnPopup(sim.playerX + 20, 368, 'RAPID FIRE', 'G');
            } else if (p.type === 'shield') {
              sim.bunkers.forEach((cell) => {
                cell.hp = 3;
              });
              spawnPopup(sim.playerX + 20, 368, 'SHIELDS REPAIRED', 'C');
            } else {
              livesRef.current = Math.min(5, livesRef.current + 1);
              setLives(livesRef.current);
              spawnPopup(sim.playerX + 20, 368, 'EXTRA LIFE', 'R');
            }
            continue;
          }
          nextPowerUps.push(p);
        }
        sim.powerUps = nextPowerUps;

        // Bullets & collisions
        const nextBullets: Bullet[] = [];
        for (const b of sim.bullets) {
          b.y += b.vy * dt;
          if (b.y < -20 || b.y > CANVAS_H + 20) continue;

          let consumed = false;

          // Bunkers
          for (const cell of sim.bunkers) {
            if (cell.hp <= 0) continue;
            if (b.x + 6 > cell.x && b.x < cell.x + 12 && b.y + 12 > cell.y && b.y < cell.y + 12) {
              cell.hp -= 1;
              spawnBurst(cell.x + 6, cell.y + 6, 'B', 4);
              consumed = true;
              break;
            }
          }
          if (consumed) continue;

          if (b.fromPlayer) {
            for (const inv of sim.invaders) {
              if (!inv.alive) continue;
              if (b.x + 6 > inv.x && b.x < inv.x + 30 && b.y + 12 > inv.y && b.y < inv.y + 20) {
                inv.alive = false;
                consumed = true;
                scoreRef.current += inv.points;
                setScore(scoreRef.current);
                syncHighScore(scoreRef.current);
                sim.explosions.push({ x: inv.x, y: inv.y, life: 0.16, scale: 2.5 });
                spawnBurst(inv.x + 15, inv.y + 10, 'O', 7);
                spawnPopup(inv.x + 15, inv.y, `+${inv.points}`, 'G');
                triggerShake(0.08, 3);
                maybeDropPowerUp(inv.x + 8, inv.y + 6, 0.09);
                retroAudio.invaderHit();
                break;
              }
            }
            if (consumed) continue;

            if (
              sim.ufo.active &&
              b.x + 6 > sim.ufo.x &&
              b.x < sim.ufo.x + 48 &&
              b.y + 12 > 34 &&
              b.y < 58
            ) {
              const bonus = [100, 150, 200, 300][Math.floor(Math.random() * 4)];
              scoreRef.current += bonus;
              setScore(scoreRef.current);
              syncHighScore(scoreRef.current);
              sim.explosions.push({ x: sim.ufo.x + 8, y: 34, life: 0.24, scale: 2.8 });
              spawnBurst(sim.ufo.x + 24, 46, 'G', 12);
              spawnPopup(sim.ufo.x + 24, 34, `+${bonus}`, 'G');
              triggerShake(0.18, 5);
              maybeDropPowerUp(sim.ufo.x + 16, 48, 0.85);
              sim.ufo.active = false;
              sim.ufo.timer = 14;
              retroAudio.ufoHit();
              consumed = true;
            }
          } else {
            if (
              sim.playerInvuln <= 0 &&
              b.x + 6 > sim.playerX + 4 &&
              b.x < sim.playerX + 36 &&
              b.y + 12 > 382 &&
              b.y < 410
            ) {
              consumed = true;
              livesRef.current -= 1;
              setLives(livesRef.current);
              sim.playerInvuln = 1.5;
              sim.explosions.push({ x: sim.playerX + 4, y: 382, life: 0.3, scale: 3 });
              spawnBurst(sim.playerX + 20, 396, 'R', 14);
              triggerShake(0.28, 7);
              retroAudio.playerHit();
              if (livesRef.current <= 0) {
                setPhase('GAME_OVER');
              }
            }
          }

          if (!consumed) nextBullets.push(b);
        }
        sim.bullets = nextBullets;

        // Wave clear check
        if (sim.invaders.every((i) => !i.alive) && stateRef.current === 'PLAYING') {
          sim.waveTimer = 1.65;
          retroAudio.waveClear();
          setPhase('ROUND_SUMMARY');
        }
      } else if (phase === 'ROUND_SUMMARY') {
        sim.waveTimer -= dt;
        if (sim.waveTimer <= 0) {
          waveRef.current += 1;
          setWave(waveRef.current);
          sim.invaders = buildInvaders();
          sim.bullets = [];
          sim.powerUps = [];
          sim.dir = 1;
          setPhase('PLAYING');
        }
      }

      // Update FX even during round summary
      if (phase !== 'PAUSED') {
        sim.explosions = sim.explosions
          .map((ex) => ({ ...ex, life: ex.life - dt }))
          .filter((ex) => ex.life > 0);
        sim.particles = sim.particles
          .map((pt) => ({
            ...pt,
            x: pt.x + pt.vx * dt,
            y: pt.y + pt.vy * dt,
            vx: pt.vx * 0.94,
            vy: pt.vy * 0.94,
            life: pt.life - dt,
          }))
          .filter((pt) => pt.life > 0);
        sim.popups = sim.popups
          .map((pp) => ({ ...pp, y: pp.y - 36 * dt, life: pp.life - dt }))
          .filter((pp) => pp.life > 0);
      }

      // Render with optional screen shake
      ctx.save();
      if (sim.shakeTime > 0) {
        const sx = (Math.random() * 2 - 1) * sim.shakePower;
        const sy = (Math.random() * 2 - 1) * sim.shakePower;
        ctx.translate(sx, sy);
      }

      ctx.fillStyle = pal.sky;
      ctx.fillRect(-10, -10, CANVAS_W + 20, CANVAS_H + 20);

      // Warm sunset glow gradient
      const grad = ctx.createLinearGradient(0, CANVAS_H - 150, 0, CANVAS_H);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, pal.glow);
      ctx.fillStyle = grad;
      ctx.fillRect(0, CANVAS_H - 150, CANVAS_W, 150);

      // Stars
      for (const st of STARS) {
        ctx.globalAlpha = st.alpha;
        ctx.fillStyle = pal.colors[st.colorKey];
        ctx.fillRect(st.x, st.y, st.size, st.size);
      }
      ctx.globalAlpha = 1;

      // Ground hairline
      ctx.fillStyle = pal.horizon;
      ctx.fillRect(24, 418, CANVAS_W - 48, 2);

      // Bunkers
      for (const cell of sim.bunkers) {
        if (cell.hp <= 0) continue;
        const alpha = cell.hp === 3 ? 1 : cell.hp === 2 ? 0.72 : 0.45;
        drawSprite(ctx, 'bunker_block', cell.x, cell.y, 1.5, alpha, pal.colors);
      }

      // Invaders
      for (const inv of sim.invaders) {
        if (!inv.alive) continue;
        const spriteName: SpriteName = `${inv.type === 'squid' ? 'invader_squid' : inv.type === 'crab' ? 'invader_crab' : 'invader_beetle'}_${sim.frameA ? 'a' : 'b'}`;
        drawSprite(ctx, spriteName, inv.x, inv.y, 2.5, 1, pal.colors);
      }

      // UFO
      if (sim.ufo.active) {
        drawSprite(ctx, 'invader_ufo', sim.ufo.x, 34, 3, 1, pal.colors);
      }

      // Power-ups
      for (const p of sim.powerUps) {
        const s: SpriteName =
          p.type === 'rapid' ? 'powerup_rapid' : p.type === 'shield' ? 'powerup_shield' : 'powerup_life';
        drawSprite(ctx, s, p.x, p.y, 2, 1, pal.colors);
      }

      // Player ship
      const flashHide = sim.playerInvuln > 0 && Math.floor(sim.playerInvuln * 14) % 2 === 1;
      if (!flashHide) {
        drawSprite(ctx, 'player_ship', sim.playerX, 382, 2.5, 1, pal.colors);
      }

      // Bullets
      for (const b of sim.bullets) {
        drawSprite(ctx, b.fromPlayer ? 'bullet_player' : 'bullet_enemy', b.x, b.y, 2, 1, pal.colors);
      }

      // Explosions
      for (const ex of sim.explosions) {
        drawSprite(ctx, 'explosion', ex.x, ex.y, ex.scale, 1, pal.colors);
      }

      // Pixel particles
      for (const pt of sim.particles) {
        ctx.globalAlpha = pt.life / pt.maxLife;
        ctx.fillStyle = pal.colors[pt.colorKey] || pal.colors.G;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      // Floating score & power-up popups
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (const pp of sim.popups) {
        ctx.globalAlpha = pp.life / pp.maxLife;
        ctx.fillStyle = pal.colors[pp.colorKey] || pal.colors.G;
        ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // Optional CRT scanline pass
      if (scanlinesRef.current) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        for (let y = 0; y < CANVAS_H; y += 3) {
          ctx.fillRect(0, y, CANVAS_W, 1);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [setPhase, syncHighScore]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current !== 'PLAYING' || e.buttons === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W - 20;
    simRef.current.playerX = Math.max(24, Math.min(CANVAS_W - 64, x));
  };

  const activePalette = WARM_PALETTES[paletteIndex] || WARM_PALETTES[0];

  return (
    <div className="flex flex-col gap-3">
      {/* Unobtrusive HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-espresso-700 pb-3 text-sm">
        <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
          <div>
            <span className="text-muted">Score </span>
            <span className="font-medium text-cream">{String(score).padStart(5, '0')}</span>
          </div>
          <div>
            <span className="text-muted">High </span>
            <span className="font-medium text-gold">{String(highScore).padStart(5, '0')}</span>
          </div>
          <div>
            <span className="text-muted">Wave </span>
            <span className="font-medium text-tangerine">{wave}</span>
          </div>
          <div>
            <span className="text-muted">Lives </span>
            <span className="font-medium text-cream">{lives}</span>
          </div>
          {rapidLeft > 0 && (
            <div className="text-gold">Rapid {rapidLeft}s</div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSettingsOpen((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-md border border-espresso-700 bg-espresso-850 px-3 py-1.5 text-xs font-medium text-cream transition-colors hover:border-ochre/60 hover:bg-espresso-800 whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Settings
          </button>
          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              onClick={togglePause}
              className="flex items-center gap-1.5 rounded-md border border-espresso-700 bg-espresso-850 px-3 py-1.5 text-xs font-medium text-cream transition-colors hover:border-ochre/60 hover:bg-espresso-800 whitespace-nowrap shrink-0"
            >
              {gameState === 'PAUSED' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {gameState === 'PAUSED' ? 'Resume' : 'Pause'}
            </button>
          )}
          <button
            onClick={startNewGame}
            className="flex items-center gap-1.5 rounded-md border border-espresso-700 bg-espresso-850 px-3 py-1.5 text-xs font-medium text-cream transition-colors hover:border-ochre/60 hover:bg-espresso-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex items-center justify-center rounded-md border border-espresso-700 bg-espresso-850 p-1.5 text-sand transition-colors hover:border-ochre/60 hover:text-cream"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Inline Settings Bar */}
      {settingsOpen && (
        <div className="flex flex-col gap-4 rounded-lg border border-espresso-700 bg-espresso-900 p-4 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-muted">Palette</span>
              <div className="flex items-center gap-1 rounded-md bg-espresso-950 p-0.5">
                {WARM_PALETTES.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => onPaletteChange(idx)}
                    className={`rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                      paletteIndex === idx
                        ? 'bg-espresso-800 text-gold'
                        : 'text-sand hover:text-cream'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-muted">Difficulty</span>
              <div className="flex items-center gap-1 rounded-md bg-espresso-950 p-0.5">
                {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                      difficulty === d
                        ? 'bg-espresso-800 text-tangerine'
                        : 'text-sand hover:text-cream'
                    }`}
                  >
                    {DIFFICULTY_SCALE[d].label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setScanlines((prev) => !prev)}
              className={`rounded-md border px-3 py-1.5 font-medium transition-colors whitespace-nowrap ${
                scanlines
                  ? 'border-gold/50 bg-espresso-800 text-gold'
                  : 'border-espresso-700 bg-espresso-950 text-sand'
              }`}
            >
              CRT Scanlines: {scanlines ? 'On' : 'Off'}
            </button>

            <label className="flex items-center gap-2 text-muted">
              Volume
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  if (val > 0 && muted) setMuted(false);
                }}
                className="w-20 accent-[#EE7A36]"
              />
            </label>
          </div>

          <button
            onClick={() => setSettingsOpen(false)}
            aria-label="Close settings"
            className="self-end text-muted transition-colors hover:text-cream sm:self-auto"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Canvas Container */}
      <div className="relative overflow-hidden rounded-lg border border-espresso-700 bg-espresso-900">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={(e) => {
            simRef.current.pointerFire = true;
            handlePointerMove(e);
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={() => {
            simRef.current.pointerFire = false;
          }}
          onPointerLeave={() => {
            simRef.current.pointerFire = false;
          }}
          className="pixelated block aspect-[640/440] w-full select-none touch-none"
        />

        {gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-espresso-950/78 px-6 text-center backdrop-blur-[2px]">
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-3xl font-bold tracking-tight text-gold sm:text-4xl">
                Solar Invaders
              </h2>
              <p className="max-w-md text-sm text-sand">
                {activePalette.name} palette · {DIFFICULTY_SCALE[difficulty].label} mode · Screen shake, hit particles, and power-ups active.
              </p>
            </div>
            <button
              onClick={startNewGame}
              className="rounded-md bg-tangerine px-6 py-2.5 text-sm font-semibold text-espresso-950 transition-colors hover:bg-gold whitespace-nowrap"
            >
              Start Game
            </button>
            <p className="text-xs text-muted">
              A/D or Arrows to move · Space to fire · Tab palette · C scanlines
            </p>
          </div>
        )}

        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-espresso-950/75 px-6 text-center">
            <h2 className="font-display text-3xl font-bold text-cream">Paused</h2>
            <p className="text-xs text-sand">
              {activePalette.name} · {DIFFICULTY_SCALE[difficulty].label} · Scanlines {scanlines ? 'On' : 'Off'}
            </p>
            <button
              onClick={togglePause}
              className="rounded-md bg-tangerine px-5 py-2 text-sm font-semibold text-espresso-950 transition-colors hover:bg-gold"
            >
              Resume Game
            </button>
          </div>
        )}

        {gameState === 'ROUND_SUMMARY' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-espresso-950/65 px-6 text-center">
            <h2 className="font-display text-3xl font-bold text-gold">Wave {wave} Cleared</h2>
            <p className="text-sm text-cream">Next formation incoming...</p>
          </div>
        )}

        {gameState === 'GAME_OVER' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-espresso-950/82 px-6 text-center">
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-3xl font-bold text-coral">Game Over</h2>
              <p className="font-mono text-sm text-cream tabular-nums">
                Final Score {String(score).padStart(5, '0')} · Wave {wave}
              </p>
            </div>
            <button
              onClick={startNewGame}
              className="rounded-md bg-tangerine px-6 py-2.5 text-sm font-semibold text-espresso-950 transition-colors hover:bg-gold"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Crisp On-Screen Touch Controls */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Move Left"
            onPointerDown={() => {
              retroAudio.unlock();
              simRef.current.touchLeft = true;
            }}
            onPointerUp={() => {
              simRef.current.touchLeft = false;
            }}
            onPointerLeave={() => {
              simRef.current.touchLeft = false;
            }}
            onPointerCancel={() => {
              simRef.current.touchLeft = false;
            }}
            className="flex h-12 w-14 select-none items-center justify-center rounded-md border border-espresso-700 bg-espresso-900 text-cream transition-colors active:border-gold active:bg-espresso-800 touch-none"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Move Right"
            onPointerDown={() => {
              retroAudio.unlock();
              simRef.current.touchRight = true;
            }}
            onPointerUp={() => {
              simRef.current.touchRight = false;
            }}
            onPointerLeave={() => {
              simRef.current.touchRight = false;
            }}
            onPointerCancel={() => {
              simRef.current.touchRight = false;
            }}
            className="flex h-12 w-14 select-none items-center justify-center rounded-md border border-espresso-700 bg-espresso-900 text-cream transition-colors active:border-gold active:bg-espresso-800 touch-none"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <span className="hidden text-xs text-muted md:inline">
          Esc/P pause · Tab palette · C scanlines · M mute
        </span>

        <button
          type="button"
          aria-label="Fire"
          onPointerDown={() => {
            retroAudio.unlock();
            if (stateRef.current === 'TITLE_MENU' || stateRef.current === 'GAME_OVER') {
              startNewGame();
            }
            simRef.current.touchFire = true;
          }}
          onPointerUp={() => {
            simRef.current.touchFire = false;
          }}
          onPointerLeave={() => {
            simRef.current.touchFire = false;
          }}
          onPointerCancel={() => {
            simRef.current.touchFire = false;
          }}
          className="flex h-12 select-none items-center gap-2 rounded-md border border-tangerine/70 bg-tangerine/20 px-6 text-xs font-semibold text-cream transition-colors active:bg-tangerine active:text-espresso-950 touch-none"
        >
          <Crosshair className="h-4 w-4" />
          Fire
        </button>
      </div>
    </div>
  );
}
