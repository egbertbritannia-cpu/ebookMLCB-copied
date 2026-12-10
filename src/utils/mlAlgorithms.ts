export interface Point2D {
  x: number;
  y: number;
}

export interface LabeledPoint2D {
  x1: number;
  x2: number;
  label: 1 | -1;
}

/**
 * Chapter 3 Height (cm) vs Weight (kg) dataset from 3_linearregression.tex
 */
export const CHAPTER3_HEIGHT_WEIGHT: Point2D[] = [
  { x: 147, y: 49 },
  { x: 150, y: 50 },
  { x: 153, y: 51 },
  { x: 158, y: 54 },
  { x: 163, y: 58 },
  { x: 165, y: 59 },
  { x: 168, y: 60 },
  { x: 170, y: 62 },
  { x: 173, y: 63 },
  { x: 175, y: 64 },
  { x: 178, y: 66 },
  { x: 180, y: 67 },
  { x: 183, y: 68 },
];

export const CHAPTER3_OUTLIER: Point2D = { x: 150, y: 90 };

export interface RegressionModel {
  degree: number;
  lambda: number;
  meanX: number;
  scaleX: number;
  weights: number[]; // weights in normalized basis (1, z, z^2, ...)
  rawLinearSlope?: number;
  rawLinearIntercept?: number;
  mseLoss: number; // 1/(2N) * sum (y - y_hat)^2
  rmse: number;
}

/**
 * Solves A * w = b via Gaussian elimination with partial pivoting.
 */
