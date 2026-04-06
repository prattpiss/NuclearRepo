import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ParameterSlider } from '../../components/ParameterSlider';
import { KaTeX } from '../../components/KaTeX';
import { useAppStore } from '../../store/useAppStore';
import { ArrowLeft, Info } from 'lucide-react';
import type { SimulationParameter } from '../../types';

const parameters: SimulationParameter[] = [
  { id: 'E', name: 'Particle Energy', nameDe: 'Teilchenenergie E', symbol: 'E', unit: 'eV', min: 0.5, max: 15, default: 5, step: 0.5, description: 'Kinetische Energie des einfallenden Teilchens' },
  { id: 'V0', name: 'Barrier Height', nameDe: 'Barrierenhöhe V₀', symbol: 'V_0', unit: 'eV', min: 1, max: 20, default: 10, step: 0.5, description: 'Potential der Barriere' },
  { id: 'a', name: 'Barrier Width', nameDe: 'Barrierenbreite a', symbol: 'a', unit: 'nm', min: 0.05, max: 1, default: 0.3, step: 0.05, description: 'Breite der Potentialbarriere' },
];

export function TunnelingEffectSim() {
  const [params, setParams] = useState<Record<string, number>>({ E: 5, V0: 10, a: 0.3 });
  const [showInfo, setShowInfo] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const useSimulation = useAppStore((s) => s.useSimulation);

  useEffect(() => { useSimulation('tunneling-effect'); }, [useSimulation]);

  // Constants
  const hbar = 1.0546e-34; // J·s
  const me = 9.109e-31;    // kg
  const eV = 1.602e-19;    // J

  const transmissionCoeff = useCallback(() => {
    const E = params.E;
    const V0 = params.V0;
    const a = params.a * 1e-9; // nm → m

    if (E >= V0) {
      // Classically allowed – oscillating transmission
      const k2 = Math.sqrt(2 * me * (E - V0) * eV) / hbar;
      const sin2 = Math.sin(k2 * a) ** 2;
      return 1 / (1 + (V0 * V0 * sin2) / (4 * E * (E - V0)));
    } else {
      const kappa = Math.sqrt(2 * me * (V0 - E) * eV) / hbar;
      const sinh2 = Math.sinh(kappa * a) ** 2;
      return 1 / (1 + (V0 * V0 * sinh2) / (4 * E * (V0 - E)));
    }
  }, [params]);

  const T = transmissionCoeff();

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

    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 50, r: 30, t: 30, b: 40 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    // X axis represents position
    const barrierStart = 0.35;
    const barrierEnd = 0.65;
    const barrierX1 = pad.l + barrierStart * pw;
    const barrierX2 = pad.l + barrierEnd * pw;

    // Y axis: potential/energy scale
    const Vmax = Math.max(params.V0, params.E) * 1.3;
    const toY = (v: number) => pad.t + ph - (v / Vmax) * ph;

    // Draw potential barrier (filled)
    ctx.fillStyle = '#7c4dff20';
    ctx.strokeStyle = '#7c4dff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad.l, toY(0));
    ctx.lineTo(barrierX1, toY(0));
    ctx.lineTo(barrierX1, toY(params.V0));
    ctx.lineTo(barrierX2, toY(params.V0));
    ctx.lineTo(barrierX2, toY(0));
    ctx.lineTo(pad.l + pw, toY(0));
    ctx.lineTo(pad.l + pw, toY(0));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(barrierX1, toY(0));
    ctx.lineTo(barrierX1, toY(params.V0));
    ctx.lineTo(barrierX2, toY(params.V0));
    ctx.lineTo(barrierX2, toY(0));
    ctx.closePath();
    ctx.fill();

    // Energy level line
    const Ey = toY(params.E);
    ctx.strokeStyle = '#e8453c';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.l, Ey);
    ctx.lineTo(pad.l + pw, Ey);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#e8453c';
    ctx.font = '13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`E = ${params.E.toFixed(1)} eV`, pad.l - 5, Ey + 4);

    // V₀ label
    ctx.fillStyle = '#7c4dff';
    ctx.textAlign = 'center';
    ctx.fillText(`V₀ = ${params.V0.toFixed(1)} eV`, (barrierX1 + barrierX2) / 2, toY(params.V0) - 8);

    // Draw wavefunctions
    const k1 = (2 * Math.PI) / (pw * 0.08); // visual wavenumber for incident
    const steps = 300;

    // Incident wave (left of barrier)
    ctx.strokeStyle = '#1a73e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= steps * barrierStart; i++) {
      const xFrac = i / steps;
      const x = pad.l + xFrac * pw;
      const amp = 30;
      const psi = amp * Math.sin(k1 * xFrac * pw);
      const y = Ey - psi;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Inside barrier (exponential decay or oscillatory)
    if (params.E < params.V0) {
      const kappa_vis = 3 / ((barrierEnd - barrierStart) * pw); // visual decay
      ctx.strokeStyle = '#f9a825';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= steps * (barrierEnd - barrierStart); i++) {
        const localFrac = i / (steps * (barrierEnd - barrierStart));
        const xFrac = barrierStart + localFrac * (barrierEnd - barrierStart);
        const x = pad.l + xFrac * pw;
        const amp = 30 * Math.exp(-kappa_vis * localFrac * (barrierEnd - barrierStart) * pw);
        const psi = amp * Math.sin(k1 * xFrac * pw);
        const y = Ey - psi;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Transmitted wave (right of barrier)
    const tAmp = 30 * Math.sqrt(T);
    ctx.strokeStyle = '#34a853';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= steps * (1 - barrierEnd); i++) {
      const localFrac = i / (steps * (1 - barrierEnd));
      const xFrac = barrierEnd + localFrac * (1 - barrierEnd);
      const x = pad.l + xFrac * pw;
      const psi = tAmp * Math.sin(k1 * xFrac * pw);
      const y = Ey - psi;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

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
    ctx.fillText('Position x', pad.l + pw / 2, h - 10);

    // Legend
    const legend = [
      { color: '#1a73e8', label: 'Einfallende Welle' },
      { color: '#f9a825', label: 'In Barriere' },
      { color: '#34a853', label: `Transmittiert (T=${(T * 100).toFixed(2)}%)` },
    ];
    legend.forEach((item, i) => {
      const lx = pad.l + 10;
      const ly = pad.t + 15 + i * 18;
      ctx.fillStyle = item.color;
      ctx.fillRect(lx, ly - 5, 14, 3);
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, lx + 20, ly);
    });
  }, [params, T]);

  useEffect(() => { drawCanvas(); }, [drawCanvas]);
  useEffect(() => {
    const handleResize = () => drawCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawCanvas]);

  const updateParam = (id: string, value: number) =>
    setParams((p) => ({ ...p, [id]: value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/simulations" className="p-2 rounded-lg bg-bg-card hover:bg-bg-secondary transition">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Quantenmechanisches Tunneln</h1>
          <p className="text-text-muted text-sm">Transmission durch eine rechteckige Potentialbarriere</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-bg-card rounded-xl p-4 border border-border-primary">
          <canvas ref={canvasRef} className="w-full" style={{ height: '420px' }} />
          <div className="flex justify-between mt-3 text-sm">
            <span className="text-text-muted">
              Verhältnis E/V₀ = <span className="text-white font-mono">{(params.E / params.V0).toFixed(2)}</span>
            </span>
            <span className={T > 0.5 ? 'text-nuc-green font-bold' : T > 0.01 ? 'text-yellow-400' : 'text-nuc-red'}>
              T = {(T * 100).toFixed(4)}%
            </span>
          </div>
        </div>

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
                <div className="text-xs text-text-muted mb-1">Transmissionskoeffizient (E &lt; V₀)</div>
                <KaTeX math="T = \\frac{1}{1 + \\frac{V_0^2 \\sinh^2(\\kappa a)}{4E(V_0-E)}}" display />
              </div>
              <div className="p-3 bg-bg-primary rounded-lg">
                <div className="text-xs text-text-muted mb-1">Abklingkonstante</div>
                <KaTeX math="\\kappa = \\frac{\\sqrt{2m(V_0-E)}}{\\hbar}" display />
              </div>
              <div className="p-3 bg-bg-primary rounded-lg text-center">
                <span className={`font-mono text-lg ${T > 0.01 ? 'text-nuc-green' : 'text-nuc-red'}`}>
                  T = {T < 0.0001 ? T.toExponential(3) : (T * 100).toFixed(4) + '%'}
                </span>
              </div>
            </div>
          </div>

          {showInfo && (
            <div className="bg-bg-card rounded-xl p-4 border border-nuc-blue/30">
              <h4 className="text-white font-semibold mb-2">Erklärung</h4>
              <p className="text-sm text-text-muted leading-relaxed">
                Beim <strong className="text-white">quantenmechanischen Tunneln</strong> durchdringt ein Teilchen
                eine Potentialbarriere, obwohl seine Energie E kleiner als die Barrierenhöhe V₀ ist – klassisch unmöglich!
              </p>
              <p className="text-sm text-text-muted leading-relaxed mt-2">
                Die Wellenfunktion klingt exponentiell in der Barriere ab, verschwindet aber nicht vollständig.
                Die Transmissionswahrscheinlichkeit hängt exponentiell von Barrierenbreite und √(V₀ − E) ab.
              </p>
              <p className="text-sm text-text-muted leading-relaxed mt-2">
                <strong className="text-white">Anwendungen:</strong> Alpha-Zerfall, Rastertunnelmikroskop,
                Tunneldioden, Josephson-Effekt in Supraleitern.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
