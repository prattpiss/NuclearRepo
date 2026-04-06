import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ParameterSlider } from '../../components/ParameterSlider';
import { KaTeX } from '../../components/KaTeX';
import { useAppStore } from '../../store/useAppStore';
import { ArrowLeft, Info } from 'lucide-react';
import type { SimulationParameter } from '../../types';

const parameters: SimulationParameter[] = [
  { id: 'E0', name: 'Initial Energy', nameDe: 'Anfangsenergie E₀', symbol: 'E_0', unit: 'MeV', min: 50, max: 250, default: 150, step: 10, description: 'Kinetische Energie des Protons (Protonentherapie: 70-250 MeV)' },
  { id: 'z', name: 'Projectile Charge', nameDe: 'Ladungszahl z', symbol: 'z', unit: '', min: 1, max: 6, default: 1, step: 1, description: 'Ladung des Projektils (1=Proton, 2=He, 6=C)' },
  { id: 'material', name: 'Absorber Z', nameDe: 'Absorber-Ordnungszahl', symbol: 'Z', unit: '', min: 6, max: 82, default: 7, step: 1, description: 'Z des Absorbermaterials (7=N/Gewebe, 13=Al, 29=Cu, 82=Pb)' },
];

export function BraggPeakSim() {
  const [params, setParams] = useState<Record<string, number>>({ E0: 150, z: 1, material: 7 });
  const [showInfo, setShowInfo] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackSimulation = useAppStore((s) => s.trackSimulation);

  useEffect(() => { trackSimulation('bragg-peak'); }, [trackSimulation]);

  // Simplified Bragg curve model
  // Using CSDA range approximation: R ≈ (E₀/α)^p with empirical fits
  const computeCurve = useCallback(() => {
    const { E0, z, material } = params;
    // Empirical range: R ∝ E^1.75 / (z² · Z · ρ)   (simplified)
    const rho = material < 10 ? 1.0 : material < 25 ? 2.7 : material < 50 ? 8.96 : 11.35; // g/cm³ approx
    const rangeInCm = 0.0022 * Math.pow(E0, 1.75) / (z * z * rho * Math.pow(material / 7, 0.4));

    const numPoints = 500;
    const data: { x: number; dose: number }[] = [];
    let maxDose = 0;

    for (let i = 0; i <= numPoints; i++) {
      const depth = (i / numPoints) * rangeInCm * 1.15; // go slightly beyond range
      const frac = depth / rangeInCm;

      let dose;
      if (frac < 0.85) {
        // Plateau region: slow 1/√E rise
        dose = z * z * (1 + 0.8 * frac + 0.5 * frac * frac);
      } else if (frac < 1.0) {
        // Peak region: sharp rise
        const peakFrac = (frac - 0.85) / 0.15;
        const plateau = z * z * (1 + 0.8 * 0.85 + 0.5 * 0.85 * 0.85);
        const peakHeight = z * z * 4.5;
        dose = plateau + (peakHeight - plateau) * Math.pow(peakFrac, 1.8);
      } else {
        // Falloff (distal edge)
        const fallFrac = (frac - 1.0) / 0.05;
        const peakHeight = z * z * 4.5;
        dose = peakHeight * Math.exp(-fallFrac * fallFrac * 8);
      }

      if (dose > maxDose) maxDose = dose;
      data.push({ x: depth, dose });
    }

    return { data, maxDose, range: rangeInCm };
  }, [params]);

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

    const pad = { l: 55, r: 25, t: 25, b: 45 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    const { data, maxDose, range } = computeCurve();
    const xMax = range * 1.15;

    const toX = (depth: number) => pad.l + (depth / xMax) * pw;
    const toY = (dose: number) => pad.t + ph - (dose / (maxDose * 1.1)) * ph;

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 5; i++) {
      const y = pad.t + (i / 5) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + pw, y);
      ctx.stroke();
    }

    // Draw filled area under curve
    const gradient = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
    gradient.addColorStop(0, '#e8453c40');
    gradient.addColorStop(1, '#e8453c05');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(toX(data[0].x), toY(0));
    data.forEach((p) => ctx.lineTo(toX(p.x), toY(p.dose)));
    ctx.lineTo(toX(data[data.length - 1].x), toY(0));
    ctx.closePath();
    ctx.fill();

    // Draw Bragg curve
    ctx.strokeStyle = '#e8453c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    data.forEach((p, i) => {
      const x = toX(p.x);
      const y = toY(p.dose);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Mark Bragg peak
    const peakPoint = data.reduce((max, p) => (p.dose > max.dose ? p : max), data[0]);
    ctx.fillStyle = '#e8453c';
    ctx.beginPath();
    ctx.arc(toX(peakPoint.x), toY(peakPoint.dose), 5, 0, 2 * Math.PI);
    ctx.fill();

    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`Bragg-Peak`, toX(peakPoint.x), toY(peakPoint.dose) - 15);
    ctx.fillText(`d = ${peakPoint.x.toFixed(2)} cm`, toX(peakPoint.x), toY(peakPoint.dose) - 2);

    // Range marker
    ctx.strokeStyle = '#7c4dff';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(toX(range), pad.t);
    ctx.lineTo(toX(range), pad.t + ph);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#7c4dff';
    ctx.font = '11px sans-serif';
    ctx.fillText(`R = ${range.toFixed(2)} cm`, toX(range), pad.t + ph + 15);

    // Also draw a comparison: X-ray dose (exponential falloff)
    ctx.strokeStyle = '#1a73e880';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const xrayMu = 3 / xMax;
    for (let i = 0; i <= data.length; i++) {
      const depth = (i / data.length) * xMax;
      const dose = maxDose * 0.7 * Math.exp(-xrayMu * depth);
      const x = toX(depth);
      const y = toY(dose);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ph);
    ctx.lineTo(pad.l + pw, pad.t + ph);
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Tiefe im Gewebe (cm)', pad.l + pw / 2, h - 8);

    ctx.save();
    ctx.translate(15, pad.t + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Relative Dosis', 0, 0);
    ctx.restore();

    // Legend
    const legends = [
      { color: '#e8453c', dash: false, label: `Ionen (z=${params.z}, E₀=${params.E0} MeV)` },
      { color: '#1a73e880', dash: true, label: 'Photonen (Vergleich)' },
    ];
    legends.forEach((item, i) => {
      const lx = pad.l + pw - 200;
      const ly = pad.t + 20 + i * 18;
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2;
      ctx.setLineDash(item.dash ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 20, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, lx + 25, ly + 4);
    });
  }, [params, computeCurve]);

  useEffect(() => { drawCanvas(); }, [drawCanvas]);
  useEffect(() => {
    const handleResize = () => drawCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawCanvas]);

  const { range } = computeCurve();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/simulations" className="p-2 rounded-lg bg-bg-card hover:bg-bg-secondary transition">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Bragg-Peak</h1>
          <p className="text-text-muted text-sm">Energiedeposition geladener Teilchen in Materie</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-bg-card rounded-xl p-4 border border-border-primary">
          <canvas ref={canvasRef} className="w-full" style={{ height: '420px' }} />
          <div className="flex justify-between mt-3 text-sm text-text-muted">
            <span>Reichweite R ≈ <span className="text-white font-mono">{range.toFixed(2)} cm</span></span>
            <span>Material Z = {params.material} (≈{params.material === 7 ? 'Gewebe' : params.material === 13 ? 'Al' : params.material === 29 ? 'Cu' : params.material === 82 ? 'Pb' : 'Z=' + params.material})</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-bg-card rounded-xl p-4 border border-border-primary">
            <h3 className="text-lg font-semibold text-white mb-4">Parameter</h3>
            {parameters.map((p) => (
              <ParameterSlider key={p.id} param={p} value={params[p.id]} onChange={(v) => setParams((prev) => ({ ...prev, [p.id]: p.id === 'z' || p.id === 'material' ? Math.round(v) : v }))} />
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
                <div className="text-xs text-text-muted mb-1">Bethe-Bloch</div>
                <KaTeX math="-\frac{dE}{dx} \propto \frac{z^2 Z}{\beta^2}" display />
              </div>
              <div className="p-3 bg-bg-primary rounded-lg">
                <div className="text-xs text-text-muted mb-1">Reichweite</div>
                <KaTeX math="R = \int_0^{E_0}\left(-\frac{dE}{dx}\right)^{-1}dE" display />
              </div>
            </div>
          </div>

          {showInfo && (
            <div className="bg-bg-card rounded-xl p-4 border border-nuc-blue/30">
              <h4 className="text-white font-semibold mb-2">Erklärung</h4>
              <p className="text-sm text-text-muted leading-relaxed">
                Der <strong className="text-white">Bragg-Peak</strong> beschreibt das Maximum der Energiedeposition
                geladener Teilchen am Ende ihrer Reichweite. Da dE/dx ∝ 1/β² gilt, steigt die Ionisierung stark an,
                wenn das Teilchen langsamer wird.
              </p>
              <p className="text-sm text-text-muted leading-relaxed mt-2">
                <strong className="text-white">Vorteil gegenüber Photonen:</strong> Photonen (gestrichelte Linie) deponieren
                die meiste Energie an der Oberfläche und fallen exponentiell ab. Ionen hingegen schonen das Gewebe vor
                dem Tumor und deponieren die maximale Dosis im Zielvolumen – Grundlage der Protonentherapie und
                Schwerionentherapie (z.B. mit ¹²C).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
