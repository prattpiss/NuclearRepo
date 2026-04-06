/**
 * ODE configurations for differential-equation-based formulas.
 * Each entry defines the state variables, RHS expressions, and defaults
 * so the Explorer can numerically integrate and plot time-domain trajectories.
 */
import type { OdeConfig } from '../features/explorer/odeSolver';

export interface OdeComputeEntry {
  /** ODE config for the RK4 solver */
  ode: OdeConfig;
  /** Labels for each state variable (for legend) */
  stateLabels: string[];
  /** Units for each state variable */
  stateUnits: string[];
  /** Extra parameter descriptions (non-state, non-time) that map to formula variables */
  paramVars: Record<string, string>;
  /** Time variable display name */
  timeLabel: string;
  /** Time unit */
  timeUnit: string;
}

export const odeMap: Record<string, OdeComputeEntry> = {
  /* ── Point Kinetics (simplified: 1 delayed group) ──────── */
  'point-kinetics': {
    ode: {
      stateKeys: ['n', 'C'],
      timeKey: 't',
      rhs: [
        '(rho - beta) / Lambda * n + lambda_d * C',
        'beta / Lambda * n - lambda_d * C',
      ],
      y0: [1e10, 3e9],
      tSpan: [0, 10],
    },
    stateLabels: ['n (Neutronendichte)', 'C (Vorläuferkerne)'],
    stateUnits: ['m⁻³', 'm⁻³'],
    paramVars: {
      rho: '\\rho',
      beta: '\\beta',
      Lambda: '\\Lambda',
      lambda_d: '\\lambda_d',
    },
    timeLabel: 'Zeit',
    timeUnit: 's',
  },

  /* ── Xenon Poisoning ───────────────────────────────────── */
  'xenon-poisoning': {
    ode: {
      stateKeys: ['NI', 'NXe'],
      timeKey: 't',
      rhs: [
        'gamma_I * Sigma_f * Phi - lambda_I * NI',
        'gamma_Xe * Sigma_f * Phi + lambda_I * NI - (lambda_Xe + sigma_aXe * Phi) * NXe',
      ],
      y0: [0, 0],
      tSpan: [0, 172800], // 48h in seconds
    },
    stateLabels: ['N_I (Iod-135)', 'N_Xe (Xenon-135)'],
    stateUnits: ['m⁻³', 'm⁻³'],
    paramVars: {
      gamma_I: '\\gamma_I',
      gamma_Xe: '\\gamma_{Xe}',
      Sigma_f: '\\Sigma_f',
      Phi: '\\Phi',
      lambda_I: '\\lambda_I',
      lambda_Xe: '\\lambda_{Xe}',
      sigma_aXe: '\\sigma_{a,Xe}',
    },
    timeLabel: 'Zeit',
    timeUnit: 's',
  },

  /* ── Bloch Relaxation (MRI) ────────────────────────────── */
  'bloch-relaxation': {
    ode: {
      stateKeys: ['Mz', 'Mxy'],
      timeKey: 't',
      rhs: [
        '-(Mz - M0) / T1',
        '-Mxy / T2',
      ],
      y0: [0, 1],
      tSpan: [0, 5000], // 5000 ms
    },
    stateLabels: ['M_z (longitudinal)', 'M_xy (transversal)'],
    stateUnits: ['–', '–'],
    paramVars: {
      T1: 'T_1',
      T2: 'T_2',
      M0: 'M_0',
    },
    timeLabel: 'Zeit',
    timeUnit: 'ms',
  },

  /* ── Radioactive Decay (already has algebraic, but ODE shows dynamics) ── */
  'decay-law': {
    ode: {
      stateKeys: ['N'],
      timeKey: 't',
      rhs: ['-log(2) / t_half * N'],
      y0: [1e6],
      tSpan: [0, 100],
    },
    stateLabels: ['N(t)'],
    stateUnits: ['–'],
    paramVars: { t_half: 't_{1/2}' },
    timeLabel: 'Zeit',
    timeUnit: 's',
  },

  /* ── Laser Rate Equations (3-Level) ────────────────────── */
  'rate-equations-laser': {
    ode: {
      stateKeys: ['n_1', 'n_2'],
      timeKey: 't',
      rhs: [
        '-W_12 * n_1 + (A_21 + W_21) * n_2 + n_2 / tau',
        'W_12 * n_1 - (A_21 + W_21) * n_2 - n_2 / tau',
      ],
      y0: [1e24, 1e20],
      tSpan: [0, 1e-6],
    },
    stateLabels: ['n₁ (unteres Niveau)', 'n₂ (oberes Niveau)'],
    stateUnits: ['m⁻³', 'm⁻³'],
    paramVars: {
      W_12: 'W_{12}',
      W_21: 'W_{21}',
      A_21: 'A_{21}',
      tau: '\\tau',
    },
    timeLabel: 'Zeit',
    timeUnit: 's',
  },

  /* ── Bateman Equations (3-nuclide chain A→B→C) ─────── */
  'bateman-equations': {
    ode: {
      stateKeys: ['N1', 'N2', 'N3'],
      timeKey: 't',
      rhs: [
        '-lambda1 * N1',
        'lambda1 * N1 - lambda2 * N2',
        'lambda2 * N2 - lambda3 * N3',
      ],
      y0: [1e6, 0, 0],
      tSpan: [0, 100],
    },
    stateLabels: ['N₁ (Mutternuklid)', 'N₂ (Tochternuklid)', 'N₃ (Enkelnuklid)'],
    stateUnits: ['–', '–', '–'],
    paramVars: {
      lambda1: '\\lambda_1',
      lambda2: '\\lambda_2',
      lambda3: '\\lambda_3',
    },
    timeLabel: 'Zeit',
    timeUnit: 's',
  },
};