export function solveLinearSystem(matrixA: number[][], vectorB: number[]): number[] {
  const n = vectorB.length;
  const aug = matrixA.map((row, i) => [...row, vectorB[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    let maxVal = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(aug[r][col]);
      if (val > maxVal) {
        maxVal = val;
        maxRow = r;
      }
    }

    if (maxRow !== col) {
      const tmp = aug[col];
      aug[col] = aug[maxRow];
      aug[maxRow] = tmp;
    }

    const pivot = Math.abs(aug[col][col]) < 1e-12 ? 1e-12 : aug[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = aug[r][col] / pivot;
      for (let c = col; c <= n; c++) {
        aug[r][c] -= factor * aug[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = aug[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= aug[i][j] * x[j];
    }
    const diag = Math.abs(aug[i][i]) < 1e-12 ? 1e-12 : aug[i][i];
    x[i] = sum / diag;
  }

  return x;
}

export function fitPolynomialRidge(
  points: Point2D[],
  degree: number = 1,
  lambda: number = 0
): RegressionModel {
  const n = points.length;
  if (n === 0) {
    return {
      degree,
      lambda,
      meanX: 0,
      scaleX: 1,
      weights: new Array(degree + 1).fill(0),
      mseLoss: 0,
      rmse: 0,
    };
  }

  const d = Math.max(1, Math.min(5, Math.floor(degree)));
  // For degree 1 and lambda === 0, use unscaled basis so weights directly match textbook [w_0, w_1]
  const useNormalized = d > 1;
  const meanX = useNormalized ? points.reduce((s, p) => s + p.x, 0) / n : 0;
  const rawRange =
    Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x));
  const scaleX = useNormalized ? Math.max(1, rawRange / 2) : 1;

  const dim = d + 1;
  const XtX: number[][] = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const Xty: number[] = new Array(dim).fill(0);

  for (const pt of points) {
    const z = (pt.x - meanX) / scaleX;
    const phi = new Array<number>(dim);
    phi[0] = 1;
    for (let j = 1; j < dim; j++) {
      phi[j] = phi[j - 1] * z;
    }

    for (let r = 0; r < dim; r++) {
      Xty[r] += phi[r] * pt.y;
      for (let c = 0; c < dim; c++) {
        XtX[r][c] += phi[r] * phi[c];
      }
    }
  }

  // Add Ridge penalty lambda * I (do not penalize bias w_0)
  for (let j = 1; j < dim; j++) {
    XtX[j][j] += lambda;
  }

  const weights = solveLinearSystem(XtX, Xty);

  let sqErrSum = 0;
  for (const pt of points) {
    const z = (pt.x - meanX) / scaleX;
    let pred = 0;
    let zPow = 1;
    for (let j = 0; j < dim; j++) {
      pred += weights[j] * zPow;
      zPow *= z;
    }
    const err = pt.y - pred;
    sqErrSum += err * err;
  }

  const mseLoss = sqErrSum / (2 * n);
  const rmse = Math.sqrt(sqErrSum / n);

  return {
    degree: d,
    lambda,
    meanX,
    scaleX,
    weights,
    rawLinearIntercept: d === 1 ? weights[0] : undefined,
    rawLinearSlope: d === 1 ? weights[1] : undefined,
    mseLoss,
    rmse,
  };
}

export function predictRegression(model: RegressionModel, x: number): number {
  const z = (x - model.meanX) / model.scaleX;
  let y = 0;
  let zPow = 1;
  for (let j = 0; j < model.weights.length; j++) {
    y += model.weights[j] * zPow;
    zPow *= z;
  }
  return y;
}

/* ==================== LAB 2: K-MEANS CLUSTERING ==================== */

export interface KMeansState {
  points: Point2D[];
  centroids: Point2D[];
  assignments: number[];
  stepCount: number;
  nextPhase: 'assign' | 'update' | 'converged';
  loss: number;
}

export function createDeterministicRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function generateKMeansBlobs(seed: number = 42): Point2D[] {
  const rand = createDeterministicRng(seed);
  const centers: Point2D[] = [
    { x: 2.2, y: 2.4 },
    { x: 7.4, y: 2.8 },
    { x: 4.8, y: 7.5 },
    { x: 2.4, y: 6.8 },
  ];
  const pts: Point2D[] = [];
  for (const c of centers) {
    for (let i = 0; i < 14; i++) {
      // Box-Muller-like sum of uniforms
      const dx = (rand() + rand() + rand() - 1.5) * 1.35;
      const dy = (rand() + rand() + rand() - 1.5) * 1.35;
      pts.push({
        x: Math.max(0.5, Math.min(9.5, c.x + dx)),
        y: Math.max(0.5, Math.min(9.5, c.y + dy)),
      });
    }
  }
  return pts;
}

export function computeKMeansLoss(
  points: Point2D[],
  centroids: Point2D[],
  assignments: number[]
): number {
  if (points.length === 0 || centroids.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const c = centroids[assignments[i]] ?? centroids[0];
    const dx = points[i].x - c.x;
    const dy = points[i].y - c.y;
    total += dx * dx + dy * dy;
  }
  return total / points.length;
}

export function initKMeans(points: Point2D[], k: number, seed: number = 101): KMeansState {
  const rand = createDeterministicRng(seed);
  const clampedK = Math.max(2, Math.min(6, k));
  const indices = points.map((_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }

  const centroids = indices.slice(0, clampedK).map((idx) => ({ ...points[idx] }));
  const assignments = points.map((p) => {
    let best = 0;
    let bestDist = Infinity;
    centroids.forEach((c, idx) => {
      const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = idx;
      }
    });
    return best;
  });

  return {
    points,
    centroids,
    assignments,
    stepCount: 0,
    nextPhase: 'update',
    loss: computeKMeansLoss(points, centroids, assignments),
  };
}

export function stepKMeans(state: KMeansState): KMeansState {
  if (state.nextPhase === 'converged') return state;

  if (state.nextPhase === 'assign') {
    let changed = false;
    const newAssignments = state.points.map((p, i) => {
      let best = 0;
      let bestDist = Infinity;
      state.centroids.forEach((c, idx) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = idx;
        }
      });
      if (best !== state.assignments[i]) changed = true;
      return best;
    });

    return {
      ...state,
      assignments: newAssignments,
      stepCount: state.stepCount + 1,
      nextPhase: changed ? 'update' : 'converged',
      loss: computeKMeansLoss(state.points, state.centroids, newAssignments),
    };
  }

  // Update centroids
  let maxMove = 0;
  const newCentroids = state.centroids.map((oldC, k) => {
    let sx = 0;
    let sy = 0;
    let count = 0;
    state.points.forEach((p, idx) => {
      if (state.assignments[idx] === k) {
        sx += p.x;
        sy += p.y;
        count++;
      }
    });
    if (count === 0) return oldC;
    const nx = sx / count;
    const ny = sy / count;
    maxMove = Math.max(maxMove, Math.hypot(nx - oldC.x, ny - oldC.y));
    return { x: nx, y: ny };
  });

  return {
    ...state,
    centroids: newCentroids,
    stepCount: state.stepCount + 1,
    nextPhase: maxMove < 1e-4 ? 'converged' : 'assign',
    loss: computeKMeansLoss(state.points, newCentroids, state.assignments),
  };
}

