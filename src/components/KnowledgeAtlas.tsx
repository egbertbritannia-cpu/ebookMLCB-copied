import React, { useMemo, useState } from 'react';
import { ArrowRight, BookMarked, CheckCircle2, Compass, FlaskConical } from 'lucide-react';
import type { ChapterMeta, LabId } from '../types';
import { BOOK_KATEX_MACROS } from '../utils/latexParser';
import {
  ClassicalFleuronDivider,
  CornerFiligree,
  EngravedPlateImage,
  PART_VISUAL_DIRECTORY,
  PartGeometricEmblem,
  type ClassicalPlateKey,
} from './ClassicalArt';
import type { LightboxAsset } from './FigureLightbox';
import { MathView } from './LatexRenderer';

interface KnowledgeAtlasProps {
  chapters: ChapterMeta[];
  completedIds: string[];
  bookmarkedIds: string[];
  lastReadId: string;
  onOpenChapter: (chapterId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onInspectAsset: (asset: LightboxAsset) => void;
}

interface ChapterDependencyEdge {
  from: string;
  to: string;
}

const CURRICULUM_DEPENDENCIES: ChapterDependencyEdge[] = [
  { from: '00-introduce', to: '01-categories' },
  { from: '01-categories', to: '02-feature-engineering' },
  { from: '01-categories', to: '03-overfitting' },
  { from: '03-overfitting', to: '10-linear-regression' },
  { from: '05-linear-algebra', to: '06-matrix-calculus' },
  { from: '05-linear-algebra', to: '10-linear-regression' },
  { from: '05-linear-algebra', to: '25-svd' },
  { from: '06-matrix-calculus', to: '10-linear-regression' },
  { from: '06-matrix-calculus', to: '15-gradient-descent-1' },
  { from: '07-probability', to: '08-mle-map' },
  { from: '07-probability', to: '14-naive-bayes' },
  { from: '08-mle-map', to: '18-logistic-regression' },
  { from: '09-convex-sets', to: '15-gradient-descent-1' },
  { from: '10-linear-regression', to: '17-perceptron' },
  { from: '10-linear-regression', to: '22-content-based-rs' },
  { from: '11-kmeans', to: '12-kmeans-apps' },
  { from: '11-kmeans', to: '13-knn' },
  { from: '13-knn', to: '23-neighborhood-cf' },
  { from: '15-gradient-descent-1', to: '16-gradient-descent-2' },
  { from: '16-gradient-descent-2', to: '18-logistic-regression' },
  { from: '16-gradient-descent-2', to: '24-matrix-factorization' },
  { from: '17-perceptron', to: '18-logistic-regression' },
  { from: '18-logistic-regression', to: '19-binary-classifiers' },
  { from: '18-logistic-regression', to: '20-softmax-regression' },
  { from: '20-softmax-regression', to: '21-mlp' },
  { from: '21-mlp', to: '04-transfer-learning' },
  { from: '23-neighborhood-cf', to: '24-matrix-factorization' },
  { from: '25-svd', to: '24-matrix-factorization' },
  { from: '25-svd', to: '26-pca-1' },
  { from: '26-pca-1', to: '27-pca-2' },
];

const CURATED_TREATISE_PLATES: Array<{
  plateKey: ClassicalPlateKey;
  roman: string;
  title: string;
  subtitle: string;
  formula: string;
  description: string;
  chapterId: string;
  chapterLabel: string;
  labId: LabId;
}> = [
  {
    plateKey: 'linearGeometry',
    roman: 'TRỤ CỘT I',
    title: 'Không gian Tuyến tính & Xấp xỉ Bình phương Tối thiểu',
    subtitle: 'Chương 5–10 · Đại số tuyến tính, Giải tích ma trận & Hồi quy',
    formula: '\\bw^* = (\\bar{\\bX}\\bar{\\bX}^T + \\lambda \\bI)^{-1}\\bar{\\bX}\\by',
    description:
      'Mọi bài toán hồi quy cổ điển đều là phép chiếu trực giao vector quan sát y xuống không gian con sinh bởi ma trận đặc trưng X.',
    chapterId: '10-linear-regression',
    chapterLabel: 'Đọc Chương 10: Hồi quy tuyến tính',
    labId: 'linear-regression',
  },
  {
    plateKey: 'gradientTopography',
    roman: 'TRỤ CỘT II',
    title: 'Địa hình Hàm Mất mát & Động lực học Hạ dốc',
    subtitle: 'Chương 9, 15–16 · Tập lồi, Gradient Descent, Momentum & Nesterov',
    formula: 'v_t = \\gamma v_{t-1} + \\eta \\nabla_{\\bw}\\L(\\bw_t - \\gamma v_{t-1})',
    description:
      'Khi nghiệm đóng không khả thi, đạo hàm bậc nhất cùng quán tính Nesterov dẫn đường vượt qua thung lũng hẹp và cực tiểu địa phương.',
    chapterId: '15-gradient-descent-1',
    chapterLabel: 'Đọc Chương 15: Gradient Descent',
    labId: 'gradient-descent',
  },
  {
    plateKey: 'neuralConstellation',
    roman: 'TRỤ CỘT III',
    title: 'Siêu phẳng Phân lớp & Mạng Neuron Đa tầng',
    subtitle: 'Chương 17–21 · Perceptron, Logistic, Softmax & Backpropagation',
    formula: 'a_i^{(l)} = \\sigma\\!\\left(\\sum_j w_{ij}^{(l)} a_j^{(l-1)} + b_i^{(l)}\\right)',
    description:
      'Kết hợp chuỗi phép biến đổi tuyến tính với hàm kích hoạt phi tuyến để uốn cong không gian dữ liệu và phân tách các miền phức tạp.',
    chapterId: '21-mlp',
    chapterLabel: 'Đọc Chương 21: Mạng Neuron đa tầng',
    labId: 'perceptron',
  },
  {
    plateKey: 'dimensionalityPrism',
    roman: 'TRỤ CỘT IV',
    title: 'Phân rã Phổ Ma trận & Giảm chiều Dữ liệu',
    subtitle: 'Chương 22–27 · Hệ thống gợi ý, SVD, PCA & Eigenfaces',
    formula: '\\bX = \\bU\\mathbf{\\Sigma}\\bV^T, \\quad \\bZ = \\bU_K^T \\bar{\\bX}',
    description:
      'Trích xuất những trục phương sai cốt lõi nhất của dữ liệu nhiều chiều để nén ảnh, nhận dạng khuôn mặt và dự đoán sở thích ẩn.',
    chapterId: '26-pca-1',
    chapterLabel: 'Đọc Chương 26: Thành phần chính PCA',
    labId: 'pca',
  },
];

export const KnowledgeAtlas: React.FC<KnowledgeAtlasProps> = ({
  chapters,
  completedIds,
  bookmarkedIds,
  lastReadId,
  onOpenChapter,
  onOpenLab,
  onInspectAsset,
}) => {
  const [focusedChapterId, setFocusedChapterId] = useState<string>('10-linear-regression');
  const [selectedPartFilter, setSelectedPartFilter] = useState<string>('all');
  const totalChapters = chapters.length || 29;

  const lastReadChapter = useMemo(
    () => chapters.find((c) => c.id === lastReadId) ?? chapters[0],
    [chapters, lastReadId]
  );

  const focusedChapter = useMemo(
    () =>
      chapters.find((c) => c.id === focusedChapterId) ??
      chapters.find((c) => c.id === '10-linear-regression') ??
      chapters[0],
    [chapters, focusedChapterId]
  );

  const { prerequisites, followUps } = useMemo(() => {
    const prereqIds = CURRICULUM_DEPENDENCIES.filter((e) => e.to === focusedChapterId).map(
      (e) => e.from
    );
    const nextIds = CURRICULUM_DEPENDENCIES.filter((e) => e.from === focusedChapterId).map(
      (e) => e.to
    );
    return {
      prerequisites: chapters.filter((c) => prereqIds.includes(c.id)),
      followUps: chapters.filter((c) => nextIds.includes(c.id)),
    };
  }, [chapters, focusedChapterId]);

  const partsList = useMemo(() => {
    const map = new Map<string, { partId: string; partTitle: string; items: ChapterMeta[] }>();
    for (const ch of chapters) {
      const existing = map.get(ch.partId);
      if (existing) {
        existing.items.push(ch);
      } else {
        map.set(ch.partId, { partId: ch.partId, partTitle: ch.partTitle, items: [ch] });
      }
    }
    return Array.from(map.values());
  }, [chapters]);

  // Assign deterministic 2D constellation coordinates (8 columns for Parts, rows for chapters)
  const constellationNodes = useMemo(() => {
    const nodes: Array<{
      chapter: ChapterMeta;
      cx: number;
      cy: number;
      partIndex: number;
    }> = [];

    partsList.forEach((part, pIdx) => {
      const colX = 68 + pIdx * 112;
      const count = part.items.length;
      part.items.forEach((ch, cIdx) => {
        const span = Math.max(1, count - 1);
        const offset = count === 1 ? 0.5 : cIdx / span;
        const rowY = 58 + offset * 224 + (pIdx % 2 === 1 ? 10 : -6);
        nodes.push({
          chapter: ch,
          cx: colX,
          cy: Math.max(44, Math.min(296, rowY)),
          partIndex: pIdx,
        });
      });
    });

    return nodes;
  }, [partsList]);

  const nodeById = useMemo(() => {
    const m = new Map<string, { cx: number; cy: number; chapter: ChapterMeta }>();
    for (const n of constellationNodes) {
      m.set(n.chapter.id, n);
    }
    return m;
  }, [constellationNodes]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* ==================== 1. GRAND MONOGRAPH FRONTISPIECE HERO ==================== */}
      <section className="relative rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-paper)] p-6 sm:p-10">
        <CornerFiligree />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              {/* Zero-Pill Unboxed Archival Metadata */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                <span className="font-display italic text-[var(--accent-bronze)]">
                  Ấn bản Khảo luận Cổ điển
                </span>
                <span aria-hidden="true">·</span>
                <span>Tác giả: Vũ Hữu Tiệp</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{totalChapters} Chương · 8 Phần · 130 Tệp mã nguồn</span>
              </div>

              <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[var(--ink-primary)] leading-[1.16] text-balance">
                Machine Learning Cơ Bản: Hình Học, Giải Tích &amp; Mô Phỏng Thuật Toán
              </h1>

              <div className="my-4 classical-double-rule" aria-hidden="true" />

              <p className="font-editorial text-base sm:text-[17px] leading-[1.78] text-[var(--ink-secondary)]">
                Khám phá nền tảng toán học của Học máy dưới hình thức một cuốn chuyên khảo khoa học
                cổ điển: từ phép chiếu trực giao trong Đại số tuyến tính, đường đồng mức Tối ưu lồi
                tới Mạng Neuron đa tầng và Phân rã giá trị suy biến, kết hợp bàn vẽ mô phỏng tương
                tác ngay trên từng trang sách.
              </p>
            </div>

            <div className="space-y-4">
              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenChapter(lastReadChapter?.id ?? '00-introduce')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#fcf9f2] bg-[var(--accent-lapis)] dark:text-[#141210] rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>
                    {completedIds.length > 0 && lastReadChapter
                      ? `Đọc tiếp: ${lastReadChapter.numberLabel}`
                      : 'Bắt đầu đọc Giáo trình'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenLab('linear-regression')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-lg hover:bg-[var(--bg-canvas)] transition-colors whitespace-nowrap shrink-0"
                >
                  <FlaskConical className="w-4 h-4 text-[var(--accent-bronze)]" aria-hidden="true" />
                  <span>Phòng Thí Nghiệm (5 Mô phỏng)</span>
                </button>
              </div>

              {/* Clean unboxed reading ledger */}
              <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-muted)] tabular-nums">
                <span>
                  Tiến độ đọc: <strong className="text-[var(--ink-primary)]">{completedIds.length} / {totalChapters}</strong> chương hoàn thành
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Trang đánh dấu: <strong className="text-[var(--ink-primary)]">{bookmarkedIds.length}</strong> chương
                </span>
                <span aria-hidden="true">·</span>
                <span>Phím tắt tra cứu nhanh: nhấn phím /</span>
              </div>
            </div>
          </div>

          {/* Right Copperplate Frontispiece Plate */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <EngravedPlateImage
              plateKey="frontispiece"
              aspectClass="aspect-[16/10]"
              onInspect={(src, title, caption) => onInspectAsset({ src, title, caption })}
            />
          </div>
        </div>
      </section>

      {/* ==================== 2. INTERACTIVE 28-CHAPTER KNOWLEDGE CONSTELLATION ==================== */}
      <section
        aria-labelledby="constellation-heading"
        className="relative rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-paper)] p-6 sm:p-8"
      >
        <CornerFiligree />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-[var(--accent-bronze)]">
              Bản đồ Chòm sao Tri thức · Mạch liên kết Tiên quyết &amp; Kế thừa
            </p>
            <h2
              id="constellation-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] mt-1 text-balance"
            >
              Sơ Đồ Liên Kết Toán Học Xuyên Suốt {totalChapters} Chương
            </h2>
          </div>
          <p className="text-xs text-[var(--ink-muted)] max-w-md">
            Nhấp chọn một nút chương trên bản đồ để xem các chương kiến thức nền tảng dẫn tới nó và
            các thuật toán nâng cao kế tiếp.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          {/* Interactive SVG Constellation Canvas */}
          <div className="xl:col-span-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 overflow-x-auto">
            <svg
              viewBox="0 0 920 335"
              data-testid="knowledge-constellation-svg"
              aria-label={`Sơ đồ mạng lưới ${totalChapters} chương sách theo 8 phần`}
              className="w-full min-w-[720px] h-auto select-none"
            >
              {/* Column vertical guidelines & Roman Part headers */}
              {partsList.map((part, pIdx) => {
                const colX = 68 + pIdx * 112;
                const visual = PART_VISUAL_DIRECTORY[part.partId];
                return (
                  <g key={part.partId}>
                    <line
                      x1={colX}
                      y1={36}
                      x2={colX}
                      y2={312}
                      stroke="var(--border-hairline)"
                      strokeDasharray="2 3"
                    />
                    <text
                      x={colX}
                      y={22}
                      textAnchor="middle"
                      className="fill-[var(--accent-bronze)] text-[10px] font-display font-semibold"
                    >
                      {visual?.roman ?? `P.${pIdx}`}
                    </text>
                  </g>
                );
              })}

              {/* Dependency curved arcs */}
              {CURRICULUM_DEPENDENCIES.map((edge) => {
                const src = nodeById.get(edge.from);
                const dst = nodeById.get(edge.to);
                if (!src || !dst) return null;
                const isRelated =
                  edge.from === focusedChapterId || edge.to === focusedChapterId;
                const midX = (src.cx + dst.cx) / 2;
                const curveY = (src.cy + dst.cy) / 2 - 14;
                return (
                  <path
                    key={`${edge.from}->${edge.to}`}
                    d={`M${src.cx},${src.cy} Q${midX},${curveY} ${dst.cx},${dst.cy}`}
                    fill="none"
                    stroke={
                      edge.to === focusedChapterId
                        ? 'var(--accent-bronze)'
                        : edge.from === focusedChapterId
                        ? 'var(--accent-lapis)'
                        : 'var(--border-strong)'
                    }
                    strokeOpacity={isRelated ? 0.95 : 0.32}
                    strokeWidth={isRelated ? 2.2 : 1}
                  />
                );
              })}

              {/* Chapter Constellation Nodes */}
              {constellationNodes.map(({ chapter, cx, cy }) => {
                const isSelected = chapter.id === focusedChapterId;
                const isPrereq = prerequisites.some((p) => p.id === chapter.id);
                const isNext = followUps.some((f) => f.id === chapter.id);
                const isDone = completedIds.includes(chapter.id);

                const shortCode = chapter.numberLabel
                  .replace('Chương ', 'C')
                  .replace('Phụ lục Mở đầu', 'P0')
                  .replace('Mở đầu', 'M0');

                return (
                  <g
                    key={chapter.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${chapter.numberLabel}: ${chapter.title}`}
                    onClick={() => setFocusedChapterId(chapter.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFocusedChapterId(chapter.id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={19}
                        fill="none"
                        stroke="var(--accent-crimson)"
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 14 : 11.5}
                      fill={
                        isSelected
                          ? 'var(--accent-lapis)'
                          : isPrereq
                          ? 'var(--accent-bronze)'
                          : isNext
                          ? 'var(--accent-verdigris)'
                          : isDone
                          ? 'var(--bg-inset)'
                          : 'var(--bg-paper)'
                      }
                      stroke={
                        isSelected
                          ? 'var(--accent-lapis)'
                          : isDone
                          ? 'var(--accent-verdigris)'
                          : 'var(--border-strong)'
                      }
                      strokeWidth={isSelected || isDone ? 2 : 1.3}
                    />
                    <text
                      x={cx}
                      y={cy + 3.5}
                      textAnchor="middle"
                      className={`text-[9.5px] font-code font-semibold ${
                        isSelected || isPrereq || isNext
                          ? 'fill-[#fcf9f2] dark:fill-[#141210]'
                          : 'fill-[var(--ink-primary)]'
                      }`}
                    >
                      {shortCode}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-2 pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
              <span>◆ Nút đang chọn (Xanh Lapis)</span>
              <span>◁ Chương nền tảng tiên quyết (Đồng cổ)</span>
              <span>▷ Chương mở rộng kế tiếp (Xanh lục bảo)</span>
            </div>
          </div>

          {/* Focused Chapter Inspector Folio Card */}
          <div className="xl:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 flex flex-col justify-between space-y-5">
            {focusedChapter ? (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--accent-bronze)] font-medium">
                      {focusedChapter.partTitle} · {focusedChapter.numberLabel}
                    </span>
                    <PartGeometricEmblem
                      type={
                        PART_VISUAL_DIRECTORY[focusedChapter.partId]?.emblemType ?? 'compass'
                      }
                      className="w-9 h-9"
                    />
                  </div>

                  <h3 className="font-display text-xl font-bold text-[var(--ink-primary)] leading-snug">
                    {focusedChapter.title}
                  </h3>
                  <p className="text-xs italic text-[var(--ink-muted)]">
                    {focusedChapter.subtitle}
                  </p>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {focusedChapter.summary}
                  </p>

                  {prerequisites.length > 0 && (
                    <div className="pt-2 border-t border-[var(--border-hairline)]">
                      <p className="text-xs font-semibold text-[var(--ink-primary)] mb-1.5">
                        Kiến thức nền tảng cần trước:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {prerequisites.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setFocusedChapterId(p.id)}
                            className="px-2.5 py-1 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
                          >
                            {p.numberLabel}: {p.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {followUps.length > 0 && (
                    <div className="pt-2 border-t border-[var(--border-hairline)]">
                      <p className="text-xs font-semibold text-[var(--ink-primary)] mb-1.5">
                        Mở đường cho các chương:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {followUps.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setFocusedChapterId(f.id)}
                            className="px-2.5 py-1 text-xs rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
                          >
                            {f.numberLabel}: {f.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)]">
                  <button
                    type="button"
                    onClick={() => onOpenChapter(focusedChapter.id)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#fcf9f2] dark:text-[#141210] bg-[var(--accent-lapis)] rounded-lg hover:opacity-90 transition-opacity"
                  >
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mở đọc {focusedChapter.numberLabel}</span>
                  </button>
                  {focusedChapter.labId && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(focusedChapter.labId!)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-lg hover:bg-[var(--bg-inset)] transition-colors"
                    >
                      <FlaskConical className="w-3.5 h-3.5 text-[var(--accent-bronze)]" aria-hidden="true" />
                      <span>Tương tác mô phỏng thuật toán</span>
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </section>

      <ClassicalFleuronDivider />

      {/* ==================== 3. FOUR ILLUSTRATED COPPERPLATE PILLARS ==================== */}
      <section aria-labelledby="pillars-heading" className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-medium text-[var(--accent-bronze)]">
            Bốn Trụ Cột Tư Duy Toán Học Trong Học Máy
          </p>
          <h2
            id="pillars-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] text-balance"
          >
            Bản Khắc Minh Họa &amp; Biểu Thức Cốt Lõi
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {CURATED_TREATISE_PLATES.map((pillar) => (
            <article
              key={pillar.roman}
              className="relative rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-paper)] p-6 flex flex-col justify-between space-y-5"
            >
              <CornerFiligree />
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                  <span className="font-display font-semibold text-[var(--accent-bronze)]">
                    {pillar.roman}
                  </span>
                  <span>{pillar.subtitle}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  {pillar.title}
                </h3>

                <EngravedPlateImage
                  plateKey={pillar.plateKey}
                  aspectClass="aspect-[4/3]"
                  onInspect={(src, title, caption) => onInspectAsset({ src, title, caption })}
                />

                <div className="px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] overflow-x-auto">
                  <MathView
                    latex={pillar.formula}
                    displayMode={true}
                    macros={BOOK_KATEX_MACROS}
                  />
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenChapter(pillar.chapterId)}
                  className="text-xs font-semibold text-[var(--accent-lapis)] hover:underline whitespace-nowrap"
                >
                  {pillar.chapterLabel} →
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLab(pillar.labId)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)] transition-colors whitespace-nowrap"
                >
                  Thực hành mô phỏng
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ClassicalFleuronDivider />

      {/* ==================== 4. COMPLETE ARCHIVAL CATALOGUE OF 28 CHAPTERS ==================== */}
      <section
        aria-labelledby="catalogue-heading"
        className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-paper)] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--accent-bronze)]">
              Danh Mục Toàn Thư · Phân loại theo 8 Phần Chuyên khảo
            </p>
            <h2
              id="catalogue-heading"
              className="mt-1 font-display text-2xl font-bold text-[var(--ink-primary)]"
            >
              Mục Lục Chi Tiết Giáo Trình
            </h2>
          </div>

          {/* Functional Segmented Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-inset)] border border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setSelectedPartFilter('all')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                selectedPartFilter === 'all'
                  ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Tất cả ({totalChapters})
            </button>
            {partsList.map((p, idx) => (
              <button
                key={p.partId}
                type="button"
                onClick={() => setSelectedPartFilter(p.partId)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  selectedPartFilter === p.partId
                    ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {idx === 0 ? 'Mở đầu' : `Phần ${idx}`}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {partsList
            .filter((p) => selectedPartFilter === 'all' || p.partId === selectedPartFilter)
            .map((part) => {
              const visual = PART_VISUAL_DIRECTORY[part.partId];
              return (
                <div key={part.partId} className="space-y-3">
                  <div className="pb-2 border-b border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <PartGeometricEmblem
                        type={visual?.emblemType ?? 'compass'}
                        className="w-8 h-8"
                      />
                      <div>
                        <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                          {part.partTitle}
                        </h3>
                        {visual && (
                          <p className="text-xs italic text-[var(--ink-muted)]">
                            {visual.vietnameseTheme}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                      {part.items.length} chương
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {part.items.map((ch) => {
                      const isCompleted = completedIds.includes(ch.id);
                      const isBookmarked = bookmarkedIds.includes(ch.id);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => onOpenChapter(ch.id)}
                          className="text-left p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-inset)] transition-colors flex items-start justify-between gap-3 group"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                              <span className="font-code tabular-nums text-[var(--accent-bronze)] font-semibold">
                                {ch.numberLabel}
                              </span>
                              {ch.labId && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[var(--accent-lapis)]">Có mô phỏng</span>
                                </>
                              )}
                            </div>
                            <p className="font-display text-base font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-lapis)] transition-colors">
                              {ch.title}
                            </p>
                            <p className="text-xs text-[var(--ink-secondary)] line-clamp-2 leading-relaxed">
                              {ch.summary}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0 pt-0.5">
                            {isCompleted && (
                              <CheckCircle2
                                className="w-4 h-4 text-[var(--accent-verdigris)]"
                                aria-label="Đã hoàn thành"
                              />
                            )}
                            {isBookmarked && (
                              <BookMarked
                                className="w-4 h-4 text-[var(--accent-bronze)]"
                                aria-label="Đã đánh dấu"
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
};
