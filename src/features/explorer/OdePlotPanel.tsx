import { useMemo, useState, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import type { OdeComputeEntry } from '../../data/odeMap';
import { solveODE } from './odeSolver';

const COLORS = ['#1a73e8', '#e8453c', '#34a853', '#fbbc04', '#9334e6', '#ff6d01'];

interface OdePlotPanelProps {
  entry: OdeComputeEntry;
  params: Record<string, number>;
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

export function OdePlotPanel({ entry, params }: OdePlotPanelProps) {
  const { ode, stateLabels, stateUnits, timeLabel, timeUnit } = entry;
  const [steps, setSteps] = useState(500);
  const [tEnd, setTEnd] = useState(ode.tSpan[1]);
  const [visibleStates, setVisibleStates] = useState<boolean[]>(
    () => stateLabels.map(() => true)
  );

  // initial conditions (user-editable)
  const [y0, setY0] = useState<number[]>(() => [...ode.y0]);

  const result = useMemo(
    () => solveODE(ode, params, y0, [ode.tSpan[0], tEnd], steps),
    [ode, params, y0, tEnd, steps]
  );

  const data = useMemo(() => {
    return result.t.map((t, i) => {
      const row: Record<string, number> = { t };
      for (let s = 0; s < ode.stateKeys.length; s++) {
        row[ode.stateKeys[s]] = result.y[s][i];
      }
      return row;
    });
  }, [result, ode.stateKeys]);

  const toggleState = useCallback((idx: number) => {
    setVisibleStates((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  }, []);

  const updateY0 = useCallback((idx: number, val: number) => {
    setY0((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span className="text-nuc-blue">⏱</span> ODE-Lösung (RK4)
        </h3>
        <div className="flex items-center gap-1">
          <label className="text-[10px] text-text-muted">t_end:</label>
          <input
            type="number"
            value={tEnd}
            onChange={(e) => setTEnd(Math.max(0.001, parseFloat(e.target.value) || tEnd))}
            className="w-20 bg-bg-card border border-border rounded px-1.5 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
          />
          <span className="text-[10px] text-text-muted">{timeUnit}</span>
        </div>
        <div className="flex items-center gap-1">
          <label className="text-[10px] text-text-muted">Schritte:</label>
          <input
            type="number"
            min={50}
            max={5000}
            value={steps}
            onChange={(e) => setSteps(Math.max(50, Math.min(5000, parseInt(e.target.value) || 500)))}
            className="w-16 bg-bg-card border border-border rounded px-1.5 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
          />
        </div>
      </div>

      {/* Initial conditions */}
      <div className="flex items-center gap-3 flex-wrap bg-bg-secondary rounded px-2 py-1.5">
        <span className="text-[10px] text-text-muted font-medium">Anfangsbedingungen:</span>
        {stateLabels.map((label, idx) => (
          <div key={idx} className="flex items-center gap-1">
            <span className="text-[10px] font-mono" style={{ color: COLORS[idx % COLORS.length] }}>
              {label.split(' ')[0]}(0):
            </span>
            <input
              type="number"
              value={y0[idx]}
              onChange={(e) => updateY0(idx, parseFloat(e.target.value) || 0)}
              className="w-20 bg-bg-card border border-border rounded px-1 py-0.5 text-[10px] font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
            />
            <span className="text-[10px] text-text-muted">{stateUnits[idx]}</span>
          </div>
        ))}
      </div>

      {/* State toggles */}
      <div className="flex items-center gap-2 flex-wrap">
        {stateLabels.map((label, idx) => (
          <label key={idx} className="flex items-center gap-1 text-[10px] cursor-pointer">
            <input
              type="checkbox"
              checked={visibleStates[idx]}
              onChange={() => toggleState(idx)}
              className="w-3 h-3 rounded accent-nuc-blue"
            />
            <span style={{ color: COLORS[idx % COLORS.length] }}>{label}</span>
          </label>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-bg-secondary rounded-lg border border-border/50 p-2 h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 28, left: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d3548" />
            <XAxis
              dataKey="t"
              tickFormatter={formatAxis}
              stroke="#5f6368"
              tick={{ fontSize: 10, fill: '#9aa0a6' }}
              label={{
                value: `${timeLabel} [${timeUnit}]`,
                position: 'bottom',
                offset: 4,
                style: { fontSize: 10, fill: '#9aa0a6' },
              }}
            />
            <YAxis
              tickFormatter={formatAxis}
              stroke="#5f6368"
              tick={{ fontSize: 10, fill: '#9aa0a6' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e2436',
                border: '1px solid #2d3548',
                borderRadius: 8,
                fontSize: 11,
              }}
              labelFormatter={(v) => `t = ${formatFull(Number(v))} ${timeUnit}`}
              formatter={(v, name) => [
                formatFull(Number(v ?? 0)),
                stateLabels[ode.stateKeys.indexOf(String(name ?? ''))] ?? name,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            {ode.stateKeys.map((key, idx) =>
              visibleStates[idx] ? (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key}
                  stroke={COLORS[idx % COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ) : null
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* RHS info */}
      <div className="bg-bg-secondary rounded px-2 py-1.5 space-y-0.5">
        <span className="text-[10px] text-text-muted font-medium">Gleichungssystem (RHS):</span>
        {ode.rhs.map((expr, idx) => (
          <div key={idx} className="text-[10px] font-mono text-text-secondary">
            <span style={{ color: COLORS[idx % COLORS.length] }}>
              d{ode.stateKeys[idx]}/d{ode.timeKey}
            </span>{' '}
            = {expr}
          </div>
        ))}
      </div>
    </div>
  );
}