/* ==================== LAB 3: GRADIENT DESCENT (1D: x^2 + 10sin(x)) ==================== */

export interface GDStep1D {
  iter: number;
  x: number;
  fx: number;
  grad: number;
}

/**
 * Chapter 4 benchmark objective: f(x) = x^2 + 10 * sin(x)
 * Has local minimum near x ~ 3.8375 and global minimum near x* ~ -1.3064
 */
export function gdObjective1D(x: number): number {
  return x * x + 10 * Math.sin(x);
}

export function gdGradient1D(x: number): number {
  return 2 * x + 10 * Math.cos(x);
}

export function runGradientDescent1D(params: {
  x0: number;
  eta: number;
  gamma: number;
  method: 'vanilla' | 'momentum' | 'nag';
  steps: number;
}): GDStep1D[] {
  const { x0, eta, gamma, method, steps } = params;
  const history: GDStep1D[] = [];
  let x = x0;
  let v = 0;

  for (let t = 0; t <= steps; t++) {
    const fx = gdObjective1D(x);
    const g = gdGradient1D(x);
    history.push({ iter: t, x, fx, grad: g });

    if (method === 'vanilla') {
      x = x - eta * g;
    } else if (method === 'momentum') {
      v = gamma * v + eta * g;
      x = x - v;
    } else {
      // Nesterov Accelerated Gradient: lookahead at x - gamma * v
      const gLookahead = gdGradient1D(x - gamma * v);
      v = gamma * v + eta * gLookahead;
      x = x - v;
    }

    // Clamp explosion if learning rate is deliberately huge
    if (x > 20) x = 20;
    if (x < -20) x = -20;
  }

  return history;
}

/* ==================== LAB 4: PERCEPTRON & LOGISTIC REGRESSION ==================== */

export interface LinearClassifierState {
  w0: number;
  w1: number;
  w2: number;
  epoch: number;
  accuracy: number;
  crossEntropyLoss: number;
  misclassifiedCount: number;
}

export const BINARY_CLASS_DATASET: LabeledPoint2D[] = [
  { x1: 1.4, x2: 1.8, label: -1 },
  { x1: 2.0, x2: 1.3, label: -1 },
  { x1: 2.3, x2: 2.7, label: -1 },
  { x1: 1.8, x2: 3.3, label: -1 },
  { x1: 3.1, x2: 2.1, label: -1 },
  { x1: 3.4, x2: 1.4, label: -1 },
  { x1: 2.7, x2: 3.8, label: -1 },
  { x1: 3.9, x2: 2.9, label: -1 },
  { x1: 6.1, x2: 6.4, label: 1 },
  { x1: 6.8, x2: 5.5, label: 1 },
  { x1: 5.8, x2: 7.4, label: 1 },
  { x1: 7.3, x2: 6.9, label: 1 },
  { x1: 7.9, x2: 5.9, label: 1 },
  { x1: 6.5, x2: 8.1, label: 1 },
  { x1: 8.2, x2: 7.7, label: 1 },
  { x1: 5.4, x2: 6.1, label: 1 },
];

