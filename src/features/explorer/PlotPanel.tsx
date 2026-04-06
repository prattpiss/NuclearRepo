import { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import type { VarState } from './useFormulaCompute';

/* ── shared ──────────────────────────────────────────────── */

type PlotMode = '1d' | '2d';

interface PlotPanelProps {
  vars: VarState[];
  sweepVar: (key: string, points?: number) => { x: number; y: number }[];
  sweepGrid: (xKey: string, yKey: string, xPts?: number, yPts?: number) => {
    xVals: number[]; yVals: number[]; grid: (number | null)[][];
  };
  resultValue: number | null;
  outputName: string;
}

function formatAxis(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 0.01) return n.toExponential(1);
  if (abs >= 100) return n.toFixed(0);
  if (abs >= 1) return n.toPrecision(3);
  return n.toPrecision(2);
}

function formatFull(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 0.01) return n.toExponential(4);
  return n.toPrecision(5);
}

/* ── 1D line chart ───────────────────────────────────────── */

function LinePlot({
  vars, sweepVar, resultValue, outputName, xPoints,
}: Pick<PlotPanelProps, 'vars' | 'sweepVar' | 'resultValue' | 'outputName'> & {
  xPoints: number;
}) {
  const [xKey, setXKey] = useState(vars[0]?.key ?? '');
  const [logX, setLogX] = useState(false);
  const [logY, setLogY] = useState(false);
  const [swapped, setSwapped] = useState(false);

  // sync xKey when vars change
  useEffect(() => {
    if (!vars.find((v) => v.key === xKey) && vars.length > 0) setXKey(vars[0].key);
  }, [vars, xKey]);

  const data = useMemo(() => {
    if (!xKey) return [];
    const raw = sweepVar(xKey, xPoints);
    return raw
      .filter((d) => (!logX || (swapped ? d.y : d.x) > 0) && (!logY || (swapped ? d.x : d.y) > 0))
      .map((d) => {
        const xVal = swapped ? d.y : d.x;
        const yVal = swapped ? d.x : d.y;
        return {
          x: logX ? Math.log10(xVal) : xVal,
          y: logY ? Math.log10(yVal) : yVal,
        };
      });
  }, [xKey, sweepVar, xPoints, logX, logY, swapped]);

  const xVar = vars.find((v) => v.key === xKey);

  const xLabel = swapped
    ? `${logX ? 'log₁₀ ' : ''}${outputName}`
    : xVar ? `${logX ? 'log₁₀ ' : ''}${xVar.name} [${xVar.unit}]` : '';
  const yLabel = swapped
    ? (xVar ? `${logY ? 'log₁₀ ' : ''}${xVar.name} [${xVar.unit}]` : '')
    : `${logY ? 'log₁₀ ' : ''}${outputName}`;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <label className="text-[10px] text-text-muted">X-Achse:</label>
        <select value={xKey} onChange={(e) => setXKey(e.target.value)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none">
          {vars.map((v) => (
            <option key={v.key} value={v.key}>{v.name} ({v.unit})</option>
          ))}
        </select>
        <button onClick={() => setSwapped(!swapped)}
          className="px-2 py-1 text-[10px] bg-bg-card border border-border rounded hover:border-nuc-blue text-text-muted hover:text-nuc-blue transition-colors"
          title="Achsen tauschen">
          ⇄ Achsen tauschen
        </button>
        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
          <input type="checkbox" checked={logX} onChange={(e) => setLogX(e.target.checked)}
            className="w-3 h-3 rounded border-border accent-nuc-blue" /> log X
        </label>
        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
          <input type="checkbox" checked={logY} onChange={(e) => setLogY(e.target.checked)}
            className="w-3 h-3 rounded border-border accent-nuc-blue" /> log Y
        </label>
      </div>

      {/* info bar: which vars are fixed */}
      {vars.length > 1 && (
        <div className="text-[10px] text-text-muted bg-bg-secondary rounded px-2 py-1">
          Festgehaltene Variablen:{' '}
          {vars.filter((v) => v.key !== xKey).map((v) => (
            <span key={v.key} className="inline-block mr-2">
              <span className="text-nuc-blue-light">{v.name}</span> = {formatFull(v.value)} {v.unit}
            </span>
          ))}
        </div>
      )}

      <div className="bg-bg-secondary rounded-lg border border-border/50 p-2 h-[360px]">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, bottom: 28, left: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3548" />
              <XAxis dataKey="x" tickFormatter={formatAxis} stroke="#5f6368"
                tick={{ fontSize: 10, fill: '#9aa0a6' }}
                label={{ value: xLabel, position: 'bottom', offset: 4, style: { fontSize: 10, fill: '#9aa0a6' } }}
              />
              <YAxis tickFormatter={formatAxis} stroke="#5f6368"
                tick={{ fontSize: 10, fill: '#9aa0a6' }}
                label={{ value: yLabel, angle: -90, position: 'insideLeft', offset: -8, style: { fontSize: 10, fill: '#9aa0a6' } }}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e2436', border: '1px solid #2d3548', borderRadius: 8, fontSize: 11 }}
                labelFormatter={(v) => `${swapped ? outputName : (xVar?.name ?? 'x')} = ${formatFull(Number(v))}`}
                formatter={(v) => [v != null ? formatFull(Number(v)) : '', swapped ? (xVar?.name ?? 'y') : outputName]}
              />
              {resultValue !== null && xVar && !swapped && (
                <ReferenceLine x={logX ? Math.log10(xVar.value) : xVar.value}
                  stroke="#e8453c" strokeDasharray="4 4" strokeWidth={1} />
              )}
              <Line type="monotone" dataKey="y" stroke="#1a73e8" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-text-muted text-xs">
            Keine Daten — Ausdruck definieren oder Variable wählen
          </div>
        )}
      </div>
    </div>
  );
}

