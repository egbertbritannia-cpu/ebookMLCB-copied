import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileCode2,
  FlaskConical,
  ListTree,
  Moon,
  Sun,
} from 'lucide-react';
import type { ChapterDetailResponse, ChapterMeta, LabId } from '../types';
import { parseLatexChapter } from '../utils/latexParser';
import { ChapterConceptVisualizer } from './ChapterConceptVisualizer';
import {
  CLASSICAL_PLATES,
  ClassicalFleuronDivider,
  CornerFiligree,
  PART_VISUAL_DIRECTORY,
  PartGeometricEmblem,
} from './ClassicalArt';
import type { LightboxAsset } from './FigureLightbox';
import { BlockListRenderer, type ReaderFontScale } from './LatexRenderer';

interface BookReaderProps {
  chapters: ChapterMeta[];
  activeChapterId: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  fontScale: ReaderFontScale;
  onChangeFontScale: (scale: ReaderFontScale) => void;
  completedIds: string[];
  onToggleCompleted: (chapterId: string) => void;
  bookmarkedIds: string[];
  onToggleBookmark: (chapterId: string) => void;
  onSelectChapter: (chapterId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenCodeFile: (filePath: string) => void;
  onInspectAsset: (asset: LightboxAsset) => void;
}

export const BookReader: React.FC<BookReaderProps> = ({
  chapters,
  activeChapterId,
  darkMode,
  onToggleDarkMode,
  fontScale,
  onChangeFontScale,
  completedIds,
  onToggleCompleted,
  bookmarkedIds,
  onToggleBookmark,
  onSelectChapter,
  onOpenLab,
  onOpenCodeFile,
  onInspectAsset,
}) => {
  const [detail, setDetail] = useState<ChapterDetailResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [tocFilter, setTocFilter] = useState<string>('');
  const [tocScope, setTocScope] = useState<'all' | 'bookmarked'>('all');
  const [scrollPct, setScrollPct] = useState<number>(0);

  useEffect(() => {
    const onScroll = () => {
      const docEl = document.documentElement;
      const total = docEl.scrollHeight - docEl.clientHeight;
      if (total <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeChapterId, detail]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/chapter/${encodeURIComponent(activeChapterId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Không thể tải nội dung chương.');
        return (await res.json()) as ChapterDetailResponse;
      })
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setLoading(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Lỗi kết nối máy chủ.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeChapterId]);

  const parsedDoc = useMemo(() => {
    if (!detail) return null;
    return parseLatexChapter(detail.rawTex);
  }, [detail]);

  const chapterMetrics = useMemo(() => {
    if (!detail || !parsedDoc) return { readMinutes: 8, eqCount: 0, figCount: 0 };
    const words = detail.rawTex.split(/\s+/).length;
    const readMinutes = Math.max(4, Math.round(words / 230));
    const eqCount = parsedDoc.blocks.filter((b) => b.type === 'math').length;
    const figCount = parsedDoc.blocks.filter((b) => b.type === 'figure').length;
    return { readMinutes, eqCount, figCount };
  }, [detail, parsedDoc]);

  const groupedParts = useMemo(() => {
    const q = tocFilter.trim().toLowerCase();
    const base =
      tocScope === 'bookmarked'
        ? chapters.filter((c) => bookmarkedIds.includes(c.id))
        : chapters;
    const filtered = q
      ? base.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.subtitle.toLowerCase().includes(q) ||
            c.numberLabel.toLowerCase().includes(q)
        )
      : base;

    const map = new Map<string, { partTitle: string; items: ChapterMeta[] }>();
    for (const ch of filtered) {
      const existing = map.get(ch.partId);
      if (existing) {
        existing.items.push(ch);
      } else {
        map.set(ch.partId, { partTitle: ch.partTitle, items: [ch] });
      }
    }
    return Array.from(map.entries());
  }, [chapters, tocFilter, tocScope, bookmarkedIds]);

  const currentIdx = chapters.findIndex((c) => c.id === activeChapterId);
  const prevChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;

  const codeAssets = useMemo(
    () =>
      (detail?.assets ?? []).filter((a) => a.type === 'notebook' || a.type === 'python').slice(0, 8),
    [detail]
  );

  const animatedAssets = useMemo(
    () => (detail?.assets ?? []).filter((a) => a.name.toLowerCase().endsWith('.gif')).slice(0, 4),
    [detail]
  );

  const isCompleted = completedIds.includes(activeChapterId);
  const isBookmarked = bookmarkedIds.includes(activeChapterId);
  const partVisual = detail ? PART_VISUAL_DIRECTORY[detail.chapter.partId] : undefined;
  const partPlate = partVisual ? CLASSICAL_PLATES[partVisual.plateKey] : undefined;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Scholar's Reading Desk Toolbar (Workspace-level, non-sticky so 15% mobile sticky cap is respected) */}
      <div className="mb-6 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-paper)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileTocOpen((v) => !v)}
            aria-expanded={mobileTocOpen}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-lg hover:bg-[var(--bg-canvas)] transition-colors whitespace-nowrap shrink-0"
          >
            <ListTree className="w-3.5 h-3.5 text-[var(--accent-bronze)]" aria-hidden="true" />
            <span>Mục lục ({chapters.length || 29})</span>
          </button>

          {/* Font Scale Segmented Control */}
          <div
            role="group"
            aria-label="Điều chỉnh cỡ chữ đọc sách"
            className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-inset)] border border-[var(--border-hairline)]"
          >
            {(
              [
                { id: 'sm', label: 'Cỡ nhỏ' },
                { id: 'md', label: 'Cỡ vừa' },
                { id: 'lg', label: 'Cỡ lớn' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onChangeFontScale(s.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  fontScale === s.id
                    ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Paper / Night Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0"
          >
            {darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[var(--accent-bronze)]" aria-hidden="true" />
                <span>Giấy ngà cổ điển</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[var(--accent-lapis)]" aria-hidden="true" />
                <span>Đêm thư viện</span>
              </>
            )}
          </button>
        </div>

        {/* Bookmark, Completion & Progress Indicator */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(activeChapterId)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              isBookmarked
                ? 'border-[var(--accent-bronze)] bg-[var(--bg-inset)] text-[var(--accent-bronze)] font-semibold'
                : 'border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isBookmarked ? 'Đã đánh dấu trang' : 'Đánh dấu trang'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleCompleted(activeChapterId)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'border-[var(--accent-verdigris)] bg-[var(--bg-inset)] text-[var(--accent-verdigris)] font-semibold'
                : 'border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isCompleted ? 'Đã hoàn thành' : 'Đánh dấu đã đọc'}</span>
          </button>

          <span className="hidden sm:inline text-xs font-code tabular-nums text-[var(--ink-muted)]">
            {Math.round(scrollPct)}% trang
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Classical Monograph Table of Contents */}
        <aside
          aria-label="Mục lục giáo trình"
          className={`lg:col-span-3 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-xl p-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto ${
            mobileTocOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-inset)] border border-[var(--border-hairline)] mb-3">
            <button
              type="button"
              onClick={() => setTocScope('all')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                tocScope === 'all'
                  ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Toàn bộ ({chapters.length || 29})
            </button>
            <button
              type="button"
              onClick={() => setTocScope('bookmarked')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                tocScope === 'bookmarked'
                  ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Đánh dấu ({bookmarkedIds.length})
            </button>
          </div>

          <div className="mb-3">
            <label htmlFor="toc-filter-input" className="sr-only">
              Lọc nhanh tên chương
            </label>
            <input
              id="toc-filter-input"
              type="search"
              value={tocFilter}
              onChange={(e) => setTocFilter(e.target.value)}
              placeholder="Lọc nhanh chương..."
              className="w-full px-3 py-2 text-sm bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-lg text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-lapis)]"
            />
          </div>

          <div className="space-y-5">
            {groupedParts.map(([partId, group]) => (
              <div key={partId}>
                <p className="font-display text-xs font-bold text-[var(--accent-bronze)] mb-2 px-2 pb-1 border-b border-[var(--border-hairline)]">
                  {group.partTitle}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((ch) => {
                    const isActive = ch.id === activeChapterId;
                    const done = completedIds.includes(ch.id);
                    return (
                      <li key={ch.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectChapter(ch.id);
                            setMobileTocOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-sm transition-colors flex items-start justify-between gap-2 ${
                            isActive
                              ? 'bg-[var(--bg-inset)] text-[var(--ink-primary)] font-semibold border border-[var(--border-strong)]'
                              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <span className="text-xs font-code text-[var(--accent-bronze)] tabular-nums shrink-0 mt-0.5 w-[4.5rem]">
                              {ch.numberLabel === 'Phụ lục Mở đầu' ? 'Phụ lục' : ch.numberLabel}
                            </span>
                            <span className="leading-snug">{ch.title}</span>
                          </div>
                          {done && (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[var(--accent-verdigris)] shrink-0 mt-1"
                              aria-label="Đã đọc"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {groupedParts.length === 0 && (
              <p className="text-sm text-[var(--ink-muted)] px-2 py-4 text-center">
                {tocScope === 'bookmarked'
                  ? 'Chưa có chương nào được đánh dấu trang.'
                  : 'Không có chương nào khớp từ khóa.'}
              </p>
            )}
          </div>
        </aside>

        {/* Center Main Stage: Classical Folio Manuscript */}
        <article className="relative lg:col-span-6 xl:col-span-6 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl px-6 sm:px-10 py-8 sm:py-10 min-w-0">
          {/* Thin top scroll depth SVG bar */}
          <svg
            viewBox="0 0 100 2"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="w-full h-1 rounded-full bg-[var(--bg-inset)] mb-6 overflow-hidden"
          >
            <rect x={0} y={0} width={scrollPct} height={2} fill="var(--accent-bronze)" />
          </svg>

          {loading && (
            <div className="py-16 space-y-4" aria-live="polite">
              <div className="h-4 w-44 bg-[var(--bg-inset)] rounded" />
              <div className="h-9 w-3/4 bg-[var(--bg-inset)] rounded" />
              <div className="h-4 w-full bg-[var(--bg-inset)] rounded mt-8" />
              <div className="h-4 w-11/12 bg-[var(--bg-inset)] rounded" />
              <div className="h-4 w-4/5 bg-[var(--bg-inset)] rounded" />
            </div>
          )}

          {!loading && error && (
            <div className="py-12 text-center">
              <p className="text-base font-medium text-[var(--accent-crimson)] mb-3">
                ▲ Lỗi tải chương: {error}
              </p>
              <button
                type="button"
                onClick={() => onSelectChapter('00-introduce')}
                className="px-4 py-2 text-sm font-medium text-[#fcf9f2] bg-[var(--accent-lapis)] rounded-lg hover:opacity-90"
              >
                Quay về Lời nói đầu
              </button>
            </div>
          )}

          {!loading && detail && parsedDoc && (
            <>
              {/* Classical Chapter Frontispiece Header */}
              <header className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    {/* Clean unboxed editorial metadata (Zero-Pill discipline) */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                      <span className="font-display font-semibold text-[var(--accent-bronze)]">
                        {partVisual?.roman ?? 'PARS'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{detail.chapter.partTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{detail.chapter.numberLabel}</span>
                    </div>

                    {partVisual && (
                      <p className="font-display italic text-xs text-[var(--ink-muted)]">
                        “{partVisual.latinMotto.trim()}” — {partVisual.vietnameseTheme}
                      </p>
                    )}
                  </div>

                  <PartGeometricEmblem
                    type={partVisual?.emblemType ?? 'astrolabe'}
                    className="w-12 h-12"
                  />
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] tracking-tight leading-[1.18] text-balance">
                  {detail.chapter.title}
                </h1>

                <p className="font-display italic text-base text-[var(--ink-secondary)]">
                  {detail.chapter.subtitle}
                </p>

                {/* Unboxed Scholarly Metrics */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-nums">
                  <span>Tác giả: Vũ Hữu Tiệp</span>
                  <span aria-hidden="true">·</span>
                  <span>Thời lượng đọc ~{chapterMetrics.readMinutes} phút</span>
                  {chapterMetrics.eqCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{chapterMetrics.eqCount} biểu thức toán</span>
                    </>
                  )}
                  {chapterMetrics.figCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{chapterMetrics.figCount} hình minh họa</span>
                    </>
                  )}
                </div>

                <div className="classical-double-rule" aria-hidden="true" />

                <p className="font-editorial text-base leading-relaxed text-[var(--ink-secondary)]">
                  {detail.chapter.summary}
                </p>
              </header>

              {/* Embedded Part-Matched Interactive Concept Visualizer */}
              <ChapterConceptVisualizer chapter={detail.chapter} onOpenLab={onOpenLab} />

              {/* Rendered Chapter Prose, Equations, Figures & Listings */}
              <div className="mt-6">
                <BlockListRenderer
                  blocks={parsedDoc.blocks}
                  macros={parsedDoc.macros}
                  chapterDir={detail.chapter.chapterDir}
                  fontScale={fontScale}
                  enableDropCap={true}
                  onInspectFigure={onInspectAsset}
                />
              </div>

              <ClassicalFleuronDivider />

              {/* Chapter Completion & Prev / Next Folio Navigation Footer */}
              <div className="mb-6 p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                    Hoàn tất nghiên cứu {detail.chapter.numberLabel}?
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Lưu dấu tiến độ để theo dõi trên Bản đồ Tri thức.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleCompleted(activeChapterId)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    isCompleted
                      ? 'bg-[var(--accent-verdigris)] text-[#fcf9f2]'
                      : 'bg-[var(--accent-lapis)] text-[#fcf9f2] dark:text-[#141210]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isCompleted ? 'Đã ghi nhận hoàn thành' : 'Đánh dấu hoàn thành chương'}</span>
                </button>
              </div>

              <nav
                aria-label="Điều hướng chương trước và sau"
                className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {prevChapter ? (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(prevChapter.id)}
                    className="text-left p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] transition-colors group"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Chương trước · {prevChapter.numberLabel}</span>
                    </span>
                    <p className="mt-1 font-display text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-lapis)]">
                      {prevChapter.title}
                    </p>
                  </button>
                ) : (
                  <div />
                )}

                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(nextChapter.id)}
                    className="text-left sm:text-right p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] transition-colors group"
                  >
                    <span className="inline-flex items-center sm:justify-end gap-1 text-xs text-[var(--ink-muted)]">
                      <span>Chương tiếp · {nextChapter.numberLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <p className="mt-1 font-display text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-lapis)]">
                      {nextChapter.title}
                    </p>
                  </button>
                )}
              </nav>
            </>
          )}
        </article>

        {/* Right Rail: Copperplate Miniature, Section Outline & Original Repository Assets */}
        <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-20">
          {/* Classical Copperplate Plate Card for Current Part */}
          {partPlate && (
            <div className="relative bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-xl p-4">
              <CornerFiligree />
              <p className="font-display text-xs font-bold text-[var(--accent-bronze)] mb-2">
                {partPlate.plateCode}
              </p>
              <button
                type="button"
                onClick={() =>
                  onInspectAsset({
                    src: partPlate.src,
                    title: partPlate.title,
                    caption: partPlate.caption,
                  })
                }
                className="block w-full overflow-hidden rounded border border-[var(--border-hairline)] cursor-zoom-in"
              >
                <img
                  src={partPlate.src}
                  alt={partPlate.title}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover hover:scale-[1.02] transition-transform duration-200"
                />
              </button>
              <p className="mt-2 font-editorial italic text-xs text-[var(--ink-secondary)] leading-snug">
                {partPlate.caption}
              </p>
              {detail?.chapter.labId && (
                <button
                  type="button"
                  onClick={() => onOpenLab(detail.chapter.labId!)}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#fcf9f2] dark:text-[#141210] bg-[var(--accent-lapis)] rounded-lg hover:opacity-90 transition-opacity"
                >
                  <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mở Phòng thí nghiệm Chương</span>
                </button>
              )}
            </div>
          )}

          {parsedDoc && parsedDoc.outline.length > 0 && (
            <div className="bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-xl p-4">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--ink-primary)] mb-3 pb-2 border-b border-[var(--border-hairline)]">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent-bronze)]" aria-hidden="true" />
                <span>Mục lục trong chương</span>
              </div>
              <ul className="space-y-1.5 text-xs">
                {parsedDoc.outline.map((sec) => (
                  <li key={sec.id} className={sec.level === 2 ? 'pl-3.5' : ''}>
                    <a
                      href={`#${sec.id}`}
                      className="text-[var(--ink-secondary)] hover:text-[var(--accent-lapis)] transition-colors flex items-baseline gap-1.5 py-0.5"
                    >
                      <span className="text-[var(--accent-bronze)] font-code tabular-nums shrink-0">
                        {sec.number}
                      </span>
                      <span className="leading-snug">{sec.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {codeAssets.length > 0 && (
            <div className="bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-xl p-4">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--ink-primary)] mb-2 pb-2 border-b border-[var(--border-hairline)]">
                <FileCode2 className="w-3.5 h-3.5 text-[var(--accent-bronze)]" aria-hidden="true" />
                <span>Bản thảo Python &amp; Notebook gốc</span>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mb-3">
                Tệp thực hành nguyên bản đi kèm chương:
              </p>
              <ul className="space-y-1.5">
                {codeAssets.map((asset) => (
                  <li key={asset.relativePath}>
                    <button
                      type="button"
                      onClick={() => onOpenCodeFile(asset.relativePath)}
                      className="w-full text-left px-2.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] transition-colors flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-code text-[var(--ink-primary)] truncate">
                        {asset.name}
                      </span>
                      <ChevronRight
                        className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {animatedAssets.length > 0 && (
            <div className="bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-xl p-4">
              <p className="font-display text-xs font-bold text-[var(--ink-primary)] mb-3 pb-2 border-b border-[var(--border-hairline)]">
                Ảnh động minh họa hội tụ (.gif)
              </p>
              <div className="space-y-3">
                {animatedAssets.map((gif) => {
                  const gifSrc = `/${encodeURI(gif.relativePath)}`;
                  return (
                    <div
                      key={gif.relativePath}
                      className="rounded-lg border border-[var(--border-hairline)] p-2 bg-[var(--bg-elevated)]"
                    >
                      <img
                        src={gifSrc}
                        alt={`Ảnh động minh họa ${gif.name}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onClick={() =>
                          onInspectAsset({
                            src: gifSrc,
                            title: `Ảnh động hội tụ: ${gif.name}`,
                          })
                        }
                        className="w-full h-auto rounded bg-white cursor-zoom-in"
                      />
                      <p className="mt-1.5 text-[11px] font-code text-[var(--ink-muted)] truncate text-center">
                        {gif.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
