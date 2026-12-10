import React, { useMemo, useState } from 'react';
import type { ChapterMeta, LabId } from '../types';
import {
  computeKNNNeighbors,
  computePCA2D,
  evaluateBiasVarianceTradeoff,
  generateCorrelatedCloud2D,
  KNN_IRIS_LIKE_DATASET,
  projectPointsOntoAngle,
  runRavine2DOptimization,
  sigmoid,
} from '../utils/mlAlgorithms';
import { CornerFiligree } from './ClassicalArt';

interface ChapterConceptVisualizerProps {
  chapter: ChapterMeta;
  onOpenLab: (labId: LabId) => void;
}

/**
 * Embedded interactive mathematical diagram matched to each Part of the textbook,
 * allowing readers to directly manipulate geometric and statistical parameters while reading.
 */
export const ChapterConceptVisualizer: React.FC<ChapterConceptVisualizerProps> = ({
  chapter,
  onOpenLab,
}) => {
  const partId = chapter.partId;

  /* ---- Part 0 & Part I: Bias-Variance & Overfitting Explorer ---- */
  const [bvComplexity, setBvComplexity] = useState<number>(3);
  const [bvLambda, setBvLambda] = useState<number>(0);
  const bvCurves = useMemo(() => evaluateBiasVarianceTradeoff(bvLambda), [bvLambda]);

  /* ---- Part II: Jensen's Inequality & Convex Function Chord ---- */
  const [jensenTheta, setJensenTheta] = useState<number>(0.42);

  /* ---- Part III: Interactive KNN Voronoi Radius & Voting ---- */
  const [knnK, setKnnK] = useState<number>(3);
  const [knnQuery, setKnnQuery] = useState<{ x: number; y: number }>({ x: 4.5, y: 4.4 });
  const knnResult = useMemo(
    () => computeKNNNeighbors(KNN_IRIS_LIKE_DATASET, knnQuery, knnK),
    [knnQuery, knnK]
  );

  /* ---- Part IV: 2D Ravine Contour Oscillation vs Momentum ---- */
  const [ravineEta, setRavineEta] = useState<number>(0.12);
  const [ravineGamma, setRavineGamma] = useState<number>(0.72);
  const ravineVanilla = useMemo(
    () => runRavine2DOptimization({ eta: ravineEta, gamma: 0, steps: 22 }),
    [ravineEta]
  );
  const ravineMomentum = useMemo(
    () => runRavine2DOptimization({ eta: ravineEta, gamma: ravineGamma, steps: 22 }),
    [ravineEta, ravineGamma]
  );

  /* ---- Part V: Neural Activation & Backprop Gradient Tangent ---- */
  const [actFn, setActFn] = useState<'sigmoid' | 'tanh' | 'relu'>('sigmoid');
  const [actZ, setActZ] = useState<number>(0.8);

  /* ---- Part VI: Utility Matrix Latent Factor Recommendation ---- */
  const [userSciFi, setUserSciFi] = useState<number>(0.85);
  const [userDrama, setUserDrama] = useState<number>(0.35);

  /* ---- Part VII: PCA Orthogonal Projection Angle ---- */
  const pcaCloud = useMemo(() => generateCorrelatedCloud2D(2.6, 0.62, 34, 88), []);
  const pcaStats = useMemo(() => computePCA2D(pcaCloud), [pcaCloud]);
  const [pcaAngle, setPcaAngle] = useState<number>(34);
  const pcaProj = useMemo(
    () => projectPointsOntoAngle(pcaCloud, pcaStats, pcaAngle),
    [pcaCloud, pcaStats, pcaAngle]
  );

  return (
    <section
      aria-label="Mô hình trực quan hóa khái niệm trong chương"
      className="relative my-8 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 sm:p-6"
    >
      <CornerFiligree />

      {/* ==================== PART 0 & PART I: BIAS-VARIANCE & OVERFITTING ==================== */}
      {(partId === 'part-0' || partId === 'part-1') && (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <p className="text-xs text-[var(--accent-bronze)] font-medium">
                Bàn vẽ Trực quan · Cân bằng Bias–Variance & Khái quát hóa
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                Quan hệ giữa Độ phức tạp Mô hình, Sai số Huấn luyện & Kiểm định
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenLab('linear-regression')}
              className="text-xs font-medium text-[var(--accent-lapis)] hover:underline whitespace-nowrap shrink-0"
            >
              Mở mô phỏng Hồi quy đầy đủ →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7">
              <svg
                viewBox="0 0 420 220"
                aria-label="Đồ thị đường cong chữ U của sai số kiểm định theo bậc phức tạp"
                className="w-full h-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)]"
              >
                {/* Coordinate grid */}
                {[45, 95, 145, 185].map((y) => (
                  <line
                    key={y}
                    x1={42}
                    y1={y}
                    x2={396}
                    y2={y}
                    stroke="var(--border-hairline)"
                    strokeDasharray="3 3"
                  />
                ))}
                {/* Train curve */}
                <path
                  d={bvCurves
                    .map((pt, i) => {
                      const x = 48 + ((pt.complexity - 1) / 8) * 340;
                      const y = 188 - Math.min(1.1, pt.trainError) * 135;
                      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="var(--accent-lapis)"
                  strokeWidth="2.2"
                />
                {/* Validation U-curve */}
                <path
                  d={bvCurves
                    .map((pt, i) => {
                      const x = 48 + ((pt.complexity - 1) / 8) * 340;
                      const y = 188 - Math.min(1.15, pt.valError) * 135;
                      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="var(--accent-crimson)"
                  strokeWidth="2.4"
                />
                {/* Current complexity vertical cursor */}
                {(() => {
                  const cur = bvCurves[bvComplexity - 1] ?? bvCurves[2];
                  const cx = 48 + ((cur.complexity - 1) / 8) * 340;
                  const ty = 188 - Math.min(1.1, cur.trainError) * 135;
                  const vy = 188 - Math.min(1.15, cur.valError) * 135;
                  return (
                    <g>
                      <line
                        x1={cx}
                        y1={24}
                        x2={cx}
                        y2={190}
                        stroke="var(--accent-bronze)"
                        strokeWidth="1.4"
                        strokeDasharray="4 3"
                      />
                      <circle cx={cx} cy={ty} r="4.8" fill="var(--accent-lapis)" />
                      <circle cx={cx} cy={vy} r="5.2" fill="var(--accent-crimson)" />
                    </g>
                  );
                })()}
                <text x={52} y={206} className="fill-[var(--ink-muted)] text-[10px] font-code">
                  d=1 (Underfit)
                </text>
                <text x={188} y={206} className="fill-[var(--ink-muted)] text-[10px] font-code">
                  d=4 (Cân bằng)
                </text>
                <text x={320} y={206} className="fill-[var(--ink-muted)] text-[10px] font-code">
                  d=9 (Overfit)
                </text>
              </svg>
            </div>

            <div className="md:col-span-5 space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="concept-bv-degree">Độ phức tạp mô hình (Bậc d)</label>
                  <span className="font-code tabular-nums">d = {bvComplexity}</span>
                </div>
                <input
                  id="concept-bv-degree"
                  type="range"
                  min={1}
                  max={9}
                  step={1}
                  value={bvComplexity}
                  onChange={(e) => setBvComplexity(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="concept-bv-lambda">Chính quy hóa L2 (Weight Decay λ)</label>
                  <span className="font-code tabular-nums">λ = {bvLambda.toFixed(1)}</span>
                </div>
                <input
                  id="concept-bv-lambda"
                  type="range"
                  min={0}
                  max={3}
                  step={0.2}
                  value={bvLambda}
                  onChange={(e) => setBvLambda(Number(e.target.value))}
                  className="w-full accent-[var(--accent-bronze)]"
                />
              </div>

              {(() => {
                const cur = bvCurves[bvComplexity - 1] ?? bvCurves[2];
                const regime =
                  bvComplexity <= 2
                    ? '▲ Chưa khớp (High Bias)'
                    : bvComplexity >= 6 && bvLambda < 0.8
                    ? '▲ Quá khớp (High Variance)'
                    : '● Vùng tối ưu khái quát hóa';
                return (
                  <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] space-y-1">
                    <p className="font-semibold text-[var(--ink-primary)]">{regime}</p>
                    <p className="font-code tabular-nums text-[var(--ink-secondary)]">
                      Train: {cur.trainError.toFixed(3)} · Val: {cur.valError.toFixed(3)}
                    </p>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ==================== PART II: JENSEN'S INEQUALITY & CONVEXITY ==================== */}
      {partId === 'part-2' && (
        <div>
          <div className="mb-3">
            <p className="text-xs text-[var(--accent-bronze)] font-medium">
              Bàn vẽ Trực quan · Giải tích & Hình học Lồi
            </p>
            <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
              Bất đẳng thức Jensen trên Hàm lồi: f(θx₁ + (1−θ)x₂) ≤ θf(x₁) + (1−θ)f(x₂)
            </h3>
          </div>

          {(() => {
            const x1 = -2.2;
            const x2 = 2.6;
            const f = (x: number) => 0.28 * x * x + 0.15 * x + 0.4;
            const xTheta = jensenTheta * x1 + (1 - jensenTheta) * x2;
            const fCurve = f(xTheta);
            const fChord = jensenTheta * f(x1) + (1 - jensenTheta) * f(x2);
            const mapX = (x: number) => 52 + ((x + 3) / 6) * 320;
            const mapY = (y: number) => 186 - (y / 3.2) * 145;

            const pathPts: string[] = [];
            for (let i = 0; i <= 60; i++) {
              const xv = -2.8 + (i / 60) * 5.6;
              pathPts.push(
                `${i === 0 ? 'M' : 'L'}${mapX(xv).toFixed(1)},${mapY(f(xv)).toFixed(1)}`
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-7">
                  <svg
                    viewBox="0 0 420 215"
                    aria-label="Minh họa dây cung nằm trên đồ thị hàm lồi theo bất đẳng thức Jensen"
                    className="w-full h-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)]"
                  >
                    <line x1={40} y1={186} x2={388} y2={186} stroke="var(--border-strong)" />
                    <path
                      d={pathPts.join(' ')}
                      fill="none"
                      stroke="var(--accent-lapis)"
                      strokeWidth="2.4"
                    />
                    {/* Secant chord between (x1, f(x1)) and (x2, f(x2)) */}
                    <line
                      x1={mapX(x1)}
                      y1={mapY(f(x1))}
                      x2={mapX(x2)}
                      y2={mapY(f(x2))}
                      stroke="var(--accent-bronze)"
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                    />
                    {/* Vertical Jensen gap segment */}
                    <line
                      x1={mapX(xTheta)}
                      y1={mapY(fChord)}
                      x2={mapX(xTheta)}
                      y2={mapY(fCurve)}
                      stroke="var(--accent-crimson)"
                      strokeWidth="2.4"
                    />
                    <circle cx={mapX(x1)} cy={mapY(f(x1))} r="4.5" fill="var(--ink-primary)" />
                    <circle cx={mapX(x2)} cy={mapY(f(x2))} r="4.5" fill="var(--ink-primary)" />
                    <circle cx={mapX(xTheta)} cy={mapY(fChord)} r="5" fill="var(--accent-bronze)" />
                    <circle cx={mapX(xTheta)} cy={mapY(fCurve)} r="5" fill="var(--accent-lapis)" />
                  </svg>
                </div>
                <div className="md:col-span-5 space-y-3.5 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                      <label htmlFor="concept-jensen-theta">Hệ số tổ hợp lồi (θ)</label>
                      <span className="font-code tabular-nums">θ = {jensenTheta.toFixed(2)}</span>
                    </div>
                    <input
                      id="concept-jensen-theta"
                      type="range"
                      min={0.05}
                      max={0.95}
                      step={0.01}
                      value={jensenTheta}
                      onChange={(e) => setJensenTheta(Number(e.target.value))}
                      className="w-full accent-[var(--accent-lapis)]"
                    />
                  </div>
                  <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] space-y-1 font-code tabular-nums">
                    <p className="text-[var(--ink-secondary)]">
                      Dây cung: {fChord.toFixed(3)} ≥ Hàm lồi: {fCurve.toFixed(3)}
                    </p>
                    <p className="text-[var(--accent-crimson)] font-semibold">
                      Độ chênh lệch Jensen Δ = {(fChord - fCurve).toFixed(3)} ≥ 0
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ==================== PART III: INTERACTIVE KNN COMPASS NEIGHBORHOOD ==================== */}
      {partId === 'part-3' && (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <p className="text-xs text-[var(--accent-bronze)] font-medium">
                Bàn vẽ Trực quan · Lân cận Euclid & Bỏ phiếu Đa số
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                La bàn K Lân cận Gần nhất (KNN — Nhấp vào bản đồ để đặt điểm truy vấn)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenLab(chapter.labId ?? 'kmeans')}
              className="text-xs font-medium text-[var(--accent-lapis)] hover:underline whitespace-nowrap shrink-0"
            >
              Mở Phòng thí nghiệm Phần III →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7">
              <svg
                viewBox="0 0 420 230"
                aria-label="Mặt phẳng phân lớp K lân cận gần nhất với vòng tròn bán kính R_K"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const sx = ((e.clientX - rect.left) / rect.width) * 420;
                  const sy = ((e.clientY - rect.top) / rect.height) * 230;
                  const x = Math.max(0.6, Math.min(9.4, ((sx - 30) / 360) * 10));
                  const y = Math.max(0.6, Math.min(9.4, ((205 - sy) / 180) * 10));
                  setKnnQuery({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
                }}
                className="w-full h-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] cursor-crosshair select-none"
              >
                {(() => {
                  const mapX = (x: number) => 30 + (x / 10) * 360;
                  const mapY = (y: number) => 205 - (y / 10) * 180;
                  const qx = mapX(knnQuery.x);
                  const qy = mapY(knnQuery.y);
                  // Average pixel radius
                  const rx = (knnResult.radius / 10) * 360;
                  const ry = (knnResult.radius / 10) * 180;
                  const clsColor = {
                    A: 'var(--accent-lapis)',
                    B: 'var(--accent-verdigris)',
                    C: 'var(--accent-crimson)',
                  };

                  return (
                    <>
                      <ellipse
                        cx={qx}
                        cy={qy}
                        rx={rx}
                        ry={ry}
                        fill="rgba(138, 90, 40, 0.08)"
                        stroke="var(--accent-bronze)"
                        strokeWidth="1.3"
                        strokeDasharray="4 3"
                      />
                      {knnResult.neighbors.map((nb, idx) => (
                        <line
                          key={idx}
                          x1={qx}
                          y1={qy}
                          x2={mapX(nb.x)}
                          y2={mapY(nb.y)}
                          stroke="var(--accent-bronze)"
                          strokeWidth="1.2"
                        />
                      ))}
                      {KNN_IRIS_LIKE_DATASET.map((pt, idx) => (
                        <circle
                          key={idx}
                          cx={mapX(pt.x)}
                          cy={mapY(pt.y)}
                          r="4.8"
                          fill={clsColor[pt.cls]}
                          stroke="#ffffff"
                          strokeWidth="1.2"
                        />
                      ))}
                      <circle
                        cx={qx}
                        cy={qy}
                        r="6.5"
                        fill={clsColor[knnResult.predictedClass]}
                        stroke="var(--ink-primary)"
                        strokeWidth="2"
                      />
                    </>
                  );
                })()}
              </svg>
            </div>

            <div className="md:col-span-5 space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="concept-knn-k">Số lân cận bỏ phiếu (K)</label>
                  <span className="font-code tabular-nums">K = {knnK}</span>
                </div>
                <input
                  id="concept-knn-k"
                  type="range"
                  min={1}
                  max={7}
                  step={2}
                  value={knnK}
                  onChange={(e) => setKnnK(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>

              <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] space-y-1">
                <p className="font-semibold text-[var(--ink-primary)]">
                  Dự đoán tại ({knnQuery.x.toFixed(1)}, {knnQuery.y.toFixed(1)}): Nhóm{' '}
                  {knnResult.predictedClass}
                </p>
                <p className="font-code tabular-nums text-[var(--ink-secondary)]">
                  Phiếu bầu: A={knnResult.votes.A} · B={knnResult.votes.B} · C={knnResult.votes.C}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PART IV: 2D RAVINE CONTOUR MOMENTUM DAMPING ==================== */}
      {partId === 'part-4' && (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <p className="text-xs text-[var(--accent-bronze)] font-medium">
                Bàn vẽ Trực quan · Đường đồng mức Thung lũng Hẹp 2D
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                Dao động Zíc-zắc của GD Thuần vs Giảm chấn Quán tính Momentum
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenLab('gradient-descent')}
              className="text-xs font-medium text-[var(--accent-lapis)] hover:underline whitespace-nowrap shrink-0"
            >
              Mở Phòng thí nghiệm Tối ưu →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7">
              <svg
                viewBox="0 0 420 220"
                aria-label="Bản đồ đường đồng mức elip so sánh GD thuần và Momentum"
                className="w-full h-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)]"
              >
                {[1, 2, 3, 4].map((r) => (
                  <ellipse
                    key={r}
                    cx={230}
                    cy={110}
                    rx={r * 42}
                    ry={r * 21}
                    fill="none"
                    stroke="var(--border-hairline)"
                    strokeWidth="1.1"
                  />
                ))}
                {/* Vanilla GD zig-zag path */}
                <path
                  d={ravineVanilla
                    .map((p, i) => {
                      const px = 230 + p.x * 36;
                      const py = 110 - p.y * 28;
                      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="var(--ink-muted)"
                  strokeWidth="1.6"
                  strokeDasharray="3 2"
                />
                {/* Momentum smooth path */}
                <path
                  d={ravineMomentum
                    .map((p, i) => {
                      const px = 230 + p.x * 36;
                      const py = 110 - p.y * 28;
                      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="var(--accent-crimson)"
                  strokeWidth="2.3"
                />
                <circle cx={230} cy={110} r="4.5" fill="var(--accent-verdigris)" />
              </svg>
            </div>

            <div className="md:col-span-5 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="concept-ravine-eta">Tốc độ học (η)</label>
                  <span className="font-code tabular-nums">η = {ravineEta.toFixed(2)}</span>
                </div>
                <input
                  id="concept-ravine-eta"
                  type="range"
                  min={0.04}
                  max={0.14}
                  step={0.01}
                  value={ravineEta}
                  onChange={(e) => setRavineEta(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>
              <div>
                <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="concept-ravine-gamma">Hệ số Momentum (γ)</label>
                  <span className="font-code tabular-nums">γ = {ravineGamma.toFixed(2)}</span>
                </div>
                <input
                  id="concept-ravine-gamma"
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={ravineGamma}
                  onChange={(e) => setRavineGamma(Number(e.target.value))}
                  className="w-full accent-[var(--accent-crimson)]"
                />
              </div>
              <p className="text-[var(--ink-secondary)] leading-relaxed">
                Đường đứt nét xám (GD thuần) dao động mạnh theo phương dốc đứng, còn đường đỏ
                (Momentum) triệt tiêu dao động ngang và tiến nhanh về tâm cực tiểu.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PART V: NEURAL ACTIVATIONS & DERIVATIVES ==================== */}
      {partId === 'part-5' && (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <p className="text-xs text-[var(--accent-bronze)] font-medium">
                Bàn vẽ Trực quan · Giải tích Mạng Neuron & Lan truyền ngược
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                Hàm kích hoạt Phi tuyến g(z) & Đạo hàm cục bộ g&apos;(z)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenLab('perceptron')}
              className="text-xs font-medium text-[var(--accent-lapis)] hover:underline whitespace-nowrap shrink-0"
            >
              Mở mô phỏng Phân lớp Tuyến tính →
            </button>
          </div>

          {(() => {
            const evalAct = (z: number) => {
              if (actFn === 'sigmoid') {
                const s = sigmoid(z);
                return { val: s, grad: s * (1 - s) };
              }
              if (actFn === 'tanh') {
                const t = Math.tanh(z);
                return { val: t, grad: 1 - t * t };
              }
              return { val: Math.max(0, z), grad: z >= 0 ? 1 : 0 };
            };

            const cur = evalAct(actZ);
            const mapX = (z: number) => 210 + (z / 5) * 175;
            const mapY = (y: number) => 135 - y * 42;

            const actPts: string[] = [];
            const gradPts: string[] = [];
            for (let i = 0; i <= 80; i++) {
              const zv = -4.8 + (i / 80) * 9.6;
              const r = evalAct(zv);
              actPts.push(
                `${i === 0 ? 'M' : 'L'}${mapX(zv).toFixed(1)},${mapY(Math.min(2.4, r.val)).toFixed(1)}`
              );
              gradPts.push(
                `${i === 0 ? 'M' : 'L'}${mapX(zv).toFixed(1)},${mapY(r.grad).toFixed(1)}`
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-7">
                  <svg
                    viewBox="0 0 420 210"
                    aria-label="Đồ thị hàm kích hoạt phi tuyến và đạo hàm lan truyền ngược"
                    className="w-full h-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)]"
                  >
                    <line x1={30} y1={135} x2={390} y2={135} stroke="var(--border-strong)" />
                    <line x1={210} y1={20} x2={210} y2={195} stroke="var(--border-strong)" />
                    <path
                      d={gradPts.join(' ')}
                      fill="none"
                      stroke="var(--accent-bronze)"
                      strokeWidth="1.7"
                      strokeDasharray="4 3"
                    />
                    <path
                      d={actPts.join(' ')}
                      fill="none"
                      stroke="var(--accent-lapis)"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx={mapX(actZ)}
                      cy={mapY(Math.min(2.4, cur.val))}
                      r="5"
                      fill="var(--accent-lapis)"
                    />
                    <circle
                      cx={mapX(actZ)}
                      cy={mapY(cur.grad)}
                      r="4.5"
                      fill="var(--accent-bronze)"
                    />
                  </svg>
                </div>

                <div className="md:col-span-5 space-y-3 text-xs">
                  <div className="flex gap-1.5 p-1 rounded-lg bg-[var(--bg-inset)] border border-[var(--border-hairline)]">
                    {(['sigmoid', 'tanh', 'relu'] as const).map((fn) => (
                      <button
                        key={fn}
                        type="button"
                        onClick={() => setActFn(fn)}
                        className={`flex-1 py-1.5 px-2 rounded font-medium capitalize transition-colors whitespace-nowrap ${
                          actFn === fn
                            ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {fn.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                      <label htmlFor="concept-act-z">Tổng trọng số đầu vào (z)</label>
                      <span className="font-code tabular-nums">z = {actZ.toFixed(2)}</span>
                    </div>
                    <input
                      id="concept-act-z"
                      type="range"
                      min={-4.5}
                      max={4.5}
                      step={0.1}
                      value={actZ}
                      onChange={(e) => setActZ(Number(e.target.value))}
                      className="w-full accent-[var(--accent-lapis)]"
                    />
                  </div>
                  <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] font-code tabular-nums space-y-1">
                    <p>Đầu ra g(z) = {cur.val.toFixed(4)}</p>
                    <p className="text-[var(--accent-bronze)] font-semibold">
                      Đạo hàm g&apos;(z) = {cur.grad.toFixed(4)}{' '}
                      {cur.grad < 0.05 ? '(▲ Bão hòa đạo hàm)' : ''}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ==================== PART VI: MATRIX FACTORIZATION RECOMMENDER ==================== */}
      {partId === 'part-6' && (
        <div>
          <div className="mb-3">
            <p className="text-xs text-[var(--accent-bronze)] font-medium">
              Bàn vẽ Trực quan · Không gian Nhân tố Ẩn (Latent Factors)
            </p>
            <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
              Dự đoán Điểm Đánh giá qua Tích vô hướng ŷ = x_item · w_user + b
            </h3>
          </div>

          {(() => {
            const items = [
              { title: 'Interstellar (Viễn tưởng)', f1: 0.95, f2: 0.25 },
              { title: 'The Matrix (Hành động / Sci-Fi)', f1: 0.9, f2: 0.1 },
              { title: 'La La Land (Tâm lý / Nghệ thuật)', f1: 0.15, f2: 0.92 },
              { title: 'Before Sunrise (Lãng mạn)', f1: 0.08, f2: 0.96 },
            ];
            return (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-7 space-y-2.5">
                  {items.map((item) => {
                    const score = Math.min(
                      5,
                      Math.max(1, 1.8 + 3.1 * (item.f1 * userSciFi + item.f2 * userDrama) * 0.65)
                    );
                    const pct = (score / 5) * 100;
                    return (
                      <div
                        key={item.title}
                        className="p-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)]"
                      >
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-[var(--ink-primary)]">
                            {item.title}
                          </span>
                          <span className="font-code tabular-nums font-semibold text-[var(--accent-lapis)]">
                            {score.toFixed(2)} / 5.0 ★
                          </span>
                        </div>
                        <svg
                          viewBox="0 0 200 8"
                          aria-hidden="true"
                          className="w-full h-2 rounded bg-[var(--bg-inset)] overflow-hidden"
                        >
                          <rect
                            x={0}
                            y={0}
                            width={(pct * 2).toFixed(1)}
                            height={8}
                            rx={3}
                            fill="var(--accent-lapis)"
                          />
                        </svg>
                      </div>
                    );
                  })}
                </div>

                <div className="md:col-span-5 space-y-3.5 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                      <label htmlFor="concept-rs-scifi">Sở thích nhân tố Viễn tưởng (w₁)</label>
                      <span className="font-code tabular-nums">{userSciFi.toFixed(2)}</span>
                    </div>
                    <input
                      id="concept-rs-scifi"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={userSciFi}
                      onChange={(e) => setUserSciFi(Number(e.target.value))}
                      className="w-full accent-[var(--accent-lapis)]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                      <label htmlFor="concept-rs-drama">Sở thích nhân tố Tâm lý (w₂)</label>
                      <span className="font-code tabular-nums">{userDrama.toFixed(2)}</span>
                    </div>
                    <input
                      id="concept-rs-drama"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={userDrama}
                      onChange={(e) => setUserDrama(Number(e.target.value))}
                      className="w-full accent-[var(--accent-bronze)]"
                    />
                  </div>
                  <p className="text-[var(--ink-secondary)] leading-relaxed">
                    Thay đổi vector hồ sơ người dùng w = [w₁, w₂]ᵀ để quan sát ma trận tiện ích cập
                    nhật thứ hạng gợi ý theo thời gian thực.
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ==================== PART VII: PCA ORTHOGONAL PROJECTION ==================== */}
      {partId === 'part-7' && (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <p className="text-xs text-[var(--accent-bronze)] font-medium">
                Bàn vẽ Trực quan · Phép chiếu Trực giao & Tối đa hóa Phương sai
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                Quay Trục chiếu u(θ) để Tìm Thành phần Chính thứ nhất u₁*
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenLab('pca')}
              className="text-xs font-medium text-[var(--accent-lapis)] hover:underline whitespace-nowrap shrink-0"
            >
              Mở Phòng thí nghiệm PCA & SVD →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7">
              <svg
                viewBox="0 0 420 225"
                aria-label="Phép chiếu trực giao đám mây điểm 2 chiều lên trục quay PCA"
                className="w-full h-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)]"
              >
                {(() => {
                  const mapX = (x: number) => 35 + (x / 10) * 350;
                  const mapY = (y: number) => 205 - (y / 10) * 185;
                  const mx = pcaStats.mean.x;
                  const my = pcaStats.mean.y;
                  const ux = pcaProj.axisUnit.x;
                  const uy = pcaProj.axisUnit.y;

                  return (
                    <>
                      {/* Optimal eigenvector reference line */}
                      <line
                        x1={mapX(mx - 4.4 * pcaStats.u1.x)}
                        y1={mapY(my - 4.4 * pcaStats.u1.y)}
                        x2={mapX(mx + 4.4 * pcaStats.u1.x)}
                        y2={mapY(my + 4.4 * pcaStats.u1.y)}
                        stroke="var(--accent-verdigris)"
                        strokeWidth="1.3"
                        strokeDasharray="4 3"
                      />
                      {/* Active user axis */}
                      <line
                        x1={mapX(mx - 4.5 * ux)}
                        y1={mapY(my - 4.5 * uy)}
                        x2={mapX(mx + 4.5 * ux)}
                        y2={mapY(my + 4.5 * uy)}
                        stroke="var(--accent-lapis)"
                        strokeWidth="2.2"
                      />
                      {/* Orthogonal drop lines & points */}
                      {pcaCloud.map((pt, idx) => {
                        const proj = pcaProj.projectedPoints[idx];
                        return (
                          <g key={idx}>
                            <line
                              x1={mapX(pt.x)}
                              y1={mapY(pt.y)}
                              x2={mapX(proj.x)}
                              y2={mapY(proj.y)}
                              stroke="var(--accent-crimson)"
                              strokeOpacity="0.45"
                              strokeWidth="1"
                            />
                            <circle
                              cx={mapX(proj.x)}
                              cy={mapY(proj.y)}
                              r="2.4"
                              fill="var(--accent-lapis)"
                            />
                            <circle
                              cx={mapX(pt.x)}
                              cy={mapY(pt.y)}
                              r="3.8"
                              fill="var(--ink-primary)"
                            />
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>

            <div className="md:col-span-5 space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="concept-pca-angle">Góc nghiêng trục chiếu (θ)</label>
                  <span className="font-code tabular-nums">
                    {pcaAngle}° (Tối ưu: {pcaStats.optimalAngleDeg.toFixed(1)}°)
                  </span>
                </div>
                <input
                  id="concept-pca-angle"
                  type="range"
                  min={0}
                  max={179}
                  step={1}
                  value={pcaAngle}
                  onChange={(e) => setPcaAngle(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>
              <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] font-code tabular-nums space-y-1">
                <p className="text-[var(--accent-lapis)] font-semibold">
                  Phương sai giữ lại: {(pcaProj.retainedRatio * 100).toFixed(1)}%
                </p>
                <p className="text-[var(--ink-secondary)]">
                  Sai số tái tạo MSE: {pcaProj.reconstructionMse.toFixed(3)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
