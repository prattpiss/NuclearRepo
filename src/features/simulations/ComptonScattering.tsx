import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ParameterSlider } from '../../components/ParameterSlider';
import { KaTeX } from '../../components/KaTeX';
import { useAppStore } from '../../store/useAppStore';
import { ArrowLeft, Info } from 'lucide-react';
import type { SimulationParameter } from '../../types';

const parameters: SimulationParameter[] = [
  { id: 'Egamma', name: 'Photon Energy', nameDe: 'Photonenenergie Eγ', symbol: 'E_\\gamma', unit: 'keV', min: 50, max: 5000, default: 662, step: 10, description: 'Energie des einfallenden Photons (662 keV = Cs-137)' },
];

const MEC2 = 511; // keV, electron rest energy

export function ComptonScatteringSim() {
  const [params, setParams] = useState<Record<string, number>>({ Egamma: 662 });
  const [hoverAngle, setHoverAngle] = useState<number | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const polarRef = useRef<HTMLCanvasElement>(null);
  const useSimulation = useAppStore((s) => s.useSimulation);

  useEffect(() => { useSimulation('compton-scattering'); }, [useSimulation]);

  const Egamma = params.Egamma;
  const alpha = Egamma / MEC2;

  const scatteredEnergy = (theta: number) =>
    Egamma / (1 + alpha * (1 - Math.cos(theta)));

  const electronEnergy = (theta: number) =>
    Egamma - scatteredEnergy(theta);

  // Klein-Nishina differential cross section (relative)
  const kleinNishina = (theta: number) => {
    const ratio = scatteredEnergy(theta) / Egamma;
    return 0.5 * ratio * ratio * (ratio + 1 / ratio - Math.sin(theta) ** 2);
  };

  // Draw energy vs angle plot
  const drawEnergyPlot = useCallback(() => {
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

    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 60, r: 20, t: 25, b: 40 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    const toX = (theta: number) => pad.l + (theta / Math.PI) * pw;
    const toY = (E: number) => pad.t + ph - (E / (Egamma * 1.05)) * ph;

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let deg = 0; deg <= 180; deg += 30) {
      const x = toX((deg / 180) * Math.PI);
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + ph); ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${deg}°`, x, h - 10);
    }

    // Scattered photon energy
    ctx.strokeStyle = '#1a73e8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const theta = (i / 300) * Math.PI;
      const x = toX(theta);
      const y = toY(scatteredEnergy(theta));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Electron recoil energy
    ctx.strokeStyle = '#e8453c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const theta = (i / 300) * Math.PI;
      const x = toX(theta);
      const y = toY(electronEnergy(theta));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Compton edge marker
    const comptonEdge = electronEnergy(Math.PI);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#f9a825';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, toY(comptonEdge));
    ctx.lineTo(pad.l + pw, toY(comptonEdge));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f9a825';
    ctx.font = '11px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`Compton-Kante: ${comptonEdge.toFixed(1)} keV`, pad.l + pw - 5, toY(comptonEdge) - 5);

    // Hover indicator
    if (hoverAngle !== null) {
      const x = toX(hoverAngle);
      ctx.strokeStyle = '#ffffff40';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
      ctx.stroke();

      const Esc = scatteredEnergy(hoverAngle);
      const Ee = electronEnergy(hoverAngle);
      ctx.fillStyle = '#1a73e8';
      ctx.beginPath();
      ctx.arc(x, toY(Esc), 4, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = '#e8453c';
      ctx.beginPath();
      ctx.arc(x, toY(Ee), 4, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`θ = ${(hoverAngle * 180 / Math.PI).toFixed(1)}°`, x + 8, pad.t + 20);
      ctx.fillStyle = '#1a73e8';
      ctx.fillText(`E'γ = ${Esc.toFixed(1)} keV`, x + 8, pad.t + 36);
      ctx.fillStyle = '#e8453c';
      ctx.fillText(`Eₑ = ${Ee.toFixed(1)} keV`, x + 8, pad.t + 52);
    }

    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ph);
    ctx.lineTo(pad.l + pw, pad.t + ph);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Streuwinkel θ', pad.l + pw / 2, h - 8);

    ctx.save();
    ctx.translate(15, pad.t + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Energie (keV)', 0, 0);
    ctx.restore();

    // Legend
    [{ c: '#1a73e8', t: "E'γ (gestreutes Photon)" }, { c: '#e8453c', t: 'Eₑ (Rückstoßelektron)' }].forEach((it, i) => {
      const lx = pad.l + 10;
      const ly = pad.t + 15 + i * 18;
      ctx.fillStyle = it.c;
      ctx.fillRect(lx, ly - 4, 16, 3);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(it.t, lx + 22, ly);
    });
  }, [params, hoverAngle, scatteredEnergy, electronEnergy, Egamma]);

  // Draw polar Klein-Nishina plot
  const drawPolarPlot = useCallback(() => {
    const canvas = polarRef.current;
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

    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) / 2 - 25;

    // Find max KN value for normalization
    let knMax = 0;
    for (let i = 0; i <= 360; i++) {
      const v = kleinNishina((i / 180) * Math.PI);
      if (v > knMax) knMax = v;
    }

    // Grid circles
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let r = 0.25; r <= 1; r += 0.25) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * maxR, 0, 2 * Math.PI);
      ctx.stroke();
    }
    // Axis lines
    ctx.beginPath();
    ctx.moveTo(cx - maxR, cy); ctx.lineTo(cx + maxR, cy);
    ctx.moveTo(cx, cy - maxR); ctx.lineTo(cx, cy + maxR);
    ctx.stroke();

    // Klein-Nishina curve
    ctx.strokeStyle = '#7c4dff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const theta = (i / 180) * Math.PI;
      const kn = kleinNishina(theta) / knMax;
      const r = kn * maxR;
      const x = cx + r * Math.cos(theta);
      const y = cy - r * Math.sin(theta);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Fill
    ctx.fillStyle = '#7c4dff15';
    ctx.fill();

    // Thomson limit for comparison (low energy)
    if (alpha > 0.3) {
      ctx.strokeStyle = '#34a85360';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 360; i++) {
        const theta = (i / 180) * Math.PI;
        const thomson = 0.5 * (1 + Math.cos(theta) ** 2);
        const r = (thomson / knMax) * maxR;
        const x = cx + r * Math.cos(theta);
        const y = cy - r * Math.sin(theta);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Arrow (photon direction)
    ctx.fillStyle = '#f9a825';
    ctx.beginPath();
    ctx.moveTo(cx - maxR - 10, cy);
    ctx.lineTo(cx - maxR + 5, cy - 5);
    ctx.lineTo(cx - maxR + 5, cy + 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f9a825';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('γ →', cx - maxR + 20, cy - 10);

    // Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Klein-Nishina', cx, 15);
    ctx.fillText(`α = E/mₑc² = ${alpha.toFixed(2)}`, cx, h - 8);
  }, [params, alpha, kleinNishina]);

  useEffect(() => { drawEnergyPlot(); drawPolarPlot(); }, [drawEnergyPlot, drawPolarPlot]);
  useEffect(() => {
    const handleResize = () => { drawEnergyPlot(); drawPolarPlot(); };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawEnergyPlot, drawPolarPlot]);

  const handleCanvasMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pad = 60;
    const pw = rect.width - pad - 20;
    const frac = (x - pad) / pw;
    if (frac >= 0 && frac <= 1) {
      setHoverAngle(frac * Math.PI);
    } else {
      setHoverAngle(null);
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/simulations" className="p-2 rounded-lg bg-bg-card hover:bg-bg-secondary transition">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Compton-Streuung</h1>
          <p className="text-text-muted text-sm">Energie-Winkelverteilung & Klein-Nishina-Wirkungsquerschnitt</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Energy plot */}
          <div className="bg-bg-card rounded-xl p-4 border border-border-primary">
            <canvas ref={canvasRef} className="w-full cursor-crosshair"
              style={{ height: '320px' }}
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => setHoverAngle(null)} />
          </div>
          {/* Polar plot */}
          <div className="bg-bg-card rounded-xl p-4 border border-border-primary">
            <canvas ref={polarRef} className="w-full" style={{ height: '280px' }} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-bg-card rounded-xl p-4 border border-border-primary">
            <h3 className="text-lg font-semibold text-white mb-4">Parameter</h3>
            {parameters.map((p) => (
              <ParameterSlider key={p.id} param={p} value={params[p.id]} onChange={(v) => setParams((prev) => ({ ...prev, [p.id]: v }))} />
            ))}
            <div className="mt-3 flex flex-wrap gap-2">
              {[{ label: 'Cs-137', value: 662 }, { label: 'Co-60', value: 1173 }, { label: 'Na-22', value: 511 }, { label: 'Am-241', value: 60 }].map((preset) => (
                <button key={preset.label} onClick={() => setParams({ Egamma: preset.value })}
                  className={`px-3 py-1 rounded-full text-xs border transition ${params.Egamma === preset.value ? 'bg-nuc-blue text-white border-nuc-blue' : 'border-border-primary text-text-muted hover:border-nuc-blue/50'}`}>
                  {preset.label} ({preset.value} keV)
                </button>
              ))}
            </div>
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
                <div className="text-xs text-text-muted mb-1">Gestreute Photonenenergie</div>
                <KaTeX math="E'_\\gamma = \\frac{E_\\gamma}{1+\\frac{E_\\gamma}{m_e c^2}(1-\\cos\\theta)}" display />
              </div>
              <div className="p-3 bg-bg-primary rounded-lg">
                <div className="text-xs text-text-muted mb-1">Compton-Kante (θ = 180°)</div>
                <KaTeX math="E_{e,\\max} = \\frac{2\\alpha^2}{1+2\\alpha} \\cdot m_e c^2" display />
              </div>
            </div>
          </div>

          <div className="bg-bg-card rounded-xl p-4 border border-border-primary">
            <h4 className="text-sm font-semibold text-white mb-2">Kennwerte</h4>
            <div className="space-y-1 text-sm font-mono">
              <div className="flex justify-between"><span className="text-text-muted">α = Eγ/mₑc²</span><span className="text-white">{alpha.toFixed(3)}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Compton-Kante</span><span className="text-white">{electronEnergy(Math.PI).toFixed(1)} keV</span></div>
              <div className="flex justify-between"><span className="text-text-muted">E'γ(180°)</span><span className="text-white">{scatteredEnergy(Math.PI).toFixed(1)} keV</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Δλ max</span><span className="text-white">{(2 * 0.002426).toFixed(6)} nm</span></div>
            </div>
          </div>

          {showInfo && (
            <div className="bg-bg-card rounded-xl p-4 border border-nuc-blue/30">
              <h4 className="text-white font-semibold mb-2">Erklärung</h4>
              <p className="text-sm text-text-muted leading-relaxed">
                Bei der <strong className="text-white">Compton-Streuung</strong> stößt ein Photon mit einem quasi-freien
                Elektron. Das Photon verliert Energie und ändert seine Richtung, das Elektron erhält kinetische Energie.
              </p>
              <p className="text-sm text-text-muted leading-relaxed mt-2">
                Die <strong className="text-white">Compton-Kante</strong> ist die maximale Elektronenenergie (bei θ = 180°,
                Rückstreuung). Die <strong className="text-white">Klein-Nishina-Formel</strong> beschreibt den
                differentiellen Wirkungsquerschnitt – bei hohen Energien (großes α) wird die Vorwärtsstreuung dominant.
              </p>
              <p className="text-sm text-text-muted leading-relaxed mt-2">
                <strong className="text-white">Bewege die Maus</strong> über den oberen Plot, um Energien bei jedem Winkel abzulesen.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