/* ── color scale (viridis-like) ──────────────────────────── */

const COLORS: [number, number, number][] = [
  [68, 1, 84], [72, 35, 116], [64, 67, 135], [52, 94, 141],
  [41, 120, 142], [32, 144, 140], [34, 167, 132], [68, 190, 112],
  [121, 209, 81], [189, 222, 38], [253, 231, 37],
];

function valueToColor(val: number, min: number, max: number): string {
  if (min === max) return 'rgb(34,167,132)';
  const t = Math.max(0, Math.min(1, (val - min) / (max - min)));
  const idx = t * (COLORS.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.min(lo + 1, COLORS.length - 1);
  const f = idx - lo;
  const r = Math.round(COLORS[lo][0] * (1 - f) + COLORS[hi][0] * f);
  const g = Math.round(COLORS[lo][1] * (1 - f) + COLORS[hi][1] * f);
  const b = Math.round(COLORS[lo][2] * (1 - f) + COLORS[hi][2] * f);
  return `rgb(${r},${g},${b})`;
}

/* ── 2D contour / heatmap ────────────────────────────────── */

function ContourPlot({
  vars, sweepGrid, outputName, xPoints, yPoints,
}: Pick<PlotPanelProps, 'vars' | 'sweepGrid' | 'outputName'> & {
  xPoints: number; yPoints: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [xKey, setXKey] = useState(vars[0]?.key ?? '');
  const [yKey, setYKey] = useState(vars[1]?.key ?? vars[0]?.key ?? '');
  const [showContours, setShowContours] = useState(true);
  const [contourCount, setContourCount] = useState(10);
  const [logZ, setLogZ] = useState(false);

  // sync keys when vars change
  useEffect(() => {
    if (!vars.find((v) => v.key === xKey) && vars.length > 0) setXKey(vars[0].key);
    if (!vars.find((v) => v.key === yKey) && vars.length > 1) setYKey(vars[1].key);
  }, [vars, xKey, yKey]);

  const gridData = useMemo(
    () => sweepGrid(xKey, yKey, xPoints, yPoints),
    [sweepGrid, xKey, yKey, xPoints, yPoints]
  );

  // compute z-range
  const { zMin, zMax } = useMemo(() => {
    let mn = Infinity, mx = -Infinity;
    for (const row of gridData.grid) {
      for (const v of row) {
        if (v !== null && isFinite(v)) {
          const val = logZ && v > 0 ? Math.log10(v) : v;
          if (val < mn) mn = val;
          if (val > mx) mx = val;
        }
      }
    }
    return { zMin: mn === Infinity ? 0 : mn, zMax: mx === -Infinity ? 1 : mx };
  }, [gridData, logZ]);

  const MARGIN = useMemo(() => ({ top: 16, right: 60, bottom: 40, left: 56 }), []);

  // draw heatmap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gridData.xVals.length === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const plotW = w - MARGIN.left - MARGIN.right;
    const plotH = h - MARGIN.top - MARGIN.bottom;
    const nx = gridData.xVals.length;
    const ny = gridData.yVals.length;
    const cellW = plotW / nx;
    const cellH = plotH / ny;

    // draw cells
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const val = gridData.grid[j][i];
        if (val === null || !isFinite(val)) {
          ctx.fillStyle = '#1a1f2e';
        } else {
          const z = logZ && val > 0 ? Math.log10(val) : val;
          ctx.fillStyle = valueToColor(z, zMin, zMax);
        }
        ctx.fillRect(
          MARGIN.left + i * cellW,
          MARGIN.top + (ny - 1 - j) * cellH,
          Math.ceil(cellW) + 1,
          Math.ceil(cellH) + 1
        );
      }
    }

    // draw contour lines
    if (showContours && contourCount > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 0.8;
      for (let c = 1; c < contourCount; c++) {
        const threshold = zMin + (c / contourCount) * (zMax - zMin);
        for (let j = 0; j < ny - 1; j++) {
          for (let i = 0; i < nx - 1; i++) {
            const v00 = gridData.grid[j][i];
            const v10 = gridData.grid[j][i + 1];
            const v01 = gridData.grid[j + 1]?.[i];
            const v11 = gridData.grid[j + 1]?.[i + 1];
            if (v00 === null || v10 === null || v01 === null || v11 === null) continue;
            const z00 = logZ && v00 > 0 ? Math.log10(v00) : v00;
            const z10 = logZ && v10 > 0 ? Math.log10(v10) : v10;
            const z01 = logZ && v01 > 0 ? Math.log10(v01) : v01;
            const z11 = logZ && v11 > 0 ? Math.log10(v11) : v11;

            const pts: [number, number][] = [];
            // bottom edge
            if ((z00 - threshold) * (z10 - threshold) < 0) {
              const t = (threshold - z00) / (z10 - z00);
              pts.push([MARGIN.left + (i + t) * cellW, MARGIN.top + (ny - 1 - j) * cellH + cellH]);
            }
            // top edge
            if ((z01 - threshold) * (z11 - threshold) < 0) {
              const t = (threshold - z01) / (z11 - z01);
              pts.push([MARGIN.left + (i + t) * cellW, MARGIN.top + (ny - 2 - j) * cellH + cellH]);
            }
            // left edge
            if ((z00 - threshold) * (z01 - threshold) < 0) {
              const t = (threshold - z00) / (z01 - z00);
              pts.push([MARGIN.left + i * cellW, MARGIN.top + (ny - 1 - j - t) * cellH + cellH]);
            }
            // right edge
            if ((z10 - threshold) * (z11 - threshold) < 0) {
              const t = (threshold - z10) / (z11 - z10);
              pts.push([MARGIN.left + (i + 1) * cellW, MARGIN.top + (ny - 1 - j - t) * cellH + cellH]);
            }
            if (pts.length >= 2) {
              ctx.beginPath();
              ctx.moveTo(pts[0][0], pts[0][1]);
              ctx.lineTo(pts[1][0], pts[1][1]);
              ctx.stroke();
              if (pts.length === 4) {
                ctx.beginPath();
                ctx.moveTo(pts[2][0], pts[2][1]);
                ctx.lineTo(pts[3][0], pts[3][1]);
                ctx.stroke();
              }
            }
          }
        }
      }
    }

    // axes
    ctx.strokeStyle = '#5f6368';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN.left, MARGIN.top);
    ctx.lineTo(MARGIN.left, MARGIN.top + plotH);
    ctx.lineTo(MARGIN.left + plotW, MARGIN.top + plotH);
    ctx.stroke();

    // tick labels
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const xTicks = 6;
    for (let t = 0; t <= xTicks; t++) {
      const frac = t / xTicks;
      const xVal = gridData.xVals[0] + frac * (gridData.xVals[nx - 1] - gridData.xVals[0]);
      const px = MARGIN.left + frac * plotW;
      ctx.fillText(formatAxis(xVal), px, MARGIN.top + plotH + 14);
    }
    ctx.textAlign = 'right';
    const yTicks = 6;
    for (let t = 0; t <= yTicks; t++) {
      const frac = t / yTicks;
      const yVal = gridData.yVals[0] + frac * (gridData.yVals[ny - 1] - gridData.yVals[0]);
      const py = MARGIN.top + plotH - frac * plotH;
      ctx.fillText(formatAxis(yVal), MARGIN.left - 6, py + 3);
    }

    // axis labels
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const xv = vars.find((v) => v.key === xKey);
    const yv = vars.find((v) => v.key === yKey);
    ctx.fillText(xv ? `${xv.name} [${xv.unit}]` : xKey, MARGIN.left + plotW / 2, h - 4);
    ctx.save();
    ctx.translate(12, MARGIN.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yv ? `${yv.name} [${yv.unit}]` : yKey, 0, 0);
    ctx.restore();

    // color bar
    const barX = w - MARGIN.right + 10;
    const barW = 14;
    const barH = plotH;
    for (let py = 0; py < barH; py++) {
      const frac = 1 - py / barH;
      const z = zMin + frac * (zMax - zMin);
      ctx.fillStyle = valueToColor(z, zMin, zMax);
      ctx.fillRect(barX, MARGIN.top + py, barW, 2);
    }
    ctx.strokeStyle = '#5f6368';
    ctx.strokeRect(barX, MARGIN.top, barW, barH);
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '9px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(formatAxis(logZ ? Math.pow(10, zMax) : zMax), barX + barW + 3, MARGIN.top + 8);
    ctx.fillText(formatAxis(logZ ? Math.pow(10, zMin) : zMin), barX + barW + 3, MARGIN.top + barH);
    ctx.save();
    ctx.translate(barX + barW + 3, MARGIN.top + barH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText(`${logZ ? 'log₁₀ ' : ''}${outputName}`, 0, 10);
    ctx.restore();
  }, [gridData, zMin, zMax, showContours, contourCount, logZ, vars, xKey, yKey, outputName, MARGIN]);

  // mouse tooltip
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const tip = tooltipRef.current;
      if (!canvas || !tip || gridData.xVals.length === 0) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const plotW = canvas.clientWidth - MARGIN.left - MARGIN.right;
      const plotH = canvas.clientHeight - MARGIN.top - MARGIN.bottom;
      const rx = (mx - MARGIN.left) / plotW;
      const ry = 1 - (my - MARGIN.top) / plotH;
      if (rx < 0 || rx > 1 || ry < 0 || ry > 1) {
        tip.style.display = 'none';
        return;
      }
      const nx = gridData.xVals.length;
      const ny = gridData.yVals.length;
      const xi = Math.min(Math.floor(rx * nx), nx - 1);
      const yi = Math.min(Math.floor(ry * ny), ny - 1);
      const val = gridData.grid[yi]?.[xi];
      const xv = vars.find((v) => v.key === xKey);
      const yv = vars.find((v) => v.key === yKey);
      tip.innerHTML = `
        <div style="font-size:11px;line-height:1.4">
          <div><b>${xv?.name ?? xKey}</b> = ${formatFull(gridData.xVals[xi])} ${xv?.unit ?? ''}</div>
          <div><b>${yv?.name ?? yKey}</b> = ${formatFull(gridData.yVals[yi])} ${yv?.unit ?? ''}</div>
          <div style="color:#4a9af5;font-weight:600">${outputName} = ${val !== null && val !== undefined ? formatFull(val) : 'N/A'}</div>
        </div>
      `;
      tip.style.display = 'block';
      tip.style.left = `${mx + 12}px`;
      tip.style.top = `${my - 10}px`;
    },
    [gridData, vars, xKey, yKey, outputName, MARGIN]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <label className="text-[10px] text-text-muted">X:</label>
        <select value={xKey} onChange={(e) => setXKey(e.target.value)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none">
          {vars.map((v) => <option key={v.key} value={v.key}>{v.name} ({v.unit})</option>)}
        </select>
        <label className="text-[10px] text-text-muted">Y:</label>
        <select value={yKey} onChange={(e) => setYKey(e.target.value)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none">
          {vars.map((v) => <option key={v.key} value={v.key}>{v.name} ({v.unit})</option>)}
        </select>
        <button onClick={() => { const tmp = xKey; setXKey(yKey); setYKey(tmp); }}
          className="px-2 py-1 text-[10px] bg-bg-card border border-border rounded hover:border-nuc-blue text-text-muted hover:text-nuc-blue transition-colors"
          title="Achsen tauschen">
          ⇄
        </button>
        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
          <input type="checkbox" checked={showContours} onChange={(e) => setShowContours(e.target.checked)}
            className="w-3 h-3 rounded border-border accent-nuc-blue" /> Höhenlinien
        </label>
        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
          <input type="checkbox" checked={logZ} onChange={(e) => setLogZ(e.target.checked)}
            className="w-3 h-3 rounded border-border accent-nuc-blue" /> log Z
        </label>
      </div>

      {/* fixed vars info */}
      {vars.length > 2 && (
        <div className="text-[10px] text-text-muted bg-bg-secondary rounded px-2 py-1">
          Festgehalten:{' '}
          {vars.filter((v) => v.key !== xKey && v.key !== yKey).map((v) => (
            <span key={v.key} className="inline-block mr-2">
              <span className="text-nuc-blue-light">{v.name}</span> = {formatFull(v.value)} {v.unit}
            </span>
          ))}
        </div>
      )}

      {/* contour count */}
      {showContours && (
        <div className="flex items-center gap-2">
          <label className="text-[10px] text-text-muted">Höhenlinien:</label>
          <input type="range" min={2} max={30} value={contourCount}
            onChange={(e) => setContourCount(Number(e.target.value))}
            className="w-24 h-1 accent-nuc-blue" />
          <span className="text-[10px] text-text-muted font-mono">{contourCount}</span>
        </div>
      )}

      <div className="relative bg-bg-secondary rounded-lg border border-border/50 h-[400px]">
        {gridData.xVals.length > 0 ? (
          <>
            <canvas
              ref={canvasRef}
              className="w-full h-full cursor-crosshair"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => { if (tooltipRef.current) tooltipRef.current.style.display = 'none'; }}
            />
            <div ref={tooltipRef}
              className="absolute pointer-events-none bg-bg-card border border-border rounded-lg px-2 py-1.5 shadow-lg"
              style={{ display: 'none' }}
            />
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-text-muted text-xs">
            Mind. 2 Variablen nötig — Ausdruck definieren
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main PlotPanel ──────────────────────────────────────── */

export function PlotPanel({ vars, sweepVar, sweepGrid, resultValue, outputName }: PlotPanelProps) {
  const [mode, setMode] = useState<PlotMode>(vars.length >= 2 ? '2d' : '1d');
  const [xPoints, setXPoints] = useState(80);
  const [yPoints, setYPoints] = useState(80);
  const [linePoints, setLinePoints] = useState(300);

  // recommend 2D when ≥ 2 vars
  const recommend2D = vars.length >= 2;

  return (
    <div className="space-y-3">
      {/* mode tabs + resolution */}
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span className="text-nuc-blue">📈</span> Diagramm
        </h3>
        <div className="flex gap-0.5 bg-bg-secondary rounded p-0.5">
          <button onClick={() => setMode('1d')}
            className={`px-2.5 py-1 text-[10px] rounded transition-colors ${mode === '1d' ? 'bg-nuc-blue text-white' : 'text-text-muted hover:text-text-primary'}`}>
            1D Linie
          </button>
          <button onClick={() => setMode('2d')}
            className={`px-2.5 py-1 text-[10px] rounded transition-colors ${mode === '2d' ? 'bg-nuc-blue text-white' : 'text-text-muted hover:text-text-primary'}`}>
            2D Heatmap
          </button>
        </div>

        {recommend2D && mode === '1d' && (
          <span className="text-[10px] text-nuc-yellow">
            💡 {vars.length} Variablen — 2D-Heatmap empfohlen
          </span>
        )}

        {/* resolution controls */}
        <div className="flex items-center gap-1 ml-auto">
          <label className="text-[10px] text-text-muted">Auflösung:</label>
          {mode === '1d' ? (
            <input type="number" min={20} max={1000} value={linePoints}
              onChange={(e) => setLinePoints(Math.max(20, Math.min(1000, parseInt(e.target.value) || 300)))}
              className="w-16 bg-bg-card border border-border rounded px-1.5 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none" />
          ) : (
            <>
              <input type="number" min={10} max={200} value={xPoints}
                onChange={(e) => setXPoints(Math.max(10, Math.min(200, parseInt(e.target.value) || 80)))}
                className="w-12 bg-bg-card border border-border rounded px-1 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
              />
              <span className="text-[10px] text-text-muted">×</span>
              <input type="number" min={10} max={200} value={yPoints}
                onChange={(e) => setYPoints(Math.max(10, Math.min(200, parseInt(e.target.value) || 80)))}
                className="w-12 bg-bg-card border border-border rounded px-1 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
              />
            </>
          )}
        </div>
      </div>

      {mode === '1d' ? (
        <LinePlot vars={vars} sweepVar={sweepVar} resultValue={resultValue} outputName={outputName} xPoints={linePoints} />
      ) : (
        <ContourPlot vars={vars} sweepGrid={sweepGrid} outputName={outputName} xPoints={xPoints} yPoints={yPoints} />
      )}
    </div>
  );
}
