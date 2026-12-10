import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BINARY_CLASS_DATASET,
  CHAPTER3_HEIGHT_WEIGHT,
  computeKNNNeighbors,
  computePCA2D,
  evaluateBiasVarianceTradeoff,
  fitPolynomialRidge,
  generateCorrelatedCloud2D,
  generateKMeansBlobs,
  initClassifier,
  initKMeans,
  KNN_IRIS_LIKE_DATASET,
  predictRegression,
  projectPointsOntoAngle,
  runGradientDescent1D,
  stepClassifier,
  stepKMeans,
} from './mlAlgorithms';

test('Chapter 3 Height-Weight linear regression matches textbook closed-form weights', () => {
  const model = fitPolynomialRidge(CHAPTER3_HEIGHT_WEIGHT, 1, 0);
  assert.ok(model.rawLinearSlope !== undefined);
  assert.ok(model.rawLinearIntercept !== undefined);
  // Textbook 3_linearregression.tex lines 488-489: w_1 = 0.55920496, w_0 = -33.73541021
  assert.ok(Math.abs(model.rawLinearSlope! - 0.55920496) < 1e-5);
  assert.ok(Math.abs(model.rawLinearIntercept! - -33.73541021) < 1e-4);

  // Textbook prediction for 155cm -> 52.94kg, 160cm -> 55.74kg
  assert.ok(Math.abs(predictRegression(model, 155) - 52.94) < 0.02);
  assert.ok(Math.abs(predictRegression(model, 160) - 55.74) < 0.02);
});

test('K-Means alternating steps monotonically decrease or preserve objective loss until convergence', () => {
  const pts = generateKMeansBlobs(42);
  let state = initKMeans(pts, 3, 77);
  let prevLoss = state.loss;

  for (let i = 0; i < 20 && state.nextPhase !== 'converged'; i++) {
    state = stepKMeans(state);
    assert.ok(state.loss <= prevLoss + 1e-9);
    prevLoss = state.loss;
  }
  assert.equal(state.nextPhase, 'converged');
});

test('Momentum / NAG escapes local minimum on f(x) = x^2 + 10sin(x) from x0 = 5 while Vanilla GD gets stuck', () => {
  const vanilla = runGradientDescent1D({
    x0: 5,
    eta: 0.1,
    gamma: 0.9,
    method: 'vanilla',
    steps: 60,
  });
  const nag = runGradientDescent1D({
    x0: 5,
    eta: 0.1,
    gamma: 0.9,
    method: 'nag',
    steps: 80,
  });

  const vanillaEnd = vanilla[vanilla.length - 1];
  const nagEnd = nag[nag.length - 1];

  // Vanilla gets stuck in positive local minimum around x ~ 3.8375, whereas NAG reaches global minimum near x* ~ -1.3064
  assert.ok(vanillaEnd.x > 3.5);
  assert.ok(Math.abs(nagEnd.x - -1.3064) < 0.15);
  assert.ok(nagEnd.fx < vanillaEnd.fx);
});

test('Perceptron (PLA) reaches 100% accuracy on linearly separable binary dataset', () => {
  let state = initClassifier(BINARY_CLASS_DATASET);
  for (let i = 0; i < 40 && state.misclassifiedCount > 0; i++) {
    state = stepClassifier(state, BINARY_CLASS_DATASET, 'pla', 0.2);
  }
  assert.equal(state.accuracy, 1);
  assert.equal(state.misclassifiedCount, 0);
});

test('2D PCA finds orthonormal principal axes that maximize projected variance and minimize reconstruction MSE', () => {
  const cloud = generateCorrelatedCloud2D(2.8, 0.55, 36, 88);
  const pca = computePCA2D(cloud);

  // Eigenvectors u1 and u2 are orthogonal and unit length
  const dot = pca.u1.x * pca.u2.x + pca.u1.y * pca.u2.y;
  assert.ok(Math.abs(dot) < 1e-9);
  assert.ok(Math.abs(Math.hypot(pca.u1.x, pca.u1.y) - 1) < 1e-9);
  assert.ok(pca.lambda1 > pca.lambda2);

  const optimalProj = projectPointsOntoAngle(cloud, pca, pca.optimalAngleDeg);
  const orthProj = projectPointsOntoAngle(cloud, pca, (pca.optimalAngleDeg + 90) % 180);

  assert.ok(optimalProj.retainedVariance > orthProj.retainedVariance);
  assert.ok(optimalProj.reconstructionMse < orthProj.reconstructionMse);
  assert.ok(Math.abs(optimalProj.retainedRatio - pca.maxExplainedRatio) < 1e-5);
});

test('KNN voting and Bias-Variance U-curve behave consistently across hyperparameter ranges', () => {
  const resA = computeKNNNeighbors(KNN_IRIS_LIKE_DATASET, { x: 2.1, y: 2.3 }, 3);
  assert.equal(resA.predictedClass, 'A');
  assert.equal(resA.neighbors.length, 3);

  const bv = evaluateBiasVarianceTradeoff(0);
  // Validation error exhibits classic U-shape: optimal around intermediate degree (3-4), higher at d=1 and d=9
  const minVal = Math.min(...bv.map((p) => p.valError));
  assert.ok(bv[0].valError > minVal);
  assert.ok(bv[bv.length - 1].valError > minVal);
});

