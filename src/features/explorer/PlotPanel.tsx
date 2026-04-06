import { useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import type { VarState } from './useFormulaCompute';

interface PlotPanelProps {
  vars: VarState[];
  sweepVar: (key: string, points?: number) => { x: number; y: number }[];
  resultValue: number | null;
}

function formatAxis(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 0.01) return n.toExponential(1);
  if (abs >= 100) return n.toFixed(0);
  if (abs >= 1) return n.toPrecision(3);
  return n.toPrecision(2);
}

export function PlotPanel({ vars, sweepVar, resultValue }: PlotPanelProps) {
  const [xKey, setXKey] = useState(vars[0]?.key ?? '');
  const [logX, setLogX] = useState(false);
  const [logY, setLogY] = useState(false);

  const data = useMemo(() => {
    if (!xKey) return [];
    const raw = sweepVar(xKey, 300);
    if (!logX && !logY) return raw;
    return raw
      .filter((d) => (!logX || d.x > 0) && (!logY || d.y > 0))
      .map((d) => ({
        x: logX ? Math.log10(d.x) : d.x,
        y: logY ? Math.log10(d.y) : d.y,
      }));
  }, [xKey, sweepVar, logX, logY]);

  const xVar = vars.find((v) => v.key === xKey);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span className="text-nuc-blue">📈</span> Graph
        </h3>
        <select
          value={xKey}
          onChange={(e) => setXKey(e.target.value)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none"
        >
          {vars.map((v) => (
            <option key={v.key} value={v.key}>
              {v.name} ({v.unit})
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
          <input type="checkbox" checked={logX} onChange={(e) => setLogX(e.target.checked)}
            className="w-3 h-3 rounded border-border accent-nuc-blue" />
          log X
        </label>
        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
          <input type="checkbox" checked={logY} onChange={(e) => setLogY(e.target.checked)}
            className="w-3 h-3 rounded border-border accent-nuc-blue" />
          log Y
        </label>
      </div>

      <div className="bg-bg-secondary rounded-lg border border-border/50 p-2 h-[320px]">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, bottom: 24, left: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3548" />
              <XAxis
                dataKey="x"
                tickFormatter={formatAxis}
                stroke="#5f6368"
                tick={{ fontSize: 10, fill: '#9aa0a6' }}
                label={{
                  value: xVar ? `${logX ? 'log₁₀ ' : ''}${xVar.name} [${xVar.unit}]` : '',
                  position: 'bottom',
                  offset: 0,
                  style: { fontSize: 10, fill: '#9aa0a6' },
                }}
              />
              <YAxis
                tickFormatter={formatAxis}
                stroke="#5f6368"
                tick={{ fontSize: 10, fill: '#9aa0a6' }}
                label={{
                  value: logY ? 'log₁₀ f(x)' : 'f(x)',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fontSize: 10, fill: '#9aa0a6' },
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e2436',
                  border: '1px solid #2d3548',
                  borderRadius: 8,
                  fontSize: 11,
                }}
                labelFormatter={(v) => `x = ${formatAxis(Number(v))}`}
                formatter={(v) => [v != null ? formatAxis(Number(v)) : '', 'f(x)']}
              />
              {resultValue !== null && xVar && (
                <ReferenceLine
                  x={logX ? Math.log10(xVar.value) : xVar.value}
                  stroke="#e8453c"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                />
              )}
              <Line
                type="monotone"
                dataKey="y"
                stroke="#1a73e8"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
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
