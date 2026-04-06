import { useMemo, useState } from 'react';
import type { VarState } from './useFormulaCompute';

interface TablePanelProps {
  vars: VarState[];
  sweepVar: (key: string, points?: number) => { x: number; y: number }[];
  outputName?: string;
}

function fmt(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 0.01) return n.toExponential(4);
  return n.toPrecision(5);
}

export function TablePanel({ vars, sweepVar, outputName = 'f(x)' }: TablePanelProps) {
  const [xKey, setXKey] = useState(vars[0]?.key ?? '');
  const [points, setPoints] = useState(20);

  const data = useMemo(() => sweepVar(xKey, points), [xKey, sweepVar, points]);
  const xVar = vars.find((v) => v.key === xKey);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span className="text-nuc-blue">📋</span> Wertetabelle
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
        <label className="flex items-center gap-1 text-[10px] text-text-muted">
          Punkte:
          <input
            type="number"
            min={5}
            max={500}
            value={points}
            onChange={(e) => setPoints(Math.max(5, Math.min(500, parseInt(e.target.value) || 20)))}
            className="w-14 bg-bg-card border border-border rounded px-1 py-0.5 text-xs font-mono text-text-primary focus:border-nuc-blue focus:outline-none"
          />
        </label>
      </div>

      <div className="max-h-[320px] overflow-auto rounded-lg border border-border/50">
        <table className="w-full text-xs font-mono">
          <thead className="sticky top-0 bg-bg-secondary">
            <tr>
              <th className="text-left px-3 py-2 text-text-muted border-b border-border">
                {xVar?.name ?? 'x'} [{xVar?.unit ?? ''}]
              </th>
              <th className="text-right px-3 py-2 text-text-muted border-b border-border">
                {outputName}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="border-b border-border/30 hover:bg-bg-hover/50">
                <td className="px-3 py-1.5 text-text-secondary">{fmt(row.x)}</td>
                <td className="px-3 py-1.5 text-right text-nuc-blue-light">{fmt(row.y)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
