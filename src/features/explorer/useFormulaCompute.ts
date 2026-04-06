import { useState, useCallback, useMemo, useEffect } from 'react';
import { evaluate, parse } from 'mathjs';
import type { Formula, Variable } from '../../types';
import { computeMap } from '../../data/computeMap';

export interface VarState {
  key: string;
  symbol: string;
  name: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  description: string;
}

/** Sanitise a KaTeX symbol into a valid mathjs identifier */
export function symbolToKey(sym: string): string {
  return sym
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\(dot|hat|bar|vec|tilde)\{([^}]*)\}/g, '$2')
    .replace(/\{([^}]*)\}/g, '$1')
    .replace(/[\\^_{}() ·]/g, '_')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    || 'x';
}

function smartStep(min: number, max: number): number {
  const range = max - min;
  if (range === 0) return 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(range)) - 2);
  return Math.max(magnitude, Number.MIN_VALUE);
}

function defaultValue(v: Variable): number {
  const [lo, hi] = v.typicalRange;
  if (lo === hi) return lo;
  // geometric mean for ranges spanning orders of magnitude
  if (lo > 0 && hi / lo > 100) return Math.sqrt(lo * hi);
  return (lo + hi) / 2;
}

export interface ComputeResult {
  value: number | null;
  error: string | null;
}

/** resolve compute expression + variable mapping for a formula */
function resolveCompute(formula: Formula) {
  // 1. formula-level overrides
  if (formula.compute) {
    return {
      expr: formula.compute,
      computeVars: formula.computeVars ?? {},
      computeVar: formula.computeVar ?? null,
    };
  }
  // 2. global compute map
  const entry = computeMap[formula.id];
  if (entry) {
    return {
      expr: entry.expr,
      computeVars: entry.vars,
      computeVar: entry.out,
    };
  }
  return { expr: '', computeVars: {} as Record<string, string>, computeVar: null };
}

export function useFormulaCompute(formula: Formula | null) {
  const resolved = useMemo(() => formula ? resolveCompute(formula) : null, [formula]);

  const initVars = useMemo<VarState[]>(() => {
    if (!formula || !resolved) return [];
    const cvars = resolved.computeVars;
    const reverseMap = Object.fromEntries(
      Object.entries(cvars).map(([k, v]) => [v, k])
    );
    // exclude the output variable
    const outputSymbol = resolved.computeVar
      ? (cvars[resolved.computeVar] ?? resolved.computeVar)
      : null;

    return formula.variables
      .filter((v) => v.symbol !== outputSymbol)
      .map((v) => {
        const key = reverseMap[v.symbol] || symbolToKey(v.symbol);
        const [lo, hi] = v.typicalRange;
        return {
          key,
          symbol: v.symbol,
          name: v.name,
          unit: v.unit,
          value: defaultValue(v),
          min: lo,
          max: hi,
          step: smartStep(lo, hi),
          description: v.description,
        };
      });
  }, [formula, resolved]);

  const [vars, setVars] = useState<VarState[]>(initVars);
  const [expression, setExpression] = useState(resolved?.expr ?? '');

  // Re-sync when formula changes (navigating between formulas)
  useEffect(() => {
    setVars(initVars);
    setExpression(resolved?.expr ?? '');
  }, [initVars, resolved]);

  const updateVar = useCallback((key: string, value: number) => {
    setVars((prev) => prev.map((v) => (v.key === key ? { ...v, value } : v)));
  }, []);

  const updateVarRange = useCallback(
    (key: string, min: number, max: number) => {
      setVars((prev) =>
        prev.map((v) =>
          v.key === key
            ? { ...v, min, max, step: smartStep(min, max) }
            : v
        )
      );
    },
    []
  );

  const compute = useCallback(
    (overrides?: Record<string, number>): ComputeResult => {
      if (!expression.trim()) return { value: null, error: 'Kein Ausdruck definiert' };
      try {
        const scope: Record<string, number> = {};
        for (const v of vars) scope[v.key] = v.value;
        if (overrides) Object.assign(scope, overrides);
        const result = evaluate(expression, scope);
        const num = typeof result === 'object' && result !== null
          ? Number(result.valueOf())
          : Number(result);
        if (!isFinite(num)) return { value: null, error: 'Ergebnis ist nicht endlich' };
        return { value: num, error: null };
      } catch (e: unknown) {
        return { value: null, error: (e as Error).message };
      }
    },
    [expression, vars]
  );

  const sweepVar = useCallback(
    (key: string, points = 200): { x: number; y: number }[] => {
      const v = vars.find((v) => v.key === key);
      if (!v || !expression.trim()) return [];
      const data: { x: number; y: number }[] = [];
      const step = (v.max - v.min) / (points - 1);
      for (let i = 0; i < points; i++) {
        const x = v.min + step * i;
        const r = compute({ [key]: x });
        if (r.value !== null) data.push({ x, y: r.value });
      }
      return data;
    },
    [vars, expression, compute]
  );

  const isExprValid = useMemo(() => {
    if (!expression.trim()) return false;
    try {
      parse(expression);
      return true;
    } catch {
      return false;
    }
  }, [expression]);

  return {
    vars,
    setVars,
    updateVar,
    updateVarRange,
    expression,
    setExpression,
    compute,
    sweepVar,
    isExprValid,
  };
}
