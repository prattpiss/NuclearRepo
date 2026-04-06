import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ParameterSlider } from '../../components/ParameterSlider';
import { KaTeX } from '../../components/KaTeX';
import { useAppStore } from '../../store/useAppStore';
import { ArrowLeft, Info } from 'lucide-react';
import type { SimulationParameter } from '../../types';

const parameters: SimulationParameter[] = [
  { id: 'n', name: 'Quantum Number', nameDe: 'Quantenzahl n', symbol: 'n', unit: '', min: 1, max: 8, default: 1, step: 1, description: 'Hauptquantenzahl (Energieniveau)' },
  { id: 'L', name: 'Box Width', nameDe: 'Kastenbreite L', symbol: 'L', unit: 'nm', min: 0.1, max: 2, default: 1, step: 0.1, description: 'Breite des Potentialkastens' },
  { id: 'mass', name: 'Particle Mass', nameDe: 'Teilchenmasse', symbol: 'm', unit: 'mₑ', min: 0.1, max: 5, default: 1, step: 0.1, description: 'Masse in Einheiten der Elektronenmasse' },
];

const COLORS = ['#1a73e8', '#e8453c', '#34a853', '#f9a825', '#7c4dff', '#ff6d00', '#00bcd4', '#e91e63'];

export function ParticleInBoxSim() {
  const [params, setParams] = useState<Record<string, number>>({ n: 1, L: 1, mass: 1 });
  const [showLevels, setShowLevels] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const useSimulation = useAppStore((s) => s.useSimulation);

  useEffect(() => { useSimulation('particle-in-box'); }, [useSimulation]);

  // Physics constants (natural units: ℏ²/(2mₑ) in eV·nm²)
  const hbar2_over_2me = 0.0381; // eV·nm²  (ℏ² / 2mₑ)

  const energy = (level: number) =>
    (level * level * Math.PI * Math.PI * hbar2_over_2me) / (params.mass * params.L * params.L);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;

    // Clear
    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 60, r: 20, t: 20, b: 40 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    // Potential walls
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ph);
    ctx.lineTo(pad.l + pw, pad.t + ph);
    ctx.lineTo(pad.l + pw, pad.t);
    ctx.stroke();

    // Max energy determines scale
    const maxN = Math.max(params.n, 4);
    const Emax = energy(maxN) * 1.2;

    // Draw energy levels
    if (showLevels) {
      for (let lvl = 1; lvl <= maxN; lvl++) {
        const En = energy(lvl);
        const y = pad.t + ph - (En / Emax) * ph;
        ctx.strokeStyle = lvl === params.n ? COLORS[0] : '#334155';
        ctx.lineWidth = lvl === params.n ? 2 : 1;
        ctx.setLineDash(lvl === params.n ? [] : [4, 4]);
        ctx.beginPath();
        ctx.moveTo(pad.l, y);
        ctx.lineTo(pad.l + pw, y);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = lvl === params.n ? '#ffffff' : '#64748b';
        ctx.font = '12px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`n=${lvl} (${En.toFixed(2)} eV)`, pad.l - 5, y + 4);
      }
    }

    // Draw wavefunction ψ_n(x) for selected n
    const nVal = params.n;
    const amp = ph * 0.2; // amplitude scale
    const En = energy(nVal);
    const yCenter = pad.t + ph - (En / Emax) * ph;

    ctx.strokeStyle = COLORS[(nVal - 1) % COLORS.length];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const steps = 300;
    for (let i = 0; i <= steps; i++) {
      const xFrac = i / steps;
      const psi = Math.sin(nVal * Math.PI * xFrac);
      const x = pad.l + xFrac * pw;
      const y = yCenter - psi * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw |ψ|² (probability density) with fill
    ctx.fillStyle = COLORS[(nVal - 1) % COLORS.length] + '30';
    ctx.strokeStyle = COLORS[(nVal - 1) % COLORS.length] + '80';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.l, yCenter);
    for (let i = 0; i <= steps; i++) {
      const xFrac = i / steps;
      const psi2 = Math.sin(nVal * Math.PI * xFrac) ** 2;
      const x = pad.l + xFrac * pw;
      const y = yCenter - psi2 * amp * 0.8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(pad.l + pw, yCenter);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('x / L', pad.l + pw / 2, h - 10);
    ctx.fillText('0', pad.l, h - 10);
    ctx.fillText('L', pad.l + pw, h - 10);

    // Legend
    ctx.fillStyle = COLORS[(nVal - 1) % COLORS.length];
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`ψ${nVal}(x) — solid line`, pad.l + 10, pad.t + 15);
    ctx.fillText(`|ψ${nVal}|² — filled area`, pad.l + 10, pad.t + 32);
  }, [params, showLevels, energy]);

  useEffect(() => { drawCanvas(); }, [drawCanvas]);
  useEffect(() => {
    const handleResize = () => drawCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawCanvas]);

  const updateParam = (id: string, value: number) =>
    setParams((p) => ({ ...p, [id]: id === 'n' ? Math.round(value) : value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/simulations" className="p-2 rounded-lg bg-bg-card hover:bg-bg-secondary transition">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Teilchen im Kasten</h1>
          <p className="text-text-muted text-sm">Unendlicher Potentialkasten – Wellenfunktionen & Energieniveaus</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Canvas */}
        <div className="lg:col-span-2 bg-bg-card rounded-xl p-4 border border-border-primary">
          <canvas ref={canvasRef} className="w-full" style={{ height: '420px' }} />
          <div className="flex justify-between mt-3">
            <label className="flex items-center gap-2 text-sm text-text-muted">
              <input type="checkbox" checked={showLevels} onChange={(e) => setShowLevels(e.target.checked)}
                className="rounded border-border-primary" />
              Energieniveaus anzeigen
            </label>
            <div className="text-sm text-text-muted">
              E<sub>{params.n}</sub> = <span className="text-white font-mono">{energy(params.n).toFixed(4)} eV</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div className="bg-bg-card rounded-xl p-4 border border-border-primary">
            <h3 className="text-lg font-semibold text-white mb-4">Parameter</h3>
            {parameters.map((p) => (
              <ParameterSlider key={p.id} param={p} value={params[p.id]} onChange={(v) => updateParam(p.id, v)} />
            ))}
          </div>

          <div className="bg-bg-card rounded-xl p-4 border border-border-primary">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">Formeln</h3>
              <button onClick={() => setShowInfo(!showInfo)} className="p-1.5 rounded-lg hover:bg-bg-secondary transition">
                <Info size={18} className="text-text-muted" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-bg-primary rounded-lg">
                <div className="text-xs text-text-muted mb-1">Wellenfunktion</div>
                <KaTeX math="\\psi_n(x) = \\sqrt{\\frac{2}{L}} \\sin\\left(\\frac{n\\pi x}{L}\\right)" display />
              </div>
              <div className="p-3 bg-bg-primary rounded-lg">
                <div className="text-xs text-text-muted mb-1">Energie</div>
                <KaTeX math="E_n = \\frac{n^2 \\pi^2 \\hbar^2}{2mL^2}" display />
              </div>
              <div className="p-3 bg-bg-primary rounded-lg text-center text-white font-mono text-lg">
                E<sub>{params.n}</sub> = {energy(params.n).toFixed(4)} eV
              </div>
            </div>
          </div>

          {showInfo && (
            <div className="bg-bg-card rounded-xl p-4 border border-nuc-blue/30">
              <h4 className="text-white font-semibold mb-2">Erklärung</h4>
              <p className="text-sm text-text-muted leading-relaxed">
                Das <strong className="text-white">Teilchen im unendlichen Potentialkasten</strong> ist das einfachste
                Quantensystem. Die Wellenfunktion muss an den Wänden verschwinden (Randbedingungen), wodurch nur
                diskrete stehende Wellen möglich sind. Die Energieniveaus skalieren mit n² – der Abstand zwischen
                benachbarten Niveaus wächst also linear.
              </p>
              <p className="text-sm text-text-muted leading-relaxed mt-2">
                <strong className="text-white">Beobachte:</strong> Erhöhe n und beobachte, wie mehr Knoten in der
                Wellenfunktion erscheinen. Vergrößere L – die Energieniveaus rücken zusammen (makroskopischer Grenzfall).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
