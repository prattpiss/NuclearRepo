/**
 * 1D Time-Independent Schrödinger Equation solver.
 *
 * Uses finite-difference discretization of  -ℏ²/(2m) ψ'' + V(x) ψ = E ψ
 * on a uniform grid, then finds eigenvalues/eigenvectors via the
 * tri-diagonal QR algorithm (simple power-iteration variant for lowest states).
 */

export interface SchrodingerPotential {
  id: string;
  name: string;
  nameDe: string;
  /** V(x) expression as mathjs string — variable `x` and params */
  vExpr: string;
  /** Domain [xMin, xMax] in natural units (nm or Å) */
  domain: [number, number];
  /** Parameter names / defaults */
  params: { key: string; name: string; unit: string; value: number; min: number; max: number }[];
  /** Number of eigenvalues to find */
  nEigen: number;
}

export const POTENTIALS: SchrodingerPotential[] = [
  {
    id: 'infinite-well',
    name: 'Infinite Square Well',
    nameDe: 'Unendlich tiefer Potentialtopf',
    vExpr: '0',
    domain: [0, 1],
    params: [
      { key: 'L', name: 'Kastenbreite', unit: 'nm', value: 1, min: 0.1, max: 5 },
    ],
    nEigen: 6,
  },
  {
    id: 'harmonic',
    name: 'Quantum Harmonic Oscillator',
    nameDe: 'Harmonischer Oszillator',
    vExpr: '0.5 * k * (x - x0)^2',
    domain: [-3, 3],
    params: [
      { key: 'k', name: 'Federkonstante', unit: 'eV/nm²', value: 50, min: 1, max: 200 },
      { key: 'x0', name: 'Gleichgewichtslage', unit: 'nm', value: 0, min: -2, max: 2 },
    ],
    nEigen: 6,
  },
  {
    id: 'finite-well',
    name: 'Finite Square Well',
    nameDe: 'Endlich tiefer Potentialtopf',
    vExpr: 'abs(x) > L/2 ? V0 : 0',
    domain: [-2, 2],
    params: [
      { key: 'L', name: 'Topfbreite', unit: 'nm', value: 1, min: 0.2, max: 3 },
      { key: 'V0', name: 'Topftiefe', unit: 'eV', value: 10, min: 1, max: 50 },
    ],
    nEigen: 5,
  },
  {
    id: 'double-well',
    name: 'Double Well',
    nameDe: 'Doppelmuldenpotential',
    vExpr: 'a * (x^2 - d^2)^2',
    domain: [-3, 3],
    params: [
      { key: 'a', name: 'Barrierenstärke', unit: 'eV/nm⁴', value: 5, min: 0.5, max: 20 },
      { key: 'd', name: 'Muldenabstand', unit: 'nm', value: 1, min: 0.3, max: 2 },
    ],
    nEigen: 6,
  },
];

export interface SchrodingerResult {
  /** Grid points */
  x: number[];
  /** Potential V(x) values */
  V: number[];
  /** Eigenvalues (energies) in eV */
  energies: number[];
  /** Eigenfunctions ψ_n(x), normalized — wavefunctions[n][i] */
  wavefunctions: number[][];
}

/**
 * Solve the 1D Schrödinger equation for the lowest `nEigen` states.
 *
 * Uses finite differences on N grid points with Dirichlet BCs (ψ=0 at boundaries).
 * Units: x in nm, E in eV, m = electron mass.
 * ℏ²/(2m) ≈ 0.0381 eV·nm² for electron.
 */
export function solveSchrodinger1D(
  potential: SchrodingerPotential,
  paramValues: Record<string, number>,
  N = 200
): SchrodingerResult {
  const [xMin, xMax] = potential.domain;
  const dx = (xMax - xMin) / (N + 1);
  const hbar2_2m = 0.0381; // ℏ²/(2m_e) in eV·nm²

  // Build grid and potential
  const x: number[] = [];
  const V: number[] = [];

  // Simple potential evaluator (no mathjs dependency for performance)
  const evalV = buildPotentialFn(potential.vExpr, potential.params.map((p) => p.key), paramValues);

  for (let i = 0; i < N; i++) {
    const xi = xMin + (i + 1) * dx;
    x.push(xi);
    V.push(evalV(xi));
  }

  // Build H matrix (tridiagonal): H[i][i] = 2*T + V[i], H[i][i±1] = -T
  const T = hbar2_2m / (dx * dx);
  const diag = new Float64Array(N);
  const offDiag = new Float64Array(N - 1);

  for (let i = 0; i < N; i++) {
    diag[i] = 2 * T + V[i];
  }
  for (let i = 0; i < N - 1; i++) {
    offDiag[i] = -T;
  }

  // Solve tridiagonal eigenvalue problem using QL algorithm
  const { eigenvalues, eigenvectors } = tridiagonalEigen(diag, offDiag, potential.nEigen);

  // Normalize eigenfunctions
  const wavefunctions: number[][] = [];
  for (let n = 0; n < eigenvalues.length; n++) {
    const psi = eigenvectors[n];
    let norm = 0;
    for (let i = 0; i < N; i++) norm += psi[i] * psi[i] * dx;
    const scale = 1 / Math.sqrt(norm);
    wavefunctions.push(psi.map((v) => v * scale));
  }

  return {
    x,
    V,
    energies: eigenvalues,
    wavefunctions,
  };
}

