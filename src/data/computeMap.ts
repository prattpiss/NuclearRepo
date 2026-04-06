/**
 * Compute expressions for the Formula Explorer.
 * Each entry maps a formula ID to a mathjs expression string,
 * the output variable key, and a mapping from compute-keys → display symbols.
 *
 * Formulas not listed here still work in the Explorer —
 * users can write/paste their own expression in the code editor.
 */

export interface ComputeEntry {
  /** mathjs expression to evaluate */
  expr: string;
  /** The output variable (key in vars map) */
  out: string;
  /** Map: variable-key-in-expression → LaTeX symbol from formula.variables */
  vars: Record<string, string>;
}

export const computeMap: Record<string, ComputeEntry> = {
  /* ═══ Ch 1: Fundamentals ════════════════════════════════ */
  'energy-momentum': {
    expr: 'sqrt((p * c)^2 + (m0 * c^2)^2)',
    out: 'E',
    vars: { E: 'E', p: 'p', m0: 'm_0', c: 'c' },
  },
  'mass-energy': {
    expr: 'dm * c^2',
    out: 'EB',
    vars: { EB: 'E_B', dm: '\\Delta m', c: 'c' },
  },
  'lorentz-transform': {
    expr: '1 / sqrt(1 - (v / c)^2)',
    out: 'gamma',
    vars: { gamma: '\\gamma', v: 'v', c: 'c' },
  },

  /* ═══ Ch 2: Quantum Mechanics ═══════════════════════════ */
  'heisenberg-uncertainty': {
    expr: 'hbar / (2 * dp)',
    out: 'dx',
    vars: { dx: '\\Delta x', dp: '\\Delta p', hbar: '\\hbar' },
  },
  'particle-in-box': {
    expr: 'n^2 * pi^2 * hbar^2 / (2 * m * L^2)',
    out: 'En',
    vars: { En: 'E_n', n: 'n', hbar: '\\hbar', m: 'm', L: 'L' },
  },
  'harmonic-oscillator': {
    expr: '(n + 0.5) * hbar * omega',
    out: 'En',
    vars: { En: 'E_n', n: 'n', hbar: '\\hbar', omega: '\\omega' },
  },
  'tunnel-transmission': {
    expr: 'exp(-2 * sqrt(2 * m * (V0 - E)) / hbar * a)',
    out: 'T',
    vars: { T: 'T', m: 'm', V0: 'V_0', E: 'E', hbar: '\\hbar', a: 'a' },
  },
  'hydrogen-energy': {
    expr: '-13.6 / n^2',
    out: 'En',
    vars: { En: 'E_n', n: 'n' },
  },
  'fermis-golden-rule': {
    expr: '2 * pi / hbar * M^2 * rho',
    out: 'Gamma',
    vars: { Gamma: '\\Gamma', hbar: '\\hbar', M: '|M_{fi}|', rho: '\\rho(E_f)' },
  },

  /* ═══ Ch 3: Atomic & Molecular ═════════════════════════ */
  'rydberg-formula': {
    expr: 'R * (1/n1^2 - 1/n2^2)',
    out: 'nu',
    vars: { nu: '\\tilde{\\nu}', R: 'R_\\infty', n1: 'n_1', n2: 'n_2' },
  },
  'doppler-broadening': {
    expr: 'nu0 * sqrt(8 * kB * T * log(2) / (m * c^2))',
    out: 'dnu',
    vars: { dnu: '\\Delta\\nu_D', nu0: '\\nu_0', kB: 'k_B', T: 'T', m: 'm', c: 'c' },
  },
  'molecular-vibration': {
    expr: '1 / (2 * pi) * sqrt(k / mu)',
    out: 'nu',
    vars: { nu: '\\nu_{\\text{vib}}', k: 'k', mu: '\\mu' },
  },

  /* ═══ Ch 4: Nuclear Physics ════════════════════════════ */
  'bethe-weizsaecker': {
    expr: 'aV * A - aS * A^(2/3) - aC * Z * (Z - 1) / A^(1/3) - aA * (A - 2*Z)^2 / A',
    out: 'EB',
    vars: {
      EB: 'E_B', aV: 'a_V', aS: 'a_S', aC: 'a_C', aA: 'a_A',
      A: 'A', Z: 'Z',
    },
  },
  'decay-law': {
    expr: 'N0 * exp(-log(2) / t_half * t)',
    out: 'N',
    vars: { N: 'N(t)', N0: 'N_0', t_half: 't_{1/2}', t: 't' },
  },
  'gamow-factor': {
    expr: 'exp(-2 * pi * Z1 * Z2 * e^2 / (4 * pi * eps0 * hbar * v))',
    out: 'G',
    vars: { G: 'G', Z1: 'Z_1', Z2: 'Z_2', e: 'e', eps0: '\\varepsilon_0', hbar: '\\hbar', v: 'v' },
  },
  'q-value': {
    expr: '(mR + mx - mY - my) * 931.494',
    out: 'Q',
    vars: { Q: 'Q', mR: 'm_R', mx: 'm_x', mY: 'm_Y', my: 'm_y' },
  },
  'four-factor-formula': {
    expr: 'eta * f * p * eps',
    out: 'kinf',
    vars: { kinf: 'k_\\infty', eta: '\\eta', f: 'f', p: 'p', eps: '\\varepsilon' },
  },
  'lawson-criterion': {
    expr: 'n * T * tauE',
    out: 'nTtau',
    vars: { nTtau: 'n T \\tau_E', n: 'n', T: 'T', tauE: '\\tau_E' },
  },

  /* ═══ Ch 5: Radiation ═════════════════════════════════ */
  'compton-wavelength': {
    expr: 'h / (me * c) * (1 - cos(theta))',
    out: 'dlambda',
    vars: { dlambda: '\\Delta\\lambda', h: 'h', me: 'm_e', c: 'c', theta: '\\theta' },
  },
  'exponential-attenuation': {
    expr: 'I0 * exp(-mu * x)',
    out: 'I',
    vars: { I: 'I(x)', I0: 'I_0', mu: '\\mu', x: 'x' },
  },
  'absorbed-dose': {
    expr: 'dE / dm',
    out: 'D',
    vars: { D: 'D', dE: 'dE', dm: 'dm' },
  },
  'equivalent-dose': {
    expr: 'wR * D',
    out: 'H',
    vars: { H: 'H', wR: 'w_R', D: 'D' },
  },

  /* ═══ Ch 6: Fission Technology ═════════════════════════ */
  'mass-balance-enrich': {
    expr: 'F * (xF - xW) / (xP - xW)',
    out: 'P',
    vars: { P: 'P', F: 'F', xF: 'x_F', xP: 'x_P', xW: 'x_W' },
  },
  'burnup': {
    expr: 'Pth * t / mHM',
    out: 'BU',
    vars: { BU: 'B', Pth: 'P_{th}', t: 't', mHM: 'm_{HM}' },
  },
  'carnot-efficiency': {
    expr: '1 - TL / TH',
    out: 'eta',
    vars: { eta: '\\eta_C', TL: 'T_L', TH: 'T_H' },
  },
  'rankine-efficiency': {
    expr: '(h1 - h2) / (h1 - h3)',
    out: 'eta',
    vars: { eta: '\\eta_{th}', h1: 'h_1', h2: 'h_2', h3: 'h_3' },
  },
  'dnbr': {
    expr: 'qCHF / qlocal',
    out: 'DNBR',
    vars: { DNBR: 'DNBR', qCHF: "q''_{CHF}", qlocal: "q''_{local}" },
  },

  /* ═══ Ch 7: Fusion & MHD ═══════════════════════════════ */
  'debye-length': {
    expr: 'sqrt(eps0 * kB * Te / (ne * e^2))',
    out: 'lambdaD',
    vars: { lambdaD: '\\lambda_D', eps0: '\\varepsilon_0', kB: 'k_B', Te: 'T_e', ne: 'n_e', e: 'e' },
  },
  'plasma-frequency': {
    expr: 'sqrt(ne * e^2 / (eps0 * me))',
    out: 'omega_pe',
    vars: { omega_pe: '\\omega_{pe}', ne: 'n_e', e: 'e', eps0: '\\varepsilon_0', me: 'm_e' },
  },
  'larmor-radius': {
    expr: 'm * v_perp / (abs(q) * B)',
    out: 'rL',
    vars: { rL: 'r_L', m: 'm', v_perp: 'v_\\perp', q: 'q', B: 'B' },
  },
  'alfven-velocity': {
    expr: 'B / sqrt(mu0 * rho)',
    out: 'vA',
    vars: { vA: 'v_A', B: 'B', mu0: '\\mu_0', rho: '\\rho' },
  },
  'plasma-beta': {
    expr: '2 * mu0 * n * kB * T / B^2',
    out: 'beta',
    vars: { beta: '\\beta', mu0: '\\mu_0', n: 'n', kB: 'k_B', T: 'T', B: 'B' },
  },
  'lawson-triple': {
    expr: 'n * T * tauE',
    out: 'nTtau',
    vars: { nTtau: 'n T \\tau_E', n: 'n', T: 'T', tauE: '\\tau_E' },
  },

  /* ═══ Ch 8: Thermodynamics & Fluids ═════════════════════ */
  'bernoulli': {
    expr: 'p + 0.5 * rho * v^2 + rho * g * h',
    out: 'ptot',
    vars: { ptot: 'p_{total}', p: 'p', rho: '\\rho', v: 'v', g: 'g', h: 'h' },
  },
  'reynolds-number': {
    expr: 'rho * v * L / mu',
    out: 'Re',
    vars: { Re: 'Re', rho: '\\rho', v: 'v', L: 'L', mu: '\\mu' },
  },
  'prandtl-number': {
    expr: 'cp * mu / k',
    out: 'Pr',
    vars: { Pr: 'Pr', cp: 'c_p', mu: '\\mu', k: 'k' },
  },
  'grashof-number': {
    expr: 'g * beta * dT * L^3 / nu^2',
    out: 'Gr',
    vars: { Gr: 'Gr', g: 'g', beta: '\\beta', dT: '\\Delta T', L: 'L', nu: '\\nu' },
  },
  'fourier-law': {
    expr: '-k * A * dT / dx',
    out: 'Qdot',
    vars: { Qdot: '\\dot{Q}', k: 'k', A: 'A', dT: '\\Delta T', dx: '\\Delta x' },
  },
  'stefan-boltzmann': {
    expr: 'eps * sigma * A * T^4',
    out: 'P',
    vars: { P: 'P', eps: '\\varepsilon', sigma: '\\sigma', A: 'A', T: 'T' },
  },

  /* ═══ Ch 9: Electrodynamics & Superconductivity ═════════ */
  'solenoid-inductance': {
    expr: 'mu0 * N^2 * A / l',
    out: 'L',
    vars: { L: 'L', mu0: '\\mu_0', N: 'N', A: 'A', l: '\\ell' },
  },
  'magnetic-energy': {
    expr: '0.5 * L * I^2',
    out: 'Emag',
    vars: { Emag: 'E_{mag}', L: 'L', I: 'I' },
  },
  'london-penetration': {
    expr: 'sqrt(m / (mu0 * ns * e^2))',
    out: 'lambdaL',
    vars: { lambdaL: '\\lambda_L', m: 'm', mu0: '\\mu_0', ns: 'n_s', e: 'e' },
  },
  'bcs-gap': {
    expr: '3.528 * kB * Tc',
    out: 'Delta0',
    vars: { Delta0: '\\Delta_0', kB: 'k_B', Tc: 'T_c' },
  },
  'josephson-ac': {
    expr: '2 * e * V / h',
    out: 'f',
    vars: { f: 'f_J', e: 'e', V: 'V', h: 'h' },
  },
  'flux-quantum': {
    expr: 'h / (2 * e)',
    out: 'Phi0',
    vars: { Phi0: '\\Phi_0', h: 'h', e: 'e' },
  },

  /* ═══ Ch 10: Materials ═════════════════════════════════ */
  'bragg-diffraction': {
    expr: 'lambda / (2 * sin(theta))',
    out: 'd',
    vars: { d: 'd', lambda: '\\lambda', theta: '\\theta' },
  },
  'hooke-law': {
    expr: 'E * eps',
    out: 'sigma',
    vars: { sigma: '\\sigma', E: 'E', eps: '\\varepsilon' },
  },
  'norton-creep': {
    expr: 'A * sigma^n * exp(-Q / (R * T))',
    out: 'eps_dot',
    vars: { eps_dot: '\\dot{\\varepsilon}', A: 'A', sigma: '\\sigma', n: 'n', Q: 'Q', R: 'R', T: 'T' },
  },
  'drude-conductivity': {
    expr: 'n * e^2 * tau / m',
    out: 'sigma',
    vars: { sigma: '\\sigma', n: 'n', e: 'e', tau: '\\tau', m: 'm' },
  },
  'fermi-energy': {
    expr: 'hbar^2 / (2 * m) * (3 * pi^2 * n)^(2/3)',
    out: 'EF',
    vars: { EF: 'E_F', hbar: '\\hbar', m: 'm', n: 'n' },
  },

  /* ═══ Ch 11: Medical Technology ════════════════════════ */
  'lq-model': {
    expr: 'exp(-(alpha * D + beta * D^2))',
    out: 'S',
    vars: { S: 'S', alpha: '\\alpha', beta: '\\beta', D: 'D' },
  },
  'bed': {
    expr: 'n * d * (1 + d / (alpha_beta))',
    out: 'BED',
    vars: { BED: 'BED', n: 'n', d: 'd', alpha_beta: '\\alpha/\\beta' },
  },
  'rbe': {
    expr: 'D_ref / D_test',
    out: 'RBE',
    vars: { RBE: 'RBE', D_ref: 'D_{ref}', D_test: 'D_{test}' },
  },
  'larmor-frequency': {
    expr: 'gamma * B0 / (2 * pi)',
    out: 'f0',
    vars: { f0: 'f_0', gamma: '\\gamma', B0: 'B_0' },
  },
  'hounsfield': {
    expr: '1000 * (mu - mu_w) / mu_w',
    out: 'HU',
    vars: { HU: 'HU', mu: '\\mu', mu_w: '\\mu_w' },
  },

  /* ═══ Ch 12: Automation & Control ═════════════════════ */
  'shannon-sampling': {
    expr: '2 * fmax',
    out: 'fs',
    vars: { fs: 'f_s', fmax: 'f_{max}' },
  },
  'peaking-factor': {
    expr: 'qmax / qavg',
    out: 'Fq',
    vars: { Fq: 'F_q', qmax: 'q_{max}', qavg: '\\bar{q}' },
  },

  /* ═══ Ch 13: Safety & Waste ════════════════════════════ */
  'ccf-beta': {
    expr: 'beta_ccf * Q_ind',
    out: 'Q_ccf',
    vars: { Q_ccf: 'Q_{CCF}', beta_ccf: '\\beta_{CCF}', Q_ind: 'Q_{ind}' },
  },
  'loca-critical-flow': {
    expr: 'Cd * A * sqrt(2 * rho * (p1 - p2))',
    out: 'mdot',
    vars: { mdot: '\\dot{m}', Cd: 'C_d', A: 'A', rho: '\\rho', p1: 'p_1', p2: 'p_2' },
  },
  'decay-heat-ans': {
    expr: 'P0 * 0.066 * (t^(-0.2) - (t + t0)^(-0.2))',
    out: 'Pdecay',
    vars: { Pdecay: 'P_{decay}', P0: 'P_0', t: 't', t0: 't_0' },
  },
  'waste-activity': {
    expr: 'A0 * exp(-log(2) / t_half * t)',
    out: 'A',
    vars: { A: 'A(t)', A0: 'A_0', t_half: 't_{1/2}', t: 't' },
  },

  /* ═══ Ch 14: Costs & Personnel ═════════════════════════ */
  'annuity-factor': {
    expr: 'r * (1 + r)^n / ((1 + r)^n - 1)',
    out: 'kd',
    vars: { kd: 'k_d', r: 'r', n: 'n' },
  },
  'capacity-factor': {
    expr: 'E_actual / (P_nom * 8760) * 100',
    out: 'CF',
    vars: { CF: 'CF', E_actual: 'E_{\\text{tatsächlich}}', P_nom: 'P_{\\text{nenn}}' },
  },
  'swu-cost': {
    expr: 'U * p_SWU / mP',
    out: 'C_enrich',
    vars: { C_enrich: 'C_{\\text{Anr.}}', U: 'U', p_SWU: 'p_{\\text{SWU}}', mP: 'm_P' },
  },
};
