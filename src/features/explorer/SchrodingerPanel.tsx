import { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import {
  POTENTIALS,
  solveSchrodinger1D,
} from './schrodingerSolver';

const COLORS = ['#1a73e8', '#e8453c', '#34a853', '#fbbc04', '#9334e6', '#ff6d01'];

function formatE(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 100) return n.toFixed(1);
  if (abs >= 1) return n.toPrecision(4);
  return n.toPrecision(3);
}

export function SchrodingerPanel() {
  const [potentialId, setPotentialId] = useState(POTENTIALS[0].id);
  const potential = POTENTIALS.find((p) => p.id === potentialId) ?? POTENTIALS[0];
  const [params, setParams] = useState<Record<string, number>>(() => {
    const p: Record<string, number> = {};
    for (const par of potential.params) p[par.key] = par.value;
    return p;
  });
  const [gridN, setGridN] = useState(200);
  const [showPsi2, setShowPsi2] = useState(false);
  const [visibleStates, setVisibleStates] = useState<boolean[]>(() =>
    Array(potential.nEigen).fill(true)
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Re-init params when potential changes
  const handlePotentialChange = useCallback((id: string) => {
    setPotentialId(id);
    const pot = POTENTIALS.find((p) => p.id === id) ?? POTENTIALS[0];
    const p: Record<string, number> = {};
    for (const par of pot.params) p[par.key] = par.value;
    setParams(p);
    setVisibleStates(Array(pot.nEigen).fill(true));
  }, []);

  const result = useMemo(
    () => solveSchrodinger1D(potential, params, gridN),
    [potential, params, gridN]
  );

  // Draw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || result.x.length === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const MARGIN = { top: 20, right: 20, bottom: 36, left: 56 };
    const plotW = w - MARGIN.left - MARGIN.right;
    const plotH = h - MARGIN.top - MARGIN.bottom;

    // Compute value ranges
    const xMin = result.x[0];
    const xMax = result.x[result.x.length - 1];
    let vMin = Infinity, vMax = -Infinity;
    for (const v of result.V) {
      if (isFinite(v)) {
        if (v < vMin) vMin = v;
        if (v > vMax) vMax = v;
      }
    }
    // Include energy levels in range
    const eMax = result.energies[result.energies.length - 1] ?? 0;
    const eMin = result.energies[0] ?? 0;
    let yMin = Math.min(vMin, eMin) - 1;
    let yMax = Math.max(vMax, eMax) * 1.3 + 1;
    if (!isFinite(yMin)) yMin = -1;
    if (!isFinite(yMax)) yMax = 20;

    const toScreenX = (x: number) => MARGIN.left + ((x - xMin) / (xMax - xMin)) * plotW;
    const toScreenY = (y: number) => MARGIN.top + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

    // Background
    ctx.fillStyle = '#0f1419';
    ctx.fillRect(MARGIN.left, MARGIN.top, plotW, plotH);

    // Grid
    ctx.strokeStyle = '#1e2436';
    ctx.lineWidth = 0.5;
    const yTicks = 6;
    for (let i = 0; i <= yTicks; i++) {
      const yVal = yMin + (i / yTicks) * (yMax - yMin);
      const py = toScreenY(yVal);
      ctx.beginPath();
      ctx.moveTo(MARGIN.left, py);
      ctx.lineTo(MARGIN.left + plotW, py);
      ctx.stroke();
    }

    // Draw potential V(x)
    ctx.strokeStyle = '#5f6368';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < result.x.length; i++) {
      const px = toScreenX(result.x[i]);
      const py = toScreenY(Math.min(result.V[i], yMax));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Fill potential area
    ctx.fillStyle = 'rgba(95, 99, 104, 0.15)';
    ctx.beginPath();
    ctx.moveTo(toScreenX(xMin), toScreenY(yMin));
    for (let i = 0; i < result.x.length; i++) {
      ctx.lineTo(toScreenX(result.x[i]), toScreenY(Math.min(result.V[i], yMax)));
    }
    ctx.lineTo(toScreenX(xMax), toScreenY(yMin));
    ctx.closePath();
    ctx.fill();

    // Draw energy levels and wavefunctions
    const psiScale = (yMax - yMin) * 0.12; // scale factor for ψ display
    for (let n = 0; n < result.energies.length; n++) {
      if (!visibleStates[n]) continue;
      const E = result.energies[n];
      const color = COLORS[n % COLORS.length];
      const eY = toScreenY(E);

      // Energy level line (dashed)
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(MARGIN.left, eY);
      ctx.lineTo(MARGIN.left + plotW, eY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Energy label
      ctx.fillStyle = color;
      ctx.font = '10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`E${n} = ${formatE(E)} eV`, MARGIN.left + plotW + 3, eY + 3);

      // Wavefunction (offset by energy level)
      const psi = result.wavefunctions[n];
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      for (let i = 0; i < result.x.length; i++) {
        const val = showPsi2 ? psi[i] * psi[i] : psi[i];
        const px = toScreenX(result.x[i]);
        const py = toScreenY(E + val * psiScale);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Fill ψ² area
      if (showPsi2) {
        ctx.fillStyle = color.replace(')', ', 0.15)').replace('rgb', 'rgba');
        ctx.beginPath();
        ctx.moveTo(toScreenX(result.x[0]), eY);
        for (let i = 0; i < result.x.length; i++) {
          const px = toScreenX(result.x[i]);
          const py = toScreenY(E + psi[i] * psi[i] * psiScale);
          ctx.lineTo(px, py);
        }
        ctx.lineTo(toScreenX(result.x[result.x.length - 1]), eY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Axes
    ctx.strokeStyle = '#5f6368';
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(MARGIN.left, MARGIN.top);
    ctx.lineTo(MARGIN.left, MARGIN.top + plotH);
    ctx.lineTo(MARGIN.left + plotW, MARGIN.top + plotH);
    ctx.stroke();

    // Tick labels
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const xTicks = 6;
    for (let i = 0; i <= xTicks; i++) {
      const xVal = xMin + (i / xTicks) * (xMax - xMin);
      ctx.fillText(xVal.toFixed(1), toScreenX(xVal), MARGIN.top + plotH + 14);
    }
    ctx.textAlign = 'right';
    for (let i = 0; i <= yTicks; i++) {
      const yVal = yMin + (i / yTicks) * (yMax - yMin);
      ctx.fillText(formatE(yVal), MARGIN.left - 4, toScreenY(yVal) + 3);
    }

    // Axis labels
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('x [nm]', MARGIN.left + plotW / 2, h - 4);
    ctx.save();
    ctx.translate(14, MARGIN.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('E [eV] / V(x)', 0, 0);
    ctx.restore();
  }, [result, visibleStates, showPsi2]);

  // Tooltip
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const tip = tooltipRef.current;
      if (!canvas || !tip) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const MARGIN = { left: 56, right: 20, top: 20, bottom: 36 };
      const plotW = canvas.clientWidth - MARGIN.left - MARGIN.right;
      const rx = (mx - MARGIN.left) / plotW;
      if (rx < 0 || rx > 1) { tip.style.display = 'none'; return; }
      const idx = Math.min(Math.floor(rx * result.x.length), result.x.length - 1);
      const xVal = result.x[idx];
      const vVal = result.V[idx];
      let html = `<div style="font-size:11px;line-height:1.4">
        <div><b>x</b> = ${xVal.toFixed(3)} nm</div>
        <div><b>V(x)</b> = ${formatE(vVal)} eV</div>`;
      for (let n = 0; n < result.energies.length; n++) {
        if (visibleStates[n]) {
          const psi = result.wavefunctions[n][idx];
          html += `<div style="color:${COLORS[n % COLORS.length]}">ψ${n} = ${psi.toFixed(4)}, |ψ|² = ${(psi * psi).toFixed(6)}</div>`;
        }
      }
      html += '</div>';
      tip.innerHTML = html;
      tip.style.display = 'block';
      tip.style.left = `${mx + 12}px`;
      tip.style.top = `${e.clientY - rect.top - 10}px`;
    },
    [result, visibleStates]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span className="text-nuc-blue">🔬</span> 1D-Schrödinger-Löser
        </h3>
        <select
          value={potentialId}
          onChange={(e) => handlePotentialChange(e.target.value)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none"
        >
          {POTENTIALS.map((p) => (
            <option key={p.id} value={p.id}>{p.nameDe}</option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
          <input
            type="checkbox"
            checked={showPsi2}
            onChange={(e) => setShowPsi2(e.target.checked)}
            className="w-3 h-3 rounded accent-nuc-blue"
          />
          |ψ|² anzeigen
        </label>
        <div className="flex items-center gap-1 ml-auto">
          <label className="text-[10px] text-text-muted">Gitterpunkte:</label>
          <input
            type="number"
            min={50}
            max={1000}
            value={gridN}
            onChange={(e) => setGridN(Math.max(50, Math.min(1000, parseInt(e.target.value) || 200)))}
            className="w-16 bg-bg-card border border-border rounded px-1 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
          />
        </div>
      </div>

      {/* Parameters */}
      <div className="flex items-center gap-3 flex-wrap bg-bg-secondary rounded px-2 py-1.5">
        <span className="text-[10px] text-text-muted font-medium">Parameter:</span>
        {potential.params.map((p) => (
          <div key={p.key} className="flex items-center gap-1">
            <span className="text-[10px] text-nuc-blue-light font-mono">{p.key}:</span>
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={(p.max - p.min) / 100}
              value={params[p.key] ?? p.value}
              onChange={(e) => setParams((prev) => ({ ...prev, [p.key]: parseFloat(e.target.value) }))}
              className="w-20 h-1 accent-nuc-blue"
            />
            <input
              type="number"
              value={params[p.key] ?? p.value}
              onChange={(e) => setParams((prev) => ({ ...prev, [p.key]: parseFloat(e.target.value) || p.value }))}
              className="w-14 bg-bg-card border border-border rounded px-1 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
            />
            <span className="text-[10px] text-text-muted">{p.unit}</span>
          </div>
        ))}
      </div>

      {/* State toggles */}
      <div className="flex items-center gap-2 flex-wrap">
        {result.energies.map((E, n) => (
          <label key={n} className="flex items-center gap-1 text-[10px] cursor-pointer">
            <input
              type="checkbox"
              checked={visibleStates[n] ?? true}
              onChange={() =>
                setVisibleStates((prev) => prev.map((v, i) => (i === n ? !v : v)))
              }
              className="w-3 h-3 rounded accent-nuc-blue"
            />
            <span style={{ color: COLORS[n % COLORS.length] }}>
              n={n} ({formatE(E)} eV)
            </span>
          </label>
        ))}
      </div>

      {/* Canvas */}
      <div className="relative bg-bg-secondary rounded-lg border border-border/50 h-[420px]">
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => { if (tooltipRef.current) tooltipRef.current.style.display = 'none'; }}
        />
        <div
          ref={tooltipRef}
          className="absolute pointer-events-none bg-bg-card border border-border rounded-lg px-2 py-1.5 shadow-lg"
          style={{ display: 'none' }}
        />

        {/* Legend */}
        <div className="absolute top-2 right-2 bg-bg-card/90 border border-border rounded px-2 py-1 text-[10px]">
          <div className="text-text-muted mb-0.5">Legende:</div>
          <div className="flex items-center gap-1 text-text-secondary">
            <span className="w-3 h-0.5 bg-[#5f6368] inline-block" /> V(x)
          </div>
          <div className="flex items-center gap-1 text-text-secondary">
            <span className="w-3 h-0 inline-block border-t border-dashed border-nuc-blue" /> E_n
          </div>
          <div className="flex items-center gap-1 text-text-secondary">
            <span className="w-3 h-0.5 bg-nuc-blue inline-block" /> {showPsi2 ? '|ψ_n|²' : 'ψ_n(x)'}
          </div>
        </div>
      </div>
    </div>
  );
}