/** Build a fast potential evaluation function from a simple expression string */
function buildPotentialFn(
  expr: string,
  _paramKeys: string[],
  paramValues: Record<string, number>
): (x: number) => number {
  // For safety and performance, use Function constructor with sanitized inputs.
  // The expr only contains math operations and parameter names.
  const allParams = { ...paramValues, pi: Math.PI, e: Math.E };
  const paramNames = Object.keys(allParams);
  const paramVals = Object.values(allParams);

  try {
    // Replace common math functions
    let jsExpr = expr
      .replace(/\^/g, '**')
      .replace(/\babs\b/g, 'Math.abs')
      .replace(/\bsqrt\b/g, 'Math.sqrt')
      .replace(/\bexp\b/g, 'Math.exp')
      .replace(/\blog\b/g, 'Math.log')
      .replace(/\bsin\b/g, 'Math.sin')
      .replace(/\bcos\b/g, 'Math.cos');

    // Sanitize: only allow valid math characters
    if (/[^a-zA-Z0-9_.+\-*/() ?:><!=&|,\s]/.test(jsExpr)) {
      return () => 0;
    }

    const fn = new Function('x', ...paramNames, `"use strict"; return (${jsExpr});`);
    return (x: number) => {
      try {
        const val = fn(x, ...paramVals);
        return isFinite(val) ? val : 0;
      } catch {
        return 0;
      }
    };
  } catch {
    return () => 0;
  }
}

/**
 * Tridiagonal symmetric matrix eigenvalue solver (implicit QL with shifts).
 * Returns the lowest `nWanted` eigenvalues and corresponding eigenvectors.
 */
function tridiagonalEigen(
  diag: Float64Array,
  offDiag: Float64Array,
  nWanted: number
): { eigenvalues: number[]; eigenvectors: number[][] } {
  const n = diag.length;
  // Copy arrays
  const d = new Float64Array(diag);
  const e = new Float64Array(n);
  for (let i = 0; i < n - 1; i++) e[i] = offDiag[i];
  e[n - 1] = 0;

  // Eigenvector matrix (identity initially)
  const z: number[][] = [];
  for (let i = 0; i < n; i++) {
    z[i] = new Array(n).fill(0);
    z[i][i] = 1;
  }

  // QL algorithm with implicit shifts
  const maxIter = 30;
  for (let l = 0; l < n; l++) {
    let iter = 0;
    let m: number;
    do {
      for (m = l; m < n - 1; m++) {
        const dd = Math.abs(d[m]) + Math.abs(d[m + 1]);
        if (Math.abs(e[m]) + dd === dd) break;
      }
      if (m !== l) {
        if (iter++ >= maxIter) break;
        let g = (d[l + 1] - d[l]) / (2 * e[l]);
        let r = Math.sqrt(g * g + 1);
        g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r));
        let s = 1, c = 1, p = 0;
        for (let i = m - 1; i >= l; i--) {
          let f = s * e[i];
          const b = c * e[i];
          r = Math.sqrt(f * f + g * g);
          e[i + 1] = r;
          if (r === 0) {
            d[i + 1] -= p;
            e[m] = 0;
            break;
          }
          s = f / r;
          c = g / r;
          g = d[i + 1] - p;
          r = (d[i] - g) * s + 2 * c * b;
          p = s * r;
          d[i + 1] = g + p;
          g = c * r - b;
          // Accumulate eigenvectors
          for (let k = 0; k < n; k++) {
            f = z[k][i + 1];
            z[k][i + 1] = s * z[k][i] + c * f;
            z[k][i] = c * z[k][i] - s * f;
          }
        }
        d[l] -= p;
        e[l] = g;
        e[m] = 0;
      }
    } while (m !== l);
  }

  // Sort eigenvalues (ascending) and collect lowest nWanted
  const indices = Array.from({ length: n }, (_, i) => i);
  indices.sort((a, b) => d[a] - d[b]);

  const nOut = Math.min(nWanted, n);
  const eigenvalues: number[] = [];
  const eigenvectors: number[][] = [];

  for (let k = 0; k < nOut; k++) {
    const idx = indices[k];
    eigenvalues.push(d[idx]);
    const vec: number[] = [];
    for (let i = 0; i < n; i++) vec.push(z[i][idx]);
    eigenvectors.push(vec);
  }

  return { eigenvalues, eigenvectors };
}
