/**
 * Numerical ODE integrator (RK4) for time-domain differential equations.
 *
 * Supports systems of first-order ODEs:  dy/dt = f(t, y, params)
 * where y can be a vector of state variables.
 */
import { evaluate } from 'mathjs';

export interface OdeConfig {
  /** State variable keys in the expression scope, e.g. ['n', 'C'] */
  stateKeys: string[];
  /** Time variable key, e.g. 't' */
  timeKey: string;
  /** RHS expressions (one per state variable), e.g. ['(rho - beta) / Lambda * n + lambda * C', '...'] */
  rhs: string[];
  /** Default initial conditions for each state variable */
  y0: number[];
  /** Default time span [t0, tEnd] */
  tSpan: [number, number];
}

export interface OdeResult {
  /** Time values */
  t: number[];
  /** State trajectories: y[stateIdx][timeIdx] */
  y: number[][];
}

/**
 * 4th-order Runge-Kutta integrator.
 * @param config  ODE configuration (RHS expressions, state keys, etc.)
 * @param params  Parameter values for non-state, non-time variables
 * @param y0Override  Optional override for initial conditions
 * @param tSpanOverride  Optional override for time span
 * @param steps  Number of time steps (default 500)
 */
export function solveODE(
  config: OdeConfig,
  params: Record<string, number>,
  y0Override?: number[],
  tSpanOverride?: [number, number],
  steps = 500
): OdeResult {
  const { stateKeys, timeKey, rhs } = config;
  const y0 = y0Override ?? config.y0;
  const [t0, tEnd] = tSpanOverride ?? config.tSpan;
  const n = stateKeys.length;
  const dt = (tEnd - t0) / steps;

  const tArr: number[] = [t0];
  const yArr: number[][] = stateKeys.map((_, i) => [y0[i]]);

  const y = [...y0];

  function evalRHS(t: number, state: number[]): number[] {
    const scope: Record<string, number> = { ...params, [timeKey]: t };
    for (let i = 0; i < n; i++) scope[stateKeys[i]] = state[i];
    return rhs.map((expr) => {
      try {
        const raw = evaluate(expr, scope);
        const val = typeof raw === 'object' && raw !== null
          ? Number(raw.valueOf())
          : Number(raw);
        return isFinite(val) ? val : 0;
      } catch {
        return 0;
      }
    });
  }

  for (let step = 0; step < steps; step++) {
    const t = t0 + step * dt;

    const k1 = evalRHS(t, y);
    const y2 = y.map((yi, i) => yi + 0.5 * dt * k1[i]);
    const k2 = evalRHS(t + 0.5 * dt, y2);
    const y3 = y.map((yi, i) => yi + 0.5 * dt * k2[i]);
    const k3 = evalRHS(t + 0.5 * dt, y3);
    const y4 = y.map((yi, i) => yi + dt * k3[i]);
    const k4 = evalRHS(t + dt, y4);

    for (let i = 0; i < n; i++) {
      y[i] += (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    }

    tArr.push(t + dt);
    for (let i = 0; i < n; i++) {
      yArr[i].push(y[i]);
    }
  }

  return { t: tArr, y: yArr };
}

/**
 * Analytical solution for the Bloch relaxation equations.
 * Mz(t) = M0 * (1 - exp(-t/T1))   (recovery from Mz=0)
 * Mxy(t) = Mxy0 * exp(-t/T2)       (decay from Mxy0)
 */
export function solveBlochAnalytical(
  T1: number,
  T2: number,
  M0: number,
  Mxy0: number,
  tEnd: number,
  steps = 500
): OdeResult {
  const t: number[] = [];
  const Mz: number[] = [];
  const Mxy: number[] = [];
  const dt = tEnd / steps;
  for (let i = 0; i <= steps; i++) {
    const ti = i * dt;
    t.push(ti);
    Mz.push(M0 * (1 - Math.exp(-ti / T1)));
    Mxy.push(Mxy0 * Math.exp(-ti / T2));
  }
  return { t, y: [Mz, Mxy] };
}
