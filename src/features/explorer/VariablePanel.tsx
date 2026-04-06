import { KaTeX } from '../../components/KaTeX';
import type { VarState } from './useFormulaCompute';

interface VariablePanelProps {
  vars: VarState[];
  updateVar: (key: string, value: number) => void;
  updateVarRange: (key: string, min: number, max: number) => void;
}

function formatSci(n: number): string {
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 0.01 && abs < 1e6) return n.toPrecision(4);
  return n.toExponential(3);
}

export function VariablePanel({ vars, updateVar, updateVarRange }: VariablePanelProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
        <span className="text-nuc-blue">⚙</span> Variablen
      </h3>
      {vars.map((v) => {
        const pct = v.max === v.min ? 50 : ((v.value - v.min) / (v.max - v.min)) * 100;
        return (
          <div key={v.key} className="space-y-1.5 bg-bg-secondary p-3 rounded-lg border border-border/50">
            {/* header row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <KaTeX math={v.symbol} className="text-nuc-blue-light shrink-0" />
                <span className="text-xs text-text-muted truncate">{v.name}</span>
              </div>
              <span className="text-xs font-mono text-nuc-green-light shrink-0">
                [{v.unit}]
              </span>
            </div>

            {/* value input */}
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={v.value}
                onChange={(e) => {
                  const n = parseFloat(e.target.value);
                  if (isFinite(n)) updateVar(v.key, n);
                }}
                className="flex-1 bg-bg-card border border-border rounded px-2 py-1 text-xs font-mono text-text-primary
                  focus:border-nuc-blue focus:outline-none"
                step={v.step}
              />
            </div>

            {/* slider */}
            <input
              type="range"
              min={v.min}
              max={v.max}
              step={v.step}
              value={Math.max(v.min, Math.min(v.max, v.value))}
              onChange={(e) => updateVar(v.key, parseFloat(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-nuc-blue
                [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(26,115,232,0.5)] [&::-webkit-slider-thumb]:cursor-pointer"
              style={{
                background: `linear-gradient(to right, #1a73e8 0%, #1a73e8 ${pct}%, #2d3548 ${pct}%, #2d3548 100%)`,
              }}
            />

            {/* range editors */}
            <div className="flex items-center gap-1 text-[10px] font-mono text-text-muted">
              <span>min:</span>
              <input
                type="number"
                value={v.min}
                onChange={(e) => {
                  const n = parseFloat(e.target.value);
                  if (isFinite(n)) updateVarRange(v.key, n, v.max);
                }}
                className="w-20 bg-transparent border-b border-border text-text-muted px-1 focus:border-nuc-blue focus:outline-none"
              />
              <span className="mx-1">max:</span>
              <input
                type="number"
                value={v.max}
                onChange={(e) => {
                  const n = parseFloat(e.target.value);
                  if (isFinite(n)) updateVarRange(v.key, v.min, n);
                }}
                className="w-20 bg-transparent border-b border-border text-text-muted px-1 focus:border-nuc-blue focus:outline-none"
              />
              <span className="ml-auto">{formatSci(v.value)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
