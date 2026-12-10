import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import type { LabId } from '../types';
import { BOOK_KATEX_MACROS } from '../utils/latexParser';
import {
  BINARY_CLASS_DATASET,
  CHAPTER3_HEIGHT_WEIGHT,
  CHAPTER3_OUTLIER,
  computePCA2D,
  fitPolynomialRidge,
  gdObjective1D,
  generateCorrelatedCloud2D,
  generateKMeansBlobs,
  initClassifier,
  initKMeans,
  predictRegression,
  projectPointsOntoAngle,
  runGradientDescent1D,
  stepClassifier,
  stepKMeans,
  type LabeledPoint2D,
  type Point2D,
} from '../utils/mlAlgorithms';
import { CornerFiligree } from './ClassicalArt';
import { MathView } from './LatexRenderer';

interface InteractiveLabProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
  onJumpToChapter: (chapterId: string) => void;
}

const LAB_TABS: Array<{
  id: LabId;
  label: string;
  chapterId: string;
  chapterRef: string;
}> = [
  {
    id: 'linear-regression',
    label: 'I. Hồi quy & Ridge',
    chapterId: '10-linear-regression',
    chapterRef: 'Chương 10 · Hồi quy tuyến tính',
  },
  {
    id: 'kmeans',
    label: 'II. Phân cụm K-Means',
    chapterId: '11-kmeans',
    chapterRef: 'Chương 11 · Phân cụm K-means',
  },
  {
    id: 'gradient-descent',
    label: 'III. Gradient Descent & NAG',
    chapterId: '15-gradient-descent-1',
    chapterRef: 'Chương 15–16 · Gradient Descent',
  },
  {
    id: 'perceptron',
    label: 'IV. Perceptron & Logistic',
    chapterId: '17-perceptron',
    chapterRef: 'Chương 17–18 · PLA & Logistic',
  },
  {
    id: 'pca',
    label: 'V. Thành phần chính PCA',
    chapterId: '26-pca-1',
    chapterRef: 'Chương 25–27 · SVD & PCA',
  },
];

const CLASSICAL_CLUSTER_INKS = ['#1c3d5a', '#8f2d27', '#285e4b', '#8a5a28', '#5b3a70', '#2b6b7f'];

