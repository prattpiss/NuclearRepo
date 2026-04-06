import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ParameterSlider } from '../../components/ParameterSlider';
import { KaTeX } from '../../components/KaTeX';
import { useAppStore } from '../../store/useAppStore';
import { ArrowLeft, Play, Pause, RotateCcw, Info } from 'lucide-react';
import type { SimulationParameter } from '../../types';

const parameters: SimulationParameter[] = [
  { id: 'N0', name: 'Initial Nuclei', nameDe: 'Anfangskerne N₀', symbol: 'N_0', unit: '', min: 100, max: 10000, default: 1000, step: 100, description: 'Anzahl der Kerne zum Zeitpunkt t=0' },
  { id: 'halfLife', name: 'Half-Life', nameDe: 'Halbwertszeit t₁/₂', symbol: 't_{1/2}', unit: 's', min: 0.5, max: 30, default: 5, step: 0.5, description: 'Zeit, in der die Hälfte der Kerne zerfällt' },
  { id: 'duration', name: 'Duration', nameDe: 'Beobachtungsdauer', symbol: 'T', unit: 's', min: 10, max: 120, default: 40, step: 5, description: 'Gesamte Simulationsdauer' },
];

export function RadioactiveDecaySim() {
  const [params, setParams] = useState<Record<string, number>>({
    N0: 1000,
    halfLife: 5,
    duration: 40,
  });
  const [running, setRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const trackSimulation = useAppStore((s) => s.trackSimulation);

  useEffect(() => {
    trackSimulation('radioactive-decay');
  }, [trackSimulation]);

  const lambda = Math.LN2 / params.halfLife;
  const N = (t: number) => params.N0 * Math.exp(-lambda * t);
  const A = (t: number) => lambda * N(t);

  const drawPlot = useCallback((time: number) => {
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
    const pad = { top: 30, right: 20, bottom: 50, left: 65 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    // Clear
    ctx.fillStyle = '#1a1f2e';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = '#2d3548';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 5; i++) {
      const y = pad.top + (plotH * i) / 5;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 8; i++) {
      const x = pad.left + (plotW * i) / 8;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#5f6368';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Zeit t [s]', pad.left + plotW / 2, h - 8);
    ctx.save();
    ctx.translate(14, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('N(t) / A(t)', 0, 0);
    ctx.restore();

    // Tick labels
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i <= 8; i++) {
      const tVal = (params.duration * i) / 8;
      const x = pad.left + (plotW * i) / 8;
      ctx.fillText(tVal.toFixed(0), x, pad.top + plotH + 18);
    }
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const nVal = params.N0 * (1 - i / 5);
      const y = pad.top + (plotH * i) / 5;
      ctx.fillText(nVal.toFixed(0), pad.left - 8, y + 4);
    }

    // N(t) curve - full (dim)
    ctx.strokeStyle = '#1a73e844';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
      const t = (px / plotW) * params.duration;
      const nVal = N(t);
      const x = pad.left + px;
      const y = pad.top + plotH * (1 - nVal / params.N0);
      if (px === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // N(t) curve - animated portion
    const maxPx = (time / params.duration) * plotW;
    ctx.strokeStyle = '#1a73e8';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#1a73e8';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let px = 0; px <= Math.min(maxPx, plotW); px++) {
      const t = (px / plotW) * params.duration;
      const nVal = N(t);
      const x = pad.left + px;
      const y = pad.top + plotH * (1 - nVal / params.N0);
      if (px === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Activity curve (scaled)
    const A0 = A(0);
    ctx.strokeStyle = '#e8453c44';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
      const t = (px / plotW) * params.duration;
      const aVal = A(t);
      const x = pad.left + px;
      const y = pad.top + plotH * (1 - aVal / A0);
      if (px === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#e8453c';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#e8453c';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    for (let px = 0; px <= Math.min(maxPx, plotW); px++) {
      const t = (px / plotW) * params.duration;
      const aVal = A(t);
      const x = pad.left + px;
      const y = pad.top + plotH * (1 - aVal / A0);
      if (px === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Half-life markers
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = '#34a85366';
    ctx.lineWidth = 1;
    for (let n = 1; n * params.halfLife < params.duration; n++) {
      const tHL = n * params.halfLife;
      const x = pad.left + (tHL / params.duration) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
      ctx.fillStyle = '#34a853';
      ctx.font = '9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${n}×t½`, x, pad.top - 5);
    }
    ctx.setLineDash([]);

    // Current time marker
    if (time > 0 && time <= params.duration) {
      const curX = pad.left + (time / params.duration) * plotW;
      const nNow = N(time);
      const yNow = pad.top + plotH * (1 - nNow / params.N0);

      // Vertical line
      ctx.strokeStyle = '#e8eaed33';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(curX, pad.top);
      ctx.lineTo(curX, pad.top + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Dot on N(t)
      ctx.fillStyle = '#1a73e8';
      ctx.shadowColor = '#1a73e8';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(curX, yNow, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Value label
      ctx.fillStyle = '#e8eaed';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`N=${nNow.toFixed(0)}`, curX + 10, yNow - 8);
      ctx.fillStyle = '#e8453c';
      ctx.fillText(`A=${A(time).toFixed(1)}/s`, curX + 10, yNow + 12);
    }

    // Legend
    ctx.font = '10px Inter, sans-serif';
    ctx.fillStyle = '#1a73e8';
    ctx.fillRect(w - 130, pad.top + 5, 10, 2);
    ctx.fillText('N(t)', w - 115, pad.top + 10);
    ctx.fillStyle = '#e8453c';
    ctx.fillRect(w - 130, pad.top + 20, 10, 2);
    ctx.fillText('A(t)', w - 115, pad.top + 25);
  }, [params, N, A, lambda]);

  // Animation loop
  useEffect(() => {
    if (running) {
      startTimeRef.current = performance.now() - (currentTime / params.duration) * params.duration * 100;
      const animate = (timestamp: number) => {
        const elapsed = (timestamp - startTimeRef.current) / 100;
        const t = Math.min(elapsed, params.duration);
        setCurrentTime(t);
        drawPlot(t);
        if (t < params.duration) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setRunning(false);
        }
      };
      animationRef.current = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(animationRef.current);
  }, [running, params.duration, drawPlot]);

  // Initial draw
  useEffect(() => {
    drawPlot(currentTime);
  }, [params, drawPlot, currentTime]);

  const reset = () => {
    setRunning(false);
    setCurrentTime(0);
    cancelAnimationFrame(animationRef.current);
    drawPlot(0);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/simulations" className="text-text-muted hover:text-text-primary transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-text-primary">Radioaktiver Zerfall</h1>
          <p className="text-xs text-text-secondary">Kapitel 4 – Kernphysik</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
        {/* Canvas */}
        <div className="space-y-3">
          <div className="sim-canvas relative">
            <canvas
              ref={canvasRef}
              className="w-full"
              style={{ height: 420 }}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRunning(!running)}
              className="flex items-center gap-1.5 px-4 py-2 bg-nuc-blue hover:bg-nuc-blue-light text-white text-sm font-medium rounded-lg transition-colors"
            >
              {running ? <Pause size={14} /> : <Play size={14} />}
              {running ? 'Pause' : 'Start'}
            </button>
            <button
              onClick={reset}
              className="flex items-center gap-1.5 px-4 py-2 bg-bg-card hover:bg-bg-hover text-text-primary text-sm rounded-lg border border-border transition-colors"
            >
              <RotateCcw size={14} /> Reset
            </button>
            <div className="flex-1" />
            <span className="text-xs font-mono text-text-muted">
              t = {currentTime.toFixed(1)} s
            </span>
          </div>

          {/* Live Values */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-bg-card border border-border rounded-lg p-3 text-center">
              <p className="text-[10px] text-text-muted mb-1">Verbleibende Kerne</p>
              <p className="text-lg font-bold text-nuc-blue">{N(currentTime).toFixed(0)}</p>
              <p className="text-[10px] text-text-muted">{((N(currentTime) / params.N0) * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-bg-card border border-border rounded-lg p-3 text-center">
              <p className="text-[10px] text-text-muted mb-1">Aktivität</p>
              <p className="text-lg font-bold text-nuc-red">{A(currentTime).toFixed(1)}</p>
              <p className="text-[10px] text-text-muted">Zerfälle/s</p>
            </div>
            <div className="bg-bg-card border border-border rounded-lg p-3 text-center">
              <p className="text-[10px] text-text-muted mb-1">Zerfallskonstante</p>
              <p className="text-lg font-bold text-nuc-green">{lambda.toFixed(4)}</p>
              <p className="text-[10px] text-text-muted">s⁻¹</p>
            </div>
          </div>
        </div>

        {/* Sidebar: Parameters & Info */}
        <div className="space-y-4">
          <div className="bg-bg-card border border-border rounded-lg p-4 space-y-4">
            <h3 className="text-sm font-semibold text-text-primary">Parameter</h3>
            {parameters.map((p) => (
              <ParameterSlider
                key={p.id}
                param={p}
                value={params[p.id]}
                onChange={(v) => {
                  setParams((prev) => ({ ...prev, [p.id]: v }));
                  reset();
                }}
              />
            ))}
          </div>

          {/* Formulas */}
          <div className="bg-bg-card border border-border rounded-lg p-4 space-y-3">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="flex items-center gap-2 text-sm font-semibold text-text-primary w-full"
            >
              <Info size={14} className="text-nuc-blue" />
              Verwendete Formeln
            </button>
            {showInfo && (
              <div className="space-y-3 pt-2 border-t border-border">
                <div>
                  <p className="text-xs text-text-muted mb-1">Zerfallsgesetz</p>
                  <KaTeX math="N(t) = N_0 \cdot e^{-\lambda t}" display />
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-1">Zerfallskonstante</p>
                  <KaTeX math="\lambda = \frac{\ln 2}{t_{1/2}}" display />
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-1">Aktivität</p>
                  <KaTeX math="A(t) = \lambda \cdot N(t) = \lambda N_0 e^{-\lambda t}" display />
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-1">Mittlere Lebensdauer</p>
                  <KaTeX math="\tau = \frac{1}{\lambda} = \frac{t_{1/2}}{\ln 2}" display />
                </div>
              </div>
            )}
          </div>

          {/* Explanation */}
          <div className="bg-nuc-blue/5 border border-nuc-blue/20 rounded-lg p-4">
            <h4 className="text-xs font-semibold text-nuc-blue-light mb-2">💡 Was passiert hier?</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Radioaktive Kerne zerfallen stochastisch mit einer konstanten Wahrscheinlichkeit pro Zeiteinheit (λ).
              Die <span className="text-nuc-blue-light">blaue Kurve</span> zeigt die verbleibende Kernanzahl N(t),
              die <span className="text-nuc-red-light">rote Kurve</span> die Aktivität (Zerfallsrate).
              Die <span className="text-nuc-green-light">grünen Linien</span> markieren ganzzahlige Vielfache der Halbwertszeit.
            </p>
            <p className="text-xs text-text-secondary leading-relaxed mt-2">
              <strong>Experimentiere:</strong> Wie ändert sich die Kurve bei doppelter Halbwertszeit?
              Was passiert mit der Aktivität, wenn N₀ steigt?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
