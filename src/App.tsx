import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { GameCanvas } from './components/GameCanvas';
import { UnityProjectBrowser } from './components/UnityProjectBrowser';
import {
  drawSprite,
  SPRITE_GRIDS,
  SPRITE_META,
  WARM_PALETTES,
  type SpriteName,
  type WarmPalette,
} from './game/sprites';
import { downloadUnityProjectZip } from './utils/unityFiles';

type Tab = 'play' | 'files' | 'sprites' | 'setup';

function SpriteTile({
  name,
  label,
  size,
  role,
  palette,
}: {
  name: SpriteName;
  label: string;
  size: string;
  role: string;
  palette: WarmPalette;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const grid = SPRITE_GRIDS[name];
    const scale = 4;
    const w = grid[0].length * scale;
    const h = grid.length * scale;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    drawSprite(ctx, name, 0, 0, scale, 1, palette.colors);
  }, [name, palette]);

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-espresso-700 bg-espresso-900 p-5 text-center">
      <div className="flex h-16 items-center justify-center">
        <canvas ref={ref} className="pixelated max-h-14 w-auto" />
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-cream">{label}</span>
        <span className="text-xs text-muted">
          {size} · {role}
        </span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('play');
  const [downloading, setDownloading] = useState(false);
  const [paletteIndex, setPaletteIndex] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('solar_invaders_web_settings');
      if (raw) {
        const parsed = JSON.parse(raw) as { paletteIndex?: number };
        if (typeof parsed.paletteIndex === 'number' && Number.isFinite(parsed.paletteIndex)) {
          return Math.abs(Math.floor(parsed.paletteIndex)) % WARM_PALETTES.length;
        }
      }
    } catch {
      // ignore storage errors
    }
    return 0;
  });

  const activePalette = WARM_PALETTES[paletteIndex] || WARM_PALETTES[0];

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadUnityProjectZip();
    } finally {
      setDownloading(false);
    }
  };

  const swatchEntries = [
    { name: 'Sky', hex: activePalette.sky },
    { name: 'Cream', hex: activePalette.colors.C },
    { name: 'Accent', hex: activePalette.colors.G },
    { name: 'Primary', hex: activePalette.colors.O },
    { name: 'Threat', hex: activePalette.colors.R },
    { name: 'UFO', hex: activePalette.colors.M },
    { name: 'Shield', hex: activePalette.colors.B },
  ];

  return (
    <div className="min-h-screen bg-espresso-950 text-cream">
      {/* Three-zone top navigation bar */}
      <header className="sticky top-0 z-20 border-b border-espresso-800 bg-espresso-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <button
            onClick={() => setActiveTab('play')}
            className="font-display text-lg font-bold tracking-tight text-cream whitespace-nowrap shrink-0"
          >
            Solar Invaders
          </button>

          <nav className="hidden items-center gap-6 text-sm font-medium sm:flex">
            {(
              [
                ['play', 'Preview'],
                ['files', 'Unity Files'],
                ['sprites', 'Sprites'],
                ['setup', 'Setup'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`border-b-2 pb-0.5 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === id
                    ? 'border-tangerine text-cream'
                    : 'border-transparent text-muted hover:text-cream'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <button
            onClick={handleDownloadZip}
            disabled={downloading}
            className="flex items-center gap-2 rounded-md bg-tangerine px-4 py-2 text-xs font-semibold text-espresso-950 transition-colors hover:bg-gold disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? 'Packing...' : 'Download Zip'}
          </button>
        </div>

        {/* Mobile navigation */}
        <div className="flex items-center gap-4 overflow-x-auto border-t border-espresso-800 px-6 py-2 text-xs sm:hidden">
          {(
            [
              ['play', 'Preview'],
              ['files', 'Unity Files'],
              ['sprites', 'Sprites'],
              ['setup', 'Setup'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`whitespace-nowrap shrink-0 font-medium ${
                activeTab === id ? 'text-gold' : 'text-muted'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Compact Intro */}
        <section className="mb-8 flex flex-col gap-2">
          <h1 className="font-display text-3xl font-bold tracking-tight text-cream sm:text-4xl [text-wrap:balance]">
            Warm retro pixel-art Space Invaders for Unity 2D
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-sand">
            Complete <span className="font-mono text-cream">UnityProject/</span> with power-ups, screen shake, pixel particles, switchable warm palettes, CRT scanlines, ScriptableObject configs, and mobile touch controls.
          </p>
        </section>

        {activeTab === 'play' && (
          <section className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
            <GameCanvas paletteIndex={paletteIndex} onPaletteChange={setPaletteIndex} />

            <aside className="flex flex-col gap-6 rounded-lg border border-espresso-700 bg-espresso-900 p-6">
              <div className="flex flex-col gap-2">
                <h2 className="font-display text-lg font-semibold text-cream">Included in UnityProject/</h2>
                <p className="text-sm leading-relaxed text-sand">
                  Push this repository to GitHub or download the ZIP, then open the <span className="font-mono text-cream">UnityProject</span> folder in Unity Hub.
                </p>
              </div>

              <div className="divide-y divide-espresso-800 border-t border-espresso-800 text-sm">
                <div className="flex justify-between py-2.5">
                  <span className="text-muted">Engine target</span>
                  <span className="font-mono text-cream">Unity 2022.3 / 6</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted">C# scripts</span>
                  <span className="font-mono text-cream tabular-nums">12 flat + 2 editor</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted">Configs</span>
                  <span className="text-cream">Palette &amp; Wave SOs</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted">Sprite assets</span>
                  <span className="font-mono text-cream tabular-nums">15 crisp PNGs</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted">Power-ups</span>
                  <span className="text-cream">Rapid · Shield · Life</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted">Settings</span>
                  <span className="text-cream">Audio · Difficulty · CRT</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveTab('files')}
                  className="rounded-md border border-espresso-700 bg-espresso-850 px-4 py-2 text-xs font-medium text-cream transition-colors hover:border-ochre/60 whitespace-nowrap"
                >
                  Browse Unity Files
                </button>
                <button
                  onClick={() => setActiveTab('setup')}
                  className="rounded-md border border-espresso-700 bg-espresso-850 px-4 py-2 text-xs font-medium text-cream transition-colors hover:border-ochre/60 whitespace-nowrap"
                >
                  Setup Instructions
                </button>
              </div>
            </aside>
          </section>
        )}

        {activeTab === 'files' && <UnityProjectBrowser />}

        {activeTab === 'sprites' && (
          <section className="flex flex-col gap-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-espresso-800 pb-4">
              <p className="text-sm text-sand">
                Preview all 15 crisp pixel-art sprites across each warm palette.
              </p>
              <div className="flex items-center gap-1 rounded-md bg-espresso-900 p-1">
                {WARM_PALETTES.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => setPaletteIndex(idx)}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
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

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {SPRITE_META.map((sprite) => (
                <SpriteTile key={sprite.name} {...sprite} palette={activePalette} />
              ))}
            </div>

            <div className="flex flex-col gap-4 border-t border-espresso-800 pt-8">
              <h2 className="font-display text-xl font-semibold text-cream">
                {activePalette.name} Palette
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {swatchEntries.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="overflow-hidden rounded-md border border-espresso-700 bg-espresso-900"
                  >
                    <div className="h-12 w-full" style={{ backgroundColor: swatch.hex }} />
                    <div className="p-2.5">
                      <p className="text-xs font-medium text-cream">{swatch.name}</p>
                      <p className="font-mono text-xs text-muted">{swatch.hex}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'setup' && (
          <section className="grid gap-6 md:grid-cols-3">
            <div className="flex flex-col gap-3 rounded-lg border border-espresso-700 bg-espresso-900 p-6">
              <span className="font-mono text-xs text-gold">01</span>
              <h2 className="font-display text-lg font-semibold text-cream">Clone or Download</h2>
              <p className="text-sm leading-relaxed text-sand">
                Use the GitHub panel to push this repository and clone it locally, or click Download Zip above and extract it.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-espresso-700 bg-espresso-900 p-6">
              <span className="font-mono text-xs text-gold">02</span>
              <h2 className="font-display text-lg font-semibold text-cream">Open in Unity Hub</h2>
              <p className="text-sm leading-relaxed text-sand">
                In Unity Hub, choose Add project from disk and select <span className="font-mono text-cream">UnityProject</span>. All 15 PNG sprites auto-import with Point filtering.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-espresso-700 bg-espresso-900 p-6">
              <span className="font-mono text-xs text-gold">03</span>
              <h2 className="font-display text-lg font-semibold text-cream">Build the Scene</h2>
              <p className="text-sm leading-relaxed text-sand">
                Click <span className="font-medium text-cream">Solar Invaders &gt; Build Playable Scene</span> to generate the <span className="font-mono text-cream">PaletteConfig</span> and <span className="font-mono text-cream">WaveConfig</span> assets, CRT scanlines, power-ups, and scene, then press Play.
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