export const InteractiveLab: React.FC<InteractiveLabProps> = ({
  activeLab,
  onSelectLab,
  onJumpToChapter,
}) => {
  /* ==================== LAB 1 STATE: LINEAR / RIDGE REGRESSION ==================== */
  const [regPoints, setRegPoints] = useState<Point2D[]>(CHAPTER3_HEIGHT_WEIGHT);
  const [includeOutlier, setIncludeOutlier] = useState<boolean>(false);
  const [polyDegree, setPolyDegree] = useState<number>(1);
  const [ridgeLambda, setRidgeLambda] = useState<number>(0);

  const effectiveRegPoints = useMemo(
    () => (includeOutlier ? [...regPoints, CHAPTER3_OUTLIER] : regPoints),
    [regPoints, includeOutlier]
  );

  const regModel = useMemo(
    () => fitPolynomialRidge(effectiveRegPoints, polyDegree, ridgeLambda),
    [effectiveRegPoints, polyDegree, ridgeLambda]
  );

  /* ==================== LAB 2 STATE: K-MEANS ==================== */
  const [kClusters, setKClusters] = useState<number>(3);
  const [kmSeed, setKmSeed] = useState<number>(101);
  const kmPoints = useMemo(() => generateKMeansBlobs(42), []);
  const [kmState, setKmState] = useState(() => initKMeans(kmPoints, 3, 101));
  const [kmPlaying, setKmPlaying] = useState<boolean>(false);

  useEffect(() => {
    setKmPlaying(false);
    setKmState(initKMeans(kmPoints, kClusters, kmSeed));
  }, [kmPoints, kClusters, kmSeed]);

  useEffect(() => {
    if (!kmPlaying || activeLab !== 'kmeans') return;
    if (kmState.nextPhase === 'converged') {
      setKmPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setKmState((prev) => stepKMeans(prev));
    }, 550);
    return () => window.clearTimeout(timer);
  }, [kmPlaying, kmState, activeLab]);

  /* ==================== LAB 3 STATE: GRADIENT DESCENT ==================== */
  const [gdX0, setGdX0] = useState<number>(5.0);
  const [gdEta, setGdEta] = useState<number>(0.1);
  const [gdGamma, setGdGamma] = useState<number>(0.9);
  const [gdMethod, setGdMethod] = useState<'vanilla' | 'momentum' | 'nag'>('nag');
  const [gdCurrentStep, setGdCurrentStep] = useState<number>(25);
  const [gdPlaying, setGdPlaying] = useState<boolean>(false);

  const gdHistory = useMemo(
    () =>
      runGradientDescent1D({
        x0: gdX0,
        eta: gdEta,
        gamma: gdGamma,
        method: gdMethod,
        steps: 60,
      }),
    [gdX0, gdEta, gdGamma, gdMethod]
  );

  const gdBaselineVanilla = useMemo(
    () =>
      runGradientDescent1D({
        x0: gdX0,
        eta: gdEta,
        gamma: 0,
        method: 'vanilla',
        steps: 60,
      }),
    [gdX0, gdEta]
  );

  useEffect(() => {
    if (!gdPlaying || activeLab !== 'gradient-descent') return;
    if (gdCurrentStep >= 60) {
      setGdPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setGdCurrentStep((s) => Math.min(60, s + 1));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [gdPlaying, gdCurrentStep, activeLab]);

  /* ==================== LAB 4 STATE: PERCEPTRON / LOGISTIC ==================== */
  const [clsData, setClsData] = useState<LabeledPoint2D[]>(BINARY_CLASS_DATASET);
  const [clsMode, setClsMode] = useState<'pla' | 'logistic'>('pla');
  const [clsLr, setClsLr] = useState<number>(0.25);
  const [addClassLabel, setAddClassLabel] = useState<1 | -1>(1);
  const [clsState, setClsState] = useState(() => initClassifier(BINARY_CLASS_DATASET));
  const [clsPlaying, setClsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!clsPlaying || activeLab !== 'perceptron') return;
    if (clsMode === 'pla' && clsState.misclassifiedCount === 0) {
      setClsPlaying(false);
      return;
    }
    if (clsState.epoch >= 120) {
      setClsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setClsState((prev) => stepClassifier(prev, clsData, clsMode, clsLr));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [clsPlaying, clsState, clsData, clsMode, clsLr, activeLab]);

  /* ==================== LAB 5 STATE: 2D PCA & SUBSPACE PROJECTION ==================== */
  const [pcaSpreadMinor, setPcaSpreadMinor] = useState<number>(0.6);
  const [pcaCloudAngle, setPcaCloudAngle] = useState<number>(36);
  const [pcaUserAxisDeg, setPcaUserAxisDeg] = useState<number>(12);

  const pcaPoints = useMemo(
    () => generateCorrelatedCloud2D(2.7, pcaSpreadMinor, pcaCloudAngle, 88),
    [pcaSpreadMinor, pcaCloudAngle]
  );
  const pcaResult = useMemo(() => computePCA2D(pcaPoints), [pcaPoints]);
  const pcaProjection = useMemo(
    () => projectPointsOntoAngle(pcaPoints, pcaResult, pcaUserAxisDeg),
    [pcaPoints, pcaResult, pcaUserAxisDeg]
  );

  const currentTabMeta = LAB_TABS.find((t) => t.id === activeLab) ?? LAB_TABS[0];

  /* ==================== SVG STAGE COORDINATE HELPERS ==================== */
  const W = 680;
  const H = 420;
  const PAD = { left: 56, right: 28, top: 28, bottom: 46 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Classical Laboratory Header & Switcher */}
      <div className="mb-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-paper)] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--accent-bronze)]">
              Phòng Thí Nghiệm Khảo Luận Toán Học · Mô Phỏng Tương Tác Trực Quan
            </p>
            <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-0.5">
              Bàn Đo Lường &amp; Thực Nghiệm Thuật Toán
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onJumpToChapter(currentTabMeta.chapterId)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-lg hover:bg-[var(--bg-canvas)] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--accent-lapis)]" aria-hidden="true" />
            <span>Đối chiếu lý thuyết: {currentTabMeta.chapterRef}</span>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Chọn mô phỏng thuật toán"
          className="mt-4 flex flex-wrap items-center gap-1.5 p-1.5 bg-[var(--bg-inset)] border border-[var(--border-hairline)] rounded-xl"
        >
          {LAB_TABS.map((tab) => {
            const isSelected = tab.id === activeLab;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectLab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] font-semibold border border-[var(--border-strong)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== LAB 1: LINEAR / RIDGE REGRESSION ==================== */}
      {activeLab === 'linear-regression' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="relative lg:col-span-8 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <CornerFiligree />
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Bài toán Dự đoán Cân nặng từ Chiều cao (Chương 3 &amp; 10)
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Nhấp chuột trực tiếp lên giấy tọa độ để chấm thêm mẫu quan sát mới.
                </p>
              </div>
              <span className="text-xs font-semibold text-[var(--ink-secondary)] tabular-nums">
                {includeOutlier
                  ? '▲ Có điểm nhiễu (150cm, 90kg)'
                  : `● Tập chuẩn (${effectiveRegPoints.length} mẫu)`}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              data-testid="regression-stage"
              aria-label="Đồ thị hồi quy tuyến tính và đa thức chiều cao cân nặng"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgX = ((e.clientX - rect.left) / rect.width) * W;
                const svgY = ((e.clientY - rect.top) / rect.height) * H;
                if (
                  svgX < PAD.left ||
                  svgX > W - PAD.right ||
                  svgY < PAD.top ||
                  svgY > H - PAD.bottom
                ) {
                  return;
                }
                const dataX = 142 + ((svgX - PAD.left) / plotW) * (188 - 142);
                const dataY = 95 - ((svgY - PAD.top) / plotH) * (95 - 42);
                setRegPoints((prev) => [
                  ...prev,
                  { x: Number(dataX.toFixed(1)), y: Number(dataY.toFixed(1)) },
                ]);
              }}
              className="w-full h-auto bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-hairline)] cursor-crosshair select-none"
            >
              {[145, 155, 165, 175, 185].map((xv) => {
                const px = PAD.left + ((xv - 142) / (188 - 142)) * plotW;
                return (
                  <g key={xv}>
                    <line
                      x1={px}
                      y1={PAD.top}
                      x2={px}
                      y2={H - PAD.bottom}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={px}
                      y={H - PAD.bottom + 18}
                      textAnchor="middle"
                      className="fill-[var(--ink-muted)] text-[11px] font-code"
                    >
                      {xv}cm
                    </text>
                  </g>
                );
              })}
              {[45, 55, 65, 75, 85, 95].map((yv) => {
                const py = PAD.top + ((95 - yv) / (95 - 42)) * plotH;
                return (
                  <g key={yv}>
                    <line
                      x1={PAD.left}
                      y1={py}
                      x2={W - PAD.right}
                      y2={py}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={PAD.left - 8}
                      y={py + 4}
                      textAnchor="end"
                      className="fill-[var(--ink-muted)] text-[11px] font-code"
                    >
                      {yv}kg
                    </text>
                  </g>
                );
              })}

              {(() => {
                const samples: string[] = [];
                for (let i = 0; i <= 90; i++) {
                  const xv = 142 + (i / 90) * (188 - 142);
                  const yv = Math.max(38, Math.min(98, predictRegression(regModel, xv)));
                  const px = PAD.left + ((xv - 142) / (188 - 142)) * plotW;
                  const py = PAD.top + ((95 - yv) / (95 - 42)) * plotH;
                  samples.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
                }
                return (
                  <path
                    d={samples.join(' ')}
                    fill="none"
                    stroke="var(--accent-lapis)"
                    strokeWidth={2.75}
                  />
                );
              })()}

              {effectiveRegPoints.map((pt, idx) => {
                const px = PAD.left + ((pt.x - 142) / (188 - 142)) * plotW;
                const py = PAD.top + ((95 - pt.y) / (95 - 42)) * plotH;
                const yHat = Math.max(42, Math.min(95, predictRegression(regModel, pt.x)));
                const pyHat = PAD.top + ((95 - yHat) / (95 - 42)) * plotH;
                const isOutlier = includeOutlier && idx === effectiveRegPoints.length - 1;
                return (
                  <g key={`${pt.x}-${pt.y}-${idx}`}>
                    <line
                      x1={px}
                      y1={py}
                      x2={px}
                      y2={pyHat}
                      stroke={isOutlier ? 'var(--accent-crimson)' : 'var(--accent-bronze)'}
                      strokeWidth={1.2}
                      strokeDasharray="2 2"
                    />
                    <circle
                      cx={px}
                      cy={py}
                      r={isOutlier ? 6.5 : 5}
                      fill={isOutlier ? 'var(--accent-crimson)' : 'var(--ink-primary)'}
                      stroke="var(--bg-paper)"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Hàm mất mát L(w)</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                  {regModel.mseLoss.toFixed(3)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Sai số RMSE</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                  {regModel.rmse.toFixed(2)} kg
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Dự đoán cho 155cm</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-lapis)]">
                  {predictRegression(regModel, 155).toFixed(2)} kg
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Dự đoán cho 160cm</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-lapis)]">
                  {predictRegression(regModel, 160).toFixed(2)} kg
                </p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-4 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <CornerFiligree />
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  Tham số Mô hình &amp; Chính quy hóa
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-1">
                  Nghiệm đóng giả nghịch đảo giải phương trình đạo hàm bằng 0.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] overflow-x-auto">
                <MathView
                  latex={'\\bw^* = (\\bar{\\bX}\\bar{\\bX}^T + \\lambda \\bI)^{-1}\\bar{\\bX}\\by'}
                  displayMode={true}
                  macros={BOOK_KATEX_MACROS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  <label htmlFor="poly-degree-slider">Bậc đa thức (Degree d)</label>
                  <span className="font-code tabular-nums text-[var(--ink-primary)]">
                    Bậc {polyDegree}
                  </span>
                </div>
                <input
                  id="poly-degree-slider"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={polyDegree}
                  onChange={(e) => setPolyDegree(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
                <div className="flex justify-between text-[11px] text-[var(--ink-muted)] tabular-nums mt-0.5">
                  <span>1 (Tuyến tính)</span>
                  <span>3 (Đa thức)</span>
                  <span>5 (Quá khớp)</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  <label htmlFor="ridge-lambda-slider">Hệ số Ridge (λ)</label>
                  <span className="font-code tabular-nums text-[var(--ink-primary)]">
                    λ = {ridgeLambda.toFixed(2)}
                  </span>
                </div>
                <input
                  id="ridge-lambda-slider"
                  type="range"
                  min={0}
                  max={5}
                  step={0.1}
                  value={ridgeLambda}
                  onChange={(e) => setRidgeLambda(Number(e.target.value))}
                  className="w-full accent-[var(--accent-bronze)]"
                />
              </div>

              <div className="pt-2 border-t border-[var(--border-hairline)]">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={includeOutlier}
                    onChange={(e) => setIncludeOutlier(e.target.checked)}
                    className="mt-0.5 rounded border-[var(--border-strong)] accent-[var(--accent-crimson)]"
                  />
                  <span>
                    <strong className="text-[var(--ink-primary)]">
                      Thêm điểm nhiễu (150cm, 90kg)
                    </strong>{' '}
                    — Minh họa độ nhạy cảm với nhiễu ngoại lai trong Mục 3.4.2.
                  </span>
                </label>
              </div>

              {polyDegree === 1 && regModel.rawLinearSlope !== undefined && (
                <div className="p-3.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-strong)] text-xs space-y-1">
                  <p className="font-semibold text-[var(--ink-primary)]">
                    Nghiệm tuyến tính tìm được:
                  </p>
                  <p className="font-code tabular-nums text-[var(--ink-secondary)]">
                    w₁ = {regModel.rawLinearSlope.toFixed(6)} · w₀ ={' '}
                    {regModel.rawLinearIntercept?.toFixed(4)}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setRegPoints(CHAPTER3_HEIGHT_WEIGHT);
                setIncludeOutlier(false);
                setPolyDegree(1);
                setRidgeLambda(0);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-xl hover:bg-[var(--bg-canvas)] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Khôi phục bộ dữ liệu chuẩn Chương 3</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== LAB 2: K-MEANS CLUSTERING ==================== */}
      {activeLab === 'kmeans' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="relative lg:col-span-8 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <CornerFiligree />
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Tối ưu Xen kẽ Phân cụm K-Means (Chương 11)
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Quan sát hai pha lặp: Gán nhãn cụm gần nhất (Y) và Cập nhật trung bình tâm cụm (M).
                </p>
              </div>
              <span className="text-xs font-semibold text-[var(--ink-secondary)] tabular-nums">
                {kmState.nextPhase === 'converged'
                  ? `● Đã hội tụ sau ${kmState.stepCount} bước`
                  : kmState.nextPhase === 'update'
                  ? `◐ Bước tiếp: Cập nhật tâm cụm M`
                  : `◑ Bước tiếp: Phân lại nhãn Y`}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              data-testid="kmeans-stage"
              aria-label="Mặt phẳng phân cụm K-means và tâm cụm"
              className="w-full h-auto bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-hairline)] select-none"
            >
              {[0, 2, 4, 6, 8, 10].map((v) => {
                const px = PAD.left + (v / 10) * plotW;
                const py = PAD.top + ((10 - v) / 10) * plotH;
                return (
                  <g key={v}>
                    <line
                      x1={px}
                      y1={PAD.top}
                      x2={px}
                      y2={H - PAD.bottom}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={PAD.left}
                      y1={py}
                      x2={W - PAD.right}
                      y2={py}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                  </g>
                );
              })}

              {kmState.points.map((pt, idx) => {
                const clusterIdx = kmState.assignments[idx] ?? 0;
                const c = kmState.centroids[clusterIdx] ?? kmState.centroids[0];
                const px = PAD.left + (pt.x / 10) * plotW;
                const py = PAD.top + ((10 - pt.y) / 10) * plotH;
                const cx = PAD.left + (c.x / 10) * plotW;
                const cy = PAD.top + ((10 - c.y) / 10) * plotH;
                const color = CLASSICAL_CLUSTER_INKS[clusterIdx % CLASSICAL_CLUSTER_INKS.length];
                return (
                  <g key={idx}>
                    <line
                      x1={px}
                      y1={py}
                      x2={cx}
                      y2={cy}
                      stroke={color}
                      strokeOpacity={0.28}
                      strokeWidth={1.1}
                    />
                    <circle
                      cx={px}
                      cy={py}
                      r={5}
                      fill={color}
                      stroke="var(--bg-paper)"
                      strokeWidth={1.2}
                    />
                  </g>
                );
              })}

              {kmState.centroids.map((c, k) => {
                const cx = PAD.left + (c.x / 10) * plotW;
                const cy = PAD.top + ((10 - c.y) / 10) * plotH;
                const color = CLASSICAL_CLUSTER_INKS[k % CLASSICAL_CLUSTER_INKS.length];
                return (
                  <g key={`centroid-${k}`}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={11.5}
                      fill={color}
                      stroke="#fcf9f2"
                      strokeWidth={2.2}
                    />
                    <text
                      x={cx}
                      y={cy + 3.5}
                      textAnchor="middle"
                      className="fill-[#fcf9f2] text-[10px] font-bold font-code"
                    >
                      m{k + 1}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Hàm mục tiêu L(Y, M)</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                  {kmState.loss.toFixed(4)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Số cụm K</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                  {kClusters} cụm
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Số bước cập nhật</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-lapis)]">
                  {kmState.stepCount}
                </p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-4 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <CornerFiligree />
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  Bảng điều khiển K-Means
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-1">
                  Khởi tạo tâm cụm khác nhau có thể dẫn tới các nghiệm cực tiểu địa phương khác nhau.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] overflow-x-auto">
                <MathView
                  latex={'\\L(\\bY, \\bM) = \\frac{1}{N}\\sum_{i=1}^N \\sum_{j=1}^K y_{ij}\\|\\bx_i - \\bm_j\\|_2^2'}
                  displayMode={true}
                  macros={BOOK_KATEX_MACROS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  <label htmlFor="kmeans-k-slider">Số lượng cụm (K)</label>
                  <span className="font-code tabular-nums text-[var(--ink-primary)]">
                    K = {kClusters}
                  </span>
                </div>
                <input
                  id="kmeans-k-slider"
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={kClusters}
                  onChange={(e) => setKClusters(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setKmPlaying((p) => !p)}
                  disabled={kmState.nextPhase === 'converged'}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#fcf9f2] dark:text-[#141210] bg-[var(--accent-lapis)] rounded-xl hover:opacity-90 disabled:opacity-45 transition-opacity"
                >
                  {kmPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tạm dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Chạy tự động</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKmPlaying(false);
                    setKmState((prev) => stepKMeans(prev));
                  }}
                  disabled={kmState.nextPhase === 'converged'}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-xl hover:bg-[var(--bg-canvas)] disabled:opacity-45 transition-colors"
                >
                  <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bước kế tiếp</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setKmSeed((s) => s + 17)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-xl hover:bg-[var(--bg-canvas)] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Khởi tạo lại tâm cụm ngẫu nhiên mới</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== LAB 3: GRADIENT DESCENT & MOMENTUM / NAG ==================== */}
      {activeLab === 'gradient-descent' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="relative lg:col-span-8 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <CornerFiligree />
            {(() => {
              const cur = gdHistory[Math.min(gdCurrentStep, gdHistory.length - 1)];
              const reachedGlobal = Math.abs(cur.x - -1.3064) < 0.28;
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                        Vượt Cực tiểu Địa phương trên f(x) = x² + 10·sin(x) (Chương 15–16)
                      </h2>
                      <p className="text-xs text-[var(--ink-muted)]">
                        So sánh quỹ đạo nghiệm hiện tại (xanh Lapis) với GD thuần túy bị kẹt tại x ≈ 3.84 (chấm đồng).
                      </p>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[var(--ink-primary)]">
                      {reachedGlobal
                        ? '● Đạt cực tiểu toàn cục (x* ≈ -1.31)'
                        : '▲ Đang hạ dốc / Cực tiểu địa phương'}
                    </span>
                  </div>

                  <svg
                    viewBox={`0 0 ${W} ${H}`}
                    data-testid="gd-stage"
                    aria-label="Đồ thị tối ưu hàm không lồi f(x) = x^2 + 10sin(x)"
                    className="w-full h-auto bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-hairline)] select-none"
                  >
                    {[-6, -4, -2, 0, 2, 4, 6].map((xv) => {
                      const px = PAD.left + ((xv + 6) / 12) * plotW;
                      return (
                        <g key={xv}>
                          <line
                            x1={px}
                            y1={PAD.top}
                            x2={px}
                            y2={H - PAD.bottom}
                            stroke="var(--border-hairline)"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={px}
                            y={H - PAD.bottom + 18}
                            textAnchor="middle"
                            className="fill-[var(--ink-muted)] text-[11px] font-code"
                          >
                            x={xv}
                          </text>
                        </g>
                      );
                    })}
                    {[-10, 0, 10, 20, 30].map((yv) => {
                      const py = PAD.top + ((38 - yv) / 48) * plotH;
                      return (
                        <g key={yv}>
                          <line
                            x1={PAD.left}
                            y1={py}
                            x2={W - PAD.right}
                            y2={py}
                            stroke="var(--border-hairline)"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={PAD.left - 8}
                            y={py + 4}
                            textAnchor="end"
                            className="fill-[var(--ink-muted)] text-[11px] font-code"
                          >
                            {yv}
                          </text>
                        </g>
                      );
                    })}

                    {(() => {
                      const pts: string[] = [];
                      for (let i = 0; i <= 160; i++) {
                        const xv = -6 + (i / 160) * 12;
                        const yv = gdObjective1D(xv);
                        const px = PAD.left + ((xv + 6) / 12) * plotW;
                        const py = PAD.top + ((38 - yv) / 48) * plotH;
                        pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
                      }
                      return (
                        <path
                          d={pts.join(' ')}
                          fill="none"
                          stroke="var(--ink-primary)"
                          strokeWidth={2.2}
                        />
                      );
                    })()}

                    {(() => {
                      const vStep =
                        gdBaselineVanilla[Math.min(gdCurrentStep, gdBaselineVanilla.length - 1)];
                      const clampedX = Math.max(-6, Math.min(6, vStep.x));
                      const px = PAD.left + ((clampedX + 6) / 12) * plotW;
                      const py = PAD.top + ((38 - gdObjective1D(clampedX)) / 48) * plotH;
                      return (
                        <circle
                          cx={px}
                          cy={py}
                          r={5.5}
                          fill="var(--accent-bronze)"
                          stroke="var(--bg-paper)"
                          strokeWidth={1.5}
                        />
                      );
                    })()}

                    {(() => {
                      const slice = gdHistory.slice(0, gdCurrentStep + 1);
                      const d = slice
                        .map((st, idx) => {
                          const cx = Math.max(-6, Math.min(6, st.x));
                          const px = PAD.left + ((cx + 6) / 12) * plotW;
                          const py = PAD.top + ((38 - gdObjective1D(cx)) / 48) * plotH;
                          return `${idx === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
                        })
                        .join(' ');
                      return (
                        <path
                          d={d}
                          fill="none"
                          stroke="var(--accent-crimson)"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                      );
                    })()}

                    {(() => {
                      const cx = Math.max(-6, Math.min(6, cur.x));
                      const px = PAD.left + ((cx + 6) / 12) * plotW;
                      const py = PAD.top + ((38 - gdObjective1D(cx)) / 48) * plotH;
                      return (
                        <circle
                          cx={px}
                          cy={py}
                          r={7.5}
                          fill="var(--accent-lapis)"
                          stroke="var(--bg-paper)"
                          strokeWidth={2}
                        />
                      );
                    })()}
                  </svg>

                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                      <p className="text-[var(--ink-muted)]">Vòng lặp t</p>
                      <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                        {cur.iter} / 60
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                      <p className="text-[var(--ink-muted)]">Vị trí xₜ</p>
                      <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-lapis)]">
                        {cur.x.toFixed(4)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                      <p className="text-[var(--ink-muted)]">Giá trị f(xₜ)</p>
                      <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                        {cur.fx.toFixed(4)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                      <p className="text-[var(--ink-muted)]">Đạo hàm f&apos;(xₜ)</p>
                      <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                        {cur.grad.toFixed(4)}
                      </p>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          <div className="relative lg:col-span-4 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <CornerFiligree />
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                Biến thể Tối ưu &amp; Quán tính
              </h3>

              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--bg-inset)] border border-[var(--border-hairline)] rounded-lg">
                {(
                  [
                    { id: 'vanilla', label: 'GD Thuần' },
                    { id: 'momentum', label: 'Momentum' },
                    { id: 'nag', label: 'Nesterov' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setGdMethod(m.id)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      gdMethod === m.id
                        ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] overflow-x-auto">
                <MathView
                  latex={
                    gdMethod === 'vanilla'
                      ? "x_{t+1} = x_t - \\eta f'(x_t)"
                      : gdMethod === 'momentum'
                      ? "v_t = \\gamma v_{t-1} + \\eta f'(x_t), \\; x_{t+1} = x_t - v_t"
                      : "v_t = \\gamma v_{t-1} + \\eta f'(x_t - \\gamma v_{t-1})"
                  }
                  displayMode={true}
                  macros={BOOK_KATEX_MACROS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="gd-x0-slider">Điểm xuất phát (x₀)</label>
                  <span className="font-code tabular-nums">{gdX0.toFixed(1)}</span>
                </div>
                <input
                  id="gd-x0-slider"
                  type="range"
                  min={-5.5}
                  max={5.5}
                  step={0.25}
                  value={gdX0}
                  onChange={(e) => setGdX0(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="gd-eta-slider">Tốc độ học (η)</label>
                  <span className="font-code tabular-nums">η = {gdEta.toFixed(2)}</span>
                </div>
                <input
                  id="gd-eta-slider"
                  type="range"
                  min={0.01}
                  max={0.45}
                  step={0.01}
                  value={gdEta}
                  onChange={(e) => setGdEta(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>

              {gdMethod !== 'vanilla' && (
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    <label htmlFor="gd-gamma-slider">Hệ số đà quán tính (γ)</label>
                    <span className="font-code tabular-nums">γ = {gdGamma.toFixed(2)}</span>
                  </div>
                  <input
                    id="gd-gamma-slider"
                    type="range"
                    min={0}
                    max={0.95}
                    step={0.05}
                    value={gdGamma}
                    onChange={(e) => setGdGamma(Number(e.target.value))}
                    className="w-full accent-[var(--accent-crimson)]"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="gd-step-slider">Bước lặp quan sát (t)</label>
                  <span className="font-code tabular-nums">t = {gdCurrentStep}</span>
                </div>
                <input
                  id="gd-step-slider"
                  type="range"
                  min={0}
                  max={60}
                  step={1}
                  value={gdCurrentStep}
                  onChange={(e) => setGdCurrentStep(Number(e.target.value))}
                  className="w-full accent-[var(--accent-bronze)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (gdCurrentStep >= 60) setGdCurrentStep(0);
                    setGdPlaying((p) => !p);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#fcf9f2] dark:text-[#141210] bg-[var(--accent-lapis)] rounded-xl hover:opacity-90 transition-opacity"
                >
                  {gdPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tạm dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mô phỏng lặp</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGdPlaying(false);
                    setGdX0(5.0);
                    setGdEta(0.1);
                    setGdGamma(0.9);
                    setGdMethod('nag');
                    setGdCurrentStep(0);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-xl hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đặt về t = 0</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== LAB 4: PERCEPTRON & LOGISTIC REGRESSION ==================== */}
      {activeLab === 'perceptron' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="relative lg:col-span-8 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <CornerFiligree />
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Siêu phẳng Phân lớp PLA &amp; Hồi quy Logistic (Chương 17–18)
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Nhấp vào mặt phẳng để thêm mẫu Lớp +1 (tròn xanh) hoặc Lớp -1 (vuông đồng) và kiểm tra ranh giới w₁x₁ + w₂x₂ + w₀ = 0.
                </p>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[var(--ink-primary)]">
                {clsState.misclassifiedCount === 0
                  ? '● Phân tách hoàn hảo (100%)'
                  : `▲ Còn ${clsState.misclassifiedCount} điểm bị phân loại sai`}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              data-testid="perceptron-stage"
              aria-label="Mặt phẳng phân loại nhị phân Perceptron và Logistic Regression"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgX = ((e.clientX - rect.left) / rect.width) * W;
                const svgY = ((e.clientY - rect.top) / rect.height) * H;
                if (
                  svgX < PAD.left ||
                  svgX > W - PAD.right ||
                  svgY < PAD.top ||
                  svgY > H - PAD.bottom
                ) {
                  return;
                }
                const x1 = ((svgX - PAD.left) / plotW) * 10;
                const x2 = 10 - ((svgY - PAD.top) / plotH) * 10;
                const updated: LabeledPoint2D[] = [
                  ...clsData,
                  { x1: Number(x1.toFixed(2)), x2: Number(x2.toFixed(2)), label: addClassLabel },
                ];
                setClsData(updated);
                setClsState((prev) => stepClassifier(prev, updated, clsMode, 0));
              }}
              className="w-full h-auto bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-hairline)] cursor-crosshair select-none"
            >
              {[0, 2, 4, 6, 8, 10].map((v) => {
                const px = PAD.left + (v / 10) * plotW;
                const py = PAD.top + ((10 - v) / 10) * plotH;
                return (
                  <g key={v}>
                    <line
                      x1={px}
                      y1={PAD.top}
                      x2={px}
                      y2={H - PAD.bottom}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={PAD.left}
                      y1={py}
                      x2={W - PAD.right}
                      y2={py}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                  </g>
                );
              })}

              {(() => {
                const { w0, w1, w2 } = clsState;
                const pts: Point2D[] = [];
                if (Math.abs(w2) > 1e-5) {
                  for (const x1 of [0, 10]) {
                    const x2 = -(w0 + w1 * x1) / w2;
                    if (x2 >= 0 && x2 <= 10) pts.push({ x: x1, y: x2 });
                  }
                }
                if (Math.abs(w1) > 1e-5) {
                  for (const x2 of [0, 10]) {
                    const x1 = -(w0 + w2 * x2) / w1;
                    if (x1 > 0 && x1 < 10) pts.push({ x: x1, y: x2 });
                  }
                }
                if (pts.length < 2) return null;
                const pA = pts[0];
                const pB = pts[pts.length - 1];
                const xA = PAD.left + (pA.x / 10) * plotW;
                const yA = PAD.top + ((10 - pA.y) / 10) * plotH;
                const xB = PAD.left + (pB.x / 10) * plotW;
                const yB = PAD.top + ((10 - pB.y) / 10) * plotH;
                return (
                  <line
                    x1={xA}
                    y1={yA}
                    x2={xB}
                    y2={yB}
                    stroke="var(--ink-primary)"
                    strokeWidth={2.5}
                  />
                );
              })()}

              {clsData.map((pt, idx) => {
                const px = PAD.left + (pt.x1 / 10) * plotW;
                const py = PAD.top + ((10 - pt.x2) / 10) * plotH;
                const z = clsState.w0 + clsState.w1 * pt.x1 + clsState.w2 * pt.x2;
                const pred = z >= 0 ? 1 : -1;
                const isWrong = pred !== pt.label;
                return (
                  <g key={idx}>
                    {isWrong && (
                      <circle
                        cx={px}
                        cy={py}
                        r={10}
                        fill="none"
                        stroke="var(--accent-crimson)"
                        strokeWidth={1.75}
                        strokeDasharray="2 2"
                      />
                    )}
                    {pt.label === 1 ? (
                      <circle
                        cx={px}
                        cy={py}
                        r={5.5}
                        fill="var(--accent-lapis)"
                        stroke="var(--bg-paper)"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <rect
                        x={px - 5}
                        y={py - 5}
                        width={10}
                        height={10}
                        rx={2}
                        fill="var(--accent-bronze)"
                        stroke="var(--bg-paper)"
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Độ chính xác</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-lapis)]">
                  {(clsState.accuracy * 100).toFixed(1)}%
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Cross-Entropy Loss</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                  {clsState.crossEntropyLoss.toFixed(4)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Bước cập nhật</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                  {clsState.epoch}
                </p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-4 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <CornerFiligree />
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                Thuật toán Phân loại Tuyến tính
              </h3>

              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--bg-inset)] border border-[var(--border-hairline)] rounded-lg">
                <button
                  type="button"
                  onClick={() => setClsMode('pla')}
                  className={`py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors ${
                    clsMode === 'pla'
                      ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  Perceptron (PLA)
                </button>
                <button
                  type="button"
                  onClick={() => setClsMode('logistic')}
                  className={`py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors ${
                    clsMode === 'logistic'
                      ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  Hồi quy Logistic
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] overflow-x-auto">
                <MathView
                  latex={
                    clsMode === 'pla'
                      ? '\\bw \\leftarrow \\bw + \\eta y_i \\bar{\\bx}_i \\; (y_i \\neq \\hat{y}_i)'
                      : '\\bw \\leftarrow \\bw - \\frac{\\eta}{N}\\sum_{i=1}^N (\\sigma(\\bw^T\\bar{\\bx}_i) - y_i)\\bar{\\bx}_i'
                  }
                  displayMode={true}
                  macros={BOOK_KATEX_MACROS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="cls-lr-slider">Tốc độ học (η)</label>
                  <span className="font-code tabular-nums">η = {clsLr.toFixed(2)}</span>
                </div>
                <input
                  id="cls-lr-slider"
                  type="range"
                  min={0.05}
                  max={1.0}
                  step={0.05}
                  value={clsLr}
                  onChange={(e) => setClsLr(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  Nhãn lớp khi nhấp thêm điểm trên đồ thị:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAddClassLabel(1)}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors ${
                      addClassLabel === 1
                        ? 'border-[var(--accent-lapis)] bg-[var(--bg-inset)] text-[var(--ink-primary)] font-semibold'
                        : 'border-[var(--border-hairline)] text-[var(--ink-muted)]'
                    }`}
                  >
                    ● Lớp +1 (Hình tròn)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddClassLabel(-1)}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors ${
                      addClassLabel === -1
                        ? 'border-[var(--accent-bronze)] bg-[var(--bg-inset)] text-[var(--ink-primary)] font-semibold'
                        : 'border-[var(--border-hairline)] text-[var(--ink-muted)]'
                    }`}
                  >
                    ■ Lớp -1 (Hình vuông)
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs font-code tabular-nums text-[var(--ink-secondary)]">
                w₀ = {clsState.w0.toFixed(3)} · w₁ = {clsState.w1.toFixed(3)} · w₂ ={' '}
                {clsState.w2.toFixed(3)}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setClsPlaying((p) => !p)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#fcf9f2] dark:text-[#141210] bg-[var(--accent-lapis)] rounded-xl hover:opacity-90 transition-opacity"
                >
                  {clsPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tạm dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Huấn luyện tự động</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClsPlaying(false);
                    setClsState((prev) => stepClassifier(prev, clsData, clsMode, clsLr));
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-xl hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cập nhật 1 bước</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setClsPlaying(false);
                setClsData(BINARY_CLASS_DATASET);
                setClsState(initClassifier(BINARY_CLASS_DATASET));
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-xl hover:bg-[var(--bg-canvas)] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Khôi phục trọng số và tập mẫu ban đầu</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== LAB 5: 2D PCA & ORTHOGONAL PROJECTION ==================== */}
      {activeLab === 'pca' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="relative lg:col-span-8 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <CornerFiligree />
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Phân tích Thành phần Chính PCA &amp; Phép chiếu Trực giao (Chương 25–27)
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Quay trục chiếu u(θ) để quan sát mối liên hệ tương đương giữa Tối đa hóa Phương sai và Tối thiểu hóa Sai số Tái tạo.
                </p>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[var(--ink-primary)]">
                {Math.abs(pcaUserAxisDeg - pcaResult.optimalAngleDeg) < 3.5
                  ? '● Trùng phương Vector riêng chính u₁*'
                  : `◐ Lệch ${Math.abs(pcaUserAxisDeg - pcaResult.optimalAngleDeg).toFixed(1)}° so với u₁*`}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              data-testid="pca-stage"
              aria-label="Mặt phẳng chiếu trực giao PCA và các trục vector riêng"
              className="w-full h-auto bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-hairline)] select-none"
            >
              {[0, 2, 4, 6, 8, 10].map((v) => {
                const px = PAD.left + (v / 10) * plotW;
                const py = PAD.top + ((10 - v) / 10) * plotH;
                return (
                  <g key={v}>
                    <line
                      x1={px}
                      y1={PAD.top}
                      x2={px}
                      y2={H - PAD.bottom}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={PAD.left}
                      y1={py}
                      x2={W - PAD.right}
                      y2={py}
                      stroke="var(--border-hairline)"
                      strokeDasharray="3 3"
                    />
                  </g>
                );
              })}

              {(() => {
                const mapX = (x: number) => PAD.left + (x / 10) * plotW;
                const mapY = (y: number) => PAD.top + ((10 - y) / 10) * plotH;
                const mx = pcaResult.mean.x;
                const my = pcaResult.mean.y;
                const ux = pcaProjection.axisUnit.x;
                const uy = pcaProjection.axisUnit.y;

                return (
                  <>
                    {/* True optimal eigenvector u1 dashed guide */}
                    <line
                      x1={mapX(mx - 4.7 * pcaResult.u1.x)}
                      y1={mapY(my - 4.7 * pcaResult.u1.y)}
                      x2={mapX(mx + 4.7 * pcaResult.u1.x)}
                      y2={mapY(my + 4.7 * pcaResult.u1.y)}
                      stroke="var(--accent-verdigris)"
                      strokeWidth={1.6}
                      strokeDasharray="5 4"
                    />

                    {/* Active user subspace line */}
                    <line
                      x1={mapX(mx - 4.8 * ux)}
                      y1={mapY(my - 4.8 * uy)}
                      x2={mapX(mx + 4.8 * ux)}
                      y2={mapY(my + 4.8 * uy)}
                      stroke="var(--accent-lapis)"
                      strokeWidth={2.6}
                    />

                    {/* Orthogonal residuals & points */}
                    {pcaPoints.map((pt, idx) => {
                      const proj = pcaProjection.projectedPoints[idx];
                      return (
                        <g key={idx}>
                          <line
                            x1={mapX(pt.x)}
                            y1={mapY(pt.y)}
                            x2={mapX(proj.x)}
                            y2={mapY(proj.y)}
                            stroke="var(--accent-crimson)"
                            strokeOpacity={0.5}
                            strokeWidth={1.2}
                          />
                          <circle
                            cx={mapX(proj.x)}
                            cy={mapY(proj.y)}
                            r={3.2}
                            fill="var(--accent-lapis)"
                          />
                          <circle
                            cx={mapX(pt.x)}
                            cy={mapY(pt.y)}
                            r={4.8}
                            fill="var(--ink-primary)"
                            stroke="var(--bg-paper)"
                            strokeWidth={1.2}
                          />
                        </g>
                      );
                    })}

                    {/* Mean center marker */}
                    <circle
                      cx={mapX(mx)}
                      cy={mapY(my)}
                      r={6}
                      fill="var(--accent-bronze)"
                      stroke="#fcf9f2"
                      strokeWidth={2}
                    />
                  </>
                );
              })()}
            </svg>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Phương sai giữ lại</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-lapis)]">
                  {(pcaProjection.retainedRatio * 100).toFixed(1)}%
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Tối đa khả dĩ (λ₁/Tr(S))</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-verdigris)]">
                  {(pcaResult.maxExplainedRatio * 100).toFixed(1)}%
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Sai số tái tạo MSE</p>
                <p className="mt-1 text-base font-semibold font-code tabular-nums text-[var(--accent-crimson)]">
                  {pcaProjection.reconstructionMse.toFixed(3)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <p className="text-[var(--ink-muted)]">Trị riêng λ₁ · λ₂</p>
                <p className="mt-1 text-sm font-semibold font-code tabular-nums text-[var(--ink-primary)]">
                  {pcaResult.lambda1.toFixed(2)} · {pcaResult.lambda2.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-4 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <CornerFiligree />
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                Ma trận Hiệp phương sai &amp; Trục Chiếu
              </h3>

              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] overflow-x-auto">
                <MathView
                  latex={'\\bu_1^* = \\arg\\max_{\\|\\bu\\|_2=1} \\bu^T \\bS \\bu, \\quad \\bS = \\frac{1}{N}\\hat{\\bX}\\hat{\\bX}^T'}
                  displayMode={true}
                  macros={BOOK_KATEX_MACROS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="pca-axis-slider">Góc trục chiếu thử nghiệm (θ)</label>
                  <span className="font-code tabular-nums text-[var(--ink-primary)]">
                    θ = {pcaUserAxisDeg.toFixed(1)}°
                  </span>
                </div>
                <input
                  id="pca-axis-slider"
                  type="range"
                  min={0}
                  max={179}
                  step={0.5}
                  value={pcaUserAxisDeg}
                  onChange={(e) => setPcaUserAxisDeg(Number(e.target.value))}
                  className="w-full accent-[var(--accent-lapis)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="pca-cloud-angle">Hướng phân bố dữ liệu gốc</label>
                  <span className="font-code tabular-nums">{pcaCloudAngle}°</span>
                </div>
                <input
                  id="pca-cloud-angle"
                  type="range"
                  min={5}
                  max={165}
                  step={1}
                  value={pcaCloudAngle}
                  onChange={(e) => setPcaCloudAngle(Number(e.target.value))}
                  className="w-full accent-[var(--accent-bronze)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  <label htmlFor="pca-spread-minor">Độ phân tán phương thứ cấp (σ₂)</label>
                  <span className="font-code tabular-nums">{pcaSpreadMinor.toFixed(2)}</span>
                </div>
                <input
                  id="pca-spread-minor"
                  type="range"
                  min={0.2}
                  max={1.8}
                  step={0.05}
                  value={pcaSpreadMinor}
                  onChange={(e) => setPcaSpreadMinor(Number(e.target.value))}
                  className="w-full accent-[var(--accent-bronze)]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPcaUserAxisDeg(Number(pcaResult.optimalAngleDeg.toFixed(1)))}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#fcf9f2] dark:text-[#141210] bg-[var(--accent-lapis)] rounded-xl hover:opacity-90 transition-opacity"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xoay khớp Vector riêng tối ưu u₁* ({pcaResult.optimalAngleDeg.toFixed(1)}°)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