export function sigmoid(z: number): number {
  if (z >= 0) {
    const ez = Math.exp(-z);
    return 1 / (1 + ez);
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

export function evaluateLinearClassifier(
  data: LabeledPoint2D[],
  w0: number,
  w1: number,
  w2: number
): Pick<LinearClassifierState, 'accuracy' | 'crossEntropyLoss' | 'misclassifiedCount'> {
  if (data.length === 0) {
    return { accuracy: 1, crossEntropyLoss: 0, misclassifiedCount: 0 };
  }
  let correct = 0;
  let lossSum = 0;
  for (const pt of data) {
    const z = w0 + w1 * pt.x1 + w2 * pt.x2;
    const pred: 1 | -1 = z >= 0 ? 1 : -1;
    if (pred === pt.label) correct++;

    const y01 = pt.label === 1 ? 1 : 0;
    const p = Math.min(1 - 1e-9, Math.max(1e-9, sigmoid(z)));
    lossSum += -(y01 * Math.log(p) + (1 - y01) * Math.log(1 - p));
  }

  return {
    accuracy: correct / data.length,
    crossEntropyLoss: lossSum / data.length,
    misclassifiedCount: data.length - correct,
  };
}

export function initClassifier(data: LabeledPoint2D[]): LinearClassifierState {
  const w0 = 2.0;
  const w1 = -0.8;
  const w2 = 0.25;
  return {
    w0,
    w1,
    w2,
    epoch: 0,
    ...evaluateLinearClassifier(data, w0, w1, w2),
  };
}

export function stepClassifier(
  state: LinearClassifierState,
  data: LabeledPoint2D[],
  mode: 'pla' | 'logistic',
  lr: number
): LinearClassifierState {
  let { w0, w1, w2 } = state;

  if (mode === 'pla') {
    // Perform 1 epoch pass over misclassified samples (with bias scale matched to coordinate domain)
    for (const pt of data) {
      const z = w0 + w1 * pt.x1 + w2 * pt.x2;
      const pred = z >= 0 ? 1 : -1;
      if (pred !== pt.label) {
        w0 += lr * pt.label * 5;
        w1 += lr * pt.label * pt.x1;
        w2 += lr * pt.label * pt.x2;
      }
    }
  } else {
    // Full-batch Logistic Regression gradient step
    let g0 = 0;
    let g1 = 0;
    let g2 = 0;
    const n = Math.max(1, data.length);
    for (const pt of data) {
      const z = w0 + w1 * pt.x1 + w2 * pt.x2;
      const p = sigmoid(z);
      const y01 = pt.label === 1 ? 1 : 0;
      const diff = p - y01;
      g0 += diff * 5;
      g1 += diff * pt.x1;
      g2 += diff * pt.x2;
    }
    w0 -= (lr * g0) / n;
    w1 -= (lr * g1) / n;
    w2 -= (lr * g2) / n;
  }

  return {
    w0,
    w1,
    w2,
    epoch: state.epoch + 1,
    ...evaluateLinearClassifier(data, w0, w1, w2),
  };
}

/* ==================== LAB 5: 2D PCA & ORTHOGONAL SUBSPACE PROJECTION ==================== */

export interface PCA2DResult {
  mean: Point2D;
  covXX: number;
  covXY: number;
  covYY: number;
  lambda1: number;
  lambda2: number;
  u1: Point2D;
  u2: Point2D;
  optimalAngleDeg: number;
  maxExplainedRatio: number;
}

export interface ProjectedPCAState {
  angleDeg: number;
  axisUnit: Point2D;
  projectedPoints: Point2D[];
  retainedVariance: number;
  retainedRatio: number;
  reconstructionMse: number;
}

export function generateCorrelatedCloud2D(
  spreadMajor: number = 2.6,
  spreadMinor: number = 0.65,
  trueAngleDeg: number = 34,
  seed: number = 88
): Point2D[] {
  const rand = createDeterministicRng(seed);
  const rad = (trueAngleDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);
  const pts: Point2D[] = [];

  for (let i = 0; i < 34; i++) {
    const z1 = (rand() + rand() + rand() - 1.5) * 1.65 * spreadMajor;
    const z2 = (rand() + rand() + rand() - 1.5) * 1.65 * spreadMinor;
    const x = 5.0 + z1 * cosT - z2 * sinT;
    const y = 5.0 + z1 * sinT + z2 * cosT;
    pts.push({
      x: Math.max(0.6, Math.min(9.4, Number(x.toFixed(3)))),
      y: Math.max(0.6, Math.min(9.4, Number(y.toFixed(3)))),
    });
  }
  return pts;
}

export function computePCA2D(points: Point2D[]): PCA2DResult {
  const n = points.length;
  if (n === 0) {
    return {
      mean: { x: 5, y: 5 },
      covXX: 1,
      covXY: 0,
      covYY: 1,
      lambda1: 1,
      lambda2: 0,
      u1: { x: 1, y: 0 },
      u2: { x: 0, y: 1 },
      optimalAngleDeg: 0,
      maxExplainedRatio: 1,
    };
  }

  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  sxx /= n;
  sxy /= n;
  syy /= n;

  const trace = sxx + syy;
  const diff = (sxx - syy) / 2;
  const disc = Math.sqrt(diff * diff + sxy * sxy);
  const lambda1 = Math.max(0, trace / 2 + disc);
  const lambda2 = Math.max(0, trace / 2 - disc);

  let vx = 1;
  let vy = 0;
  if (Math.abs(sxy) > 1e-9) {
    vx = lambda1 - syy;
    vy = sxy;
  } else if (syy > sxx) {
    vx = 0;
    vy = 1;
  }
  const norm = Math.hypot(vx, vy) || 1;
  vx /= norm;
  vy /= norm;

  // Canonicalize angle into [0, 180)
  if (vy < 0 || (Math.abs(vy) < 1e-9 && vx < 0)) {
    vx = -vx;
    vy = -vy;
  }

  const angleRad = Math.atan2(vy, vx);
  const optimalAngleDeg = ((angleRad * 180) / Math.PI + 180) % 180;
  const totalVar = Math.max(1e-9, lambda1 + lambda2);

  return {
    mean: { x: meanX, y: meanY },
    covXX: sxx,
    covXY: sxy,
    covYY: syy,
    lambda1,
    lambda2,
    u1: { x: vx, y: vy },
    u2: { x: -vy, y: vx },
    optimalAngleDeg,
    maxExplainedRatio: lambda1 / totalVar,
  };
}

export function projectPointsOntoAngle(
  points: Point2D[],
  pca: PCA2DResult,
  angleDeg: number
): ProjectedPCAState {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const n = Math.max(1, points.length);

  let varSum = 0;
  let errSum = 0;
  const projectedPoints: Point2D[] = points.map((p) => {
    const dx = p.x - pca.mean.x;
    const dy = p.y - pca.mean.y;
    const scalar = dx * ux + dy * uy;
    const projX = pca.mean.x + scalar * ux;
    const projY = pca.mean.y + scalar * uy;
    varSum += scalar * scalar;
    errSum += (p.x - projX) ** 2 + (p.y - projY) ** 2;
    return { x: projX, y: projY };
  });

  const retainedVariance = varSum / n;
  const totalVar = Math.max(1e-9, pca.lambda1 + pca.lambda2);

  return {
    angleDeg,
    axisUnit: { x: ux, y: uy },
    projectedPoints,
    retainedVariance,
    retainedRatio: Math.min(1, retainedVariance / totalVar),
    reconstructionMse: errSum / n,
  };
}

/* ==================== CONCEPT VISUALIZER HELPERS (KNN, BIAS-VARIANCE, RAVINE GD) ==================== */

export interface KNNDemoPoint {
  x: number;
  y: number;
  cls: 'A' | 'B' | 'C';
}

export const KNN_IRIS_LIKE_DATASET: KNNDemoPoint[] = [
  { x: 1.8, y: 2.2, cls: 'A' },
  { x: 2.3, y: 1.7, cls: 'A' },
  { x: 2.6, y: 2.9, cls: 'A' },
  { x: 1.6, y: 3.1, cls: 'A' },
  { x: 3.0, y: 2.1, cls: 'A' },
  { x: 2.2, y: 3.6, cls: 'A' },
  { x: 5.0, y: 6.8, cls: 'B' },
  { x: 4.3, y: 7.5, cls: 'B' },
  { x: 5.6, y: 7.9, cls: 'B' },
  { x: 3.9, y: 6.4, cls: 'B' },
  { x: 5.9, y: 6.5, cls: 'B' },
  { x: 4.8, y: 8.2, cls: 'B' },
  { x: 7.5, y: 3.0, cls: 'C' },
  { x: 8.1, y: 2.4, cls: 'C' },
  { x: 7.0, y: 4.1, cls: 'C' },
  { x: 8.4, y: 3.9, cls: 'C' },
  { x: 6.7, y: 2.5, cls: 'C' },
  { x: 7.8, y: 4.6, cls: 'C' },
];

export function computeKNNNeighbors(
  dataset: KNNDemoPoint[],
  query: Point2D,
  k: number
): {
  neighbors: Array<KNNDemoPoint & { dist: number }>;
  radius: number;
  predictedClass: 'A' | 'B' | 'C';
  votes: Record<'A' | 'B' | 'C', number>;
} {
  const clampedK = Math.max(1, Math.min(dataset.length, Math.floor(k)));
  const sorted = dataset
    .map((pt) => ({
      ...pt,
      dist: Math.hypot(pt.x - query.x, pt.y - query.y),
    }))
    .sort((a, b) => a.dist - b.dist);

  const neighbors = sorted.slice(0, clampedK);
  const votes: Record<'A' | 'B' | 'C', number> = { A: 0, B: 0, C: 0 };
  for (const nb of neighbors) {
    votes[nb.cls]++;
  }

  let predictedClass: 'A' | 'B' | 'C' = neighbors[0]?.cls ?? 'A';
  let bestCount = -1;
  for (const c of ['A', 'B', 'C'] as const) {
    if (votes[c] > bestCount) {
      bestCount = votes[c];
      predictedClass = c;
    }
  }

  return {
    neighbors,
    radius: neighbors[neighbors.length - 1]?.dist ?? 0.5,
    predictedClass,
    votes,
  };
}

export interface BiasVariancePoint {
  complexity: number;
  trainError: number;
  valError: number;
  biasSq: number;
  variance: number;
}

export function evaluateBiasVarianceTradeoff(regLambda: number = 0): BiasVariancePoint[] {
  const curves: BiasVariancePoint[] = [];
  for (let d = 1; d <= 9; d++) {
    const effectiveComplexity = Math.max(1, d / (1 + regLambda * 0.45));
    const biasSq = 0.62 * Math.exp(-0.55 * (effectiveComplexity - 1));
    const variance = 0.035 * Math.pow(effectiveComplexity, 1.85) * (1 / (1 + regLambda * 0.35));
    const irreducible = 0.08;
    const trainError = Math.max(0.03, 0.58 * Math.exp(-0.48 * (d - 1)) + regLambda * 0.04);
    const valError = irreducible + biasSq + variance;
    curves.push({
      complexity: d,
      trainError: Number(trainError.toFixed(4)),
      valError: Number(valError.toFixed(4)),
      biasSq: Number(biasSq.toFixed(4)),
      variance: Number(variance.toFixed(4)),
    });
  }
  return curves;
}

export function runRavine2DOptimization(params: {
  eta: number;
  gamma: number;
  steps: number;
}): Point2D[] {
  // Elongated quadratic ravine: f(w1, w2) = 0.5 * w1^2 + 7 * w2^2
  let w1 = -4.4;
  let w2 = 2.5;
  let v1 = 0;
  let v2 = 0;
  const path: Point2D[] = [{ x: w1, y: w2 }];

  for (let t = 0; t < params.steps; t++) {
    const g1 = w1;
    const g2 = 14 * w2;
    v1 = params.gamma * v1 + params.eta * g1;
    v2 = params.gamma * v2 + params.eta * g2;
    w1 = Math.max(-5.2, Math.min(5.2, w1 - v1));
    w2 = Math.max(-3.3, Math.min(3.3, w2 - v2));
    path.push({ x: w1, y: w2 });
  }
  return path;
}

