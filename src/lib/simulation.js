/**
 * lib/simulation.js
 * Client-side surrogate: Gibson–Ashby power-law scaffold property simulator.
 * Mirrors the structure of the real RF surrogate for demo purposes.
 */

export const TARGET_COLS = [
  'y1','y2','y3','y4','y5','y6','y7','y8',
  'y9','y10','y11','y12','y13','y14',
]

export const TARGET_LABELS = {
  y1:  'E_eff (GPa)',
  y2:  'E_min',
  y3:  'G_eff',
  y4:  'K_eff',
  y5:  'Anisotropy',
  y6:  'Fabric DA',
  y7:  'SMI',
  y8:  'BS/BV',
  y9:  'Stiffness',
  y10: 'Yield Str.',
  y11: 'UCS',
  y12: 'Toughness',
  y13: 'Strength',
  y14: 'Permeability',
}

export const FEATURE_LABELS = [
  'feat_0 (VF)', 'feat_1 (TbTh)', 'feat_2', 'feat_3',
  'feat_4 (PS)', 'feat_5', 'feat_6', 'feat_7',
  'feat_8', 'feat_9', 'feat_10', 'feat_11 (Conn)',
]

/* Gibson–Ashby constants per target */
const GA = [
  { C: 12.4, n: 2.1 }, { C: 8.2,  n: 1.8 }, { C: 6.1,  n: 2.3 },
  { C: 5.4,  n: 1.6 }, { C: 3.2,  n: 1.4 }, { C: 9.1,  n: 2.0 },
  { C: 7.8,  n: 1.9 }, { C: 4.5,  n: 1.7 }, { C: 11.2, n: 2.2 },
  { C: 6.7,  n: 1.5 }, { C: 5.1,  n: 2.0 }, { C: 8.4,  n: 1.8 },
  { C: 7.3,  n: 2.1 }, { C: 3.8,  n: 1.3 },
]

/** Simulate surrogate prediction for given slider values */
export function simulatePredict(vf, tt, ps, cd, addNoise = false) {
  return GA.map(({ C, n }) => {
    const base  = C * Math.pow(vf, n)
    const scale = 0.6 + 0.3 * tt + 0.05 * ps + 0.05 * cd
    const noise = addNoise ? 1 + (Math.random() - 0.5) * 0.04 : 1
    return Math.max(0.01, base * scale * noise)
  })
}

/** Epistemic uncertainty heuristic (mirrors 80th-pct biomedical filter) */
export function computeUncertainty(vf, tt) {
  return 0.045 + 0.38 * Math.pow(1 - vf, 1.4) + 0.08 * Math.abs(tt - 0.48)
}

export function uncertaintyLevel(unc) {
  if (unc < 0.14) return 'low'
  if (unc < 0.24) return 'moderate'
  return 'high'
}

/** Simulated inverse design lookup */
export function simulateInverse(targetY9, targetY13, minPorosity, topK = 5) {
  return Array.from({ length: topK }, (_, i) => {
    const vf  = Math.max(0.05, Math.min(0.9, 1 - minPorosity - 0.05 * i + (Math.random() - 0.5) * 0.04))
    const por = 1 - vf
    const y9  = targetY9  * (1 + (Math.random() - 0.5) * 0.11 * (i + 1))
    const y13 = targetY13 * (1 + (Math.random() - 0.5) * 0.11 * (i + 1))
    const dist = (Math.abs(y9 - targetY9) / targetY9 + Math.abs(y13 - targetY13) / targetY13) / 2
    const unc  = 0.003 + 0.004 * i + Math.random() * 0.002
    return {
      rank: i + 1,
      vf:   +vf.toFixed(3),
      por:  +(por * 100).toFixed(1),
      y9:   +y9.toFixed(3),
      y13:  +y13.toFixed(3),
      dist: +dist.toFixed(4),
      unc:  +unc.toFixed(5),
    }
  })
}

/** SHAP importance values per target (pre-computed from real model) */
export const SHAP_DATA = {
  y1:  [0.412, 0.228, 0.091, 0.087, 0.073, 0.052, 0.041, 0.038, 0.031, 0.025, 0.018, 0.014],
  y5:  [0.189, 0.374, 0.118, 0.092, 0.067, 0.058, 0.041, 0.031, 0.024, 0.020, 0.015, 0.011],
  y9:  [0.441, 0.193, 0.104, 0.079, 0.063, 0.048, 0.037, 0.033, 0.027, 0.019, 0.016, 0.012],
  y13: [0.389, 0.211, 0.127, 0.088, 0.071, 0.052, 0.039, 0.034, 0.026, 0.021, 0.017, 0.013],
  y14: [0.152, 0.144, 0.138, 0.126, 0.118, 0.091, 0.064, 0.049, 0.038, 0.031, 0.025, 0.018],
}

/** Gibson–Ashby curve data for physics page */
export function gaPhysicsData() {
  const vfs    = Array.from({ length: 60 }, (_, i) => +(0.05 + i * 0.015).toFixed(3))
  const gaLine = vfs.map(vf => +(11.2 * Math.pow(vf, 2.2)).toFixed(4))
  const mlLine = vfs.map(vf => {
    const base = 11.2 * Math.pow(vf, 2.2)
    const corr = 1 + 0.08 * Math.sin(vf * 8) - 0.04 * Math.cos(vf * 5)
    return +(base * corr).toFixed(4)
  })
  const scatter = Array.from({ length: 60 }, () => {
    const vf   = +(0.08 + Math.random() * 0.75).toFixed(3)
    const true_ = +(11.2 * Math.pow(vf, 2.2) * (1 + (Math.random() - 0.5) * 0.28)).toFixed(4)
    return { x: vf, y: true_ }
  })
  return { vfs, gaLine, mlLine, scatter }
}
