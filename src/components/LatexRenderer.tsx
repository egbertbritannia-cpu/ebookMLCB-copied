import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { Check, Copy, FileImage, Maximize2 } from 'lucide-react';
import type { DocBlock, InlineSpan } from '../utils/latexParser';
import { ClassicalFleuronDivider, CornerFiligree } from './ClassicalArt';
import type { LightboxAsset } from './FigureLightbox';

export type ReaderFontScale = 'sm' | 'md' | 'lg';

interface MathViewProps {
  latex: string;
  displayMode: boolean;
  macros: Record<string, string>;
}

export const MathView: React.FC<MathViewProps> = ({ latex, displayMode, macros }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
        macros: { ...macros },
      });
    } catch {
      return '';
    }
  }, [latex, displayMode, macros]);

  if (!html) {
    return (
      <code className="font-code text-xs bg-[var(--bg-inset)] text-[var(--ink-primary)] px-1.5 py-0.5 rounded">
        {latex}
      </code>
    );
  }

  return (
    <span
      className={displayMode ? 'block overflow-x-auto' : 'inline'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface InlineRendererProps {
  spans: InlineSpan[];
  macros: Record<string, string>;
}

export const InlineRenderer: React.FC<InlineRendererProps> = ({ spans, macros }) => {
  return (
    <>
      {spans.map((sp, idx) => {
        if (sp.type === 'text') {
          return <React.Fragment key={idx}>{sp.content}</React.Fragment>;
        }
        if (sp.type === 'math') {
          return <MathView key={idx} latex={sp.content} displayMode={false} macros={macros} />;
        }
        if (sp.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-[var(--ink-primary)]">
              {sp.children ? <InlineRenderer spans={sp.children} macros={macros} /> : sp.content}
            </strong>
          );
        }
        if (sp.type === 'italic') {
          return (
            <em key={idx} className="italic text-[var(--ink-primary)]">
              {sp.children ? <InlineRenderer spans={sp.children} macros={macros} /> : sp.content}
            </em>
          );
        }
        if (sp.type === 'code') {
          return (
            <code
              key={idx}
              className="font-code text-[0.86em] bg-[var(--bg-inset)] border border-[var(--border-hairline)] text-[var(--ink-primary)] px-1.5 py-0.5 rounded"
            >
              {sp.content}
            </code>
          );
        }
        if (sp.type === 'link') {
          return (
            <a
              key={idx}
              href={sp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-lapis)] underline decoration-[var(--border-strong)] underline-offset-3 hover:decoration-[var(--accent-lapis)] transition-colors break-words"
            >
              {sp.content}
            </a>
          );
        }
        if (sp.type === 'footnote') {
          return (
            <span key={idx} className="text-[0.9em] italic text-[var(--ink-muted)]">
              {' '}
              [Chú giải:{' '}
              {sp.children ? <InlineRenderer spans={sp.children} macros={macros} /> : sp.content}]
            </span>
          );
        }
        return null;
      })}
    </>
  );
};

interface FigureImageSlotProps {
  imgPath: string;
  chapterDir: string;
  altText: string;
  onInspectFigure?: (asset: LightboxAsset) => void;
}

const FigureImageSlot: React.FC<FigureImageSlotProps> = ({
  imgPath,
  chapterDir,
  altText,
  onInspectFigure,
}) => {
  const [failed, setFailed] = useState(false);
  const src = `/api/figure?path=${encodeURIComponent(imgPath)}&chapterDir=${encodeURIComponent(
    chapterDir
  )}`;

  if (failed) {
    const fileName = imgPath.split('/').pop() || imgPath;
    return (
      <div className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-6 py-8 flex flex-col items-center justify-center text-center gap-2">
        <FileImage className="w-6 h-6 text-[var(--ink-muted)]" aria-hidden="true" />
        <p className="text-xs font-medium text-[var(--ink-secondary)]">
          Bản vẽ minh họa gốc ({fileName})
        </p>
        <p className="text-xs text-[var(--ink-muted)] max-w-md">{altText}</p>
      </div>
    );
  }

  return (
    <div className="relative group flex flex-col items-center">
      <img
        src={src}
        alt={altText}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        onClick={() => onInspectFigure?.({ src, title: altText })}
        className={`max-h-[420px] w-auto mx-auto object-contain rounded border border-[var(--border-hairline)] bg-[#ffffff] p-2 ${
          onInspectFigure ? 'cursor-zoom-in' : ''
        }`}
      />
      {onInspectFigure && (
        <button
          type="button"
          onClick={() => onInspectFigure({ src, title: altText })}
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-lapis)] hover:underline"
        >
          <Maximize2 className="w-3 h-3" aria-hidden="true" />
          <span>Phóng to bản vẽ</span>
        </button>
      )}
    </div>
  );
};

interface CodeBlockCardProps {
  code: string;
  language: string;
}

const CodeBlockCard: React.FC<CodeBlockCardProps> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="my-6 rounded-xl border border-[var(--border-strong)] bg-[#1b1815] text-[#efe9df] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#342e27] bg-[#141210] text-xs text-[#a89d8c]">
        <span className="font-code tracking-wide">Bản mã {language.toUpperCase()}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-[#d6cbb7] hover:text-white hover:bg-[#2a251f] transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#7cc4a5]" aria-hidden="true" />
              <span>Đã chép</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sao chép</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-code text-[13px] leading-relaxed text-[#efe9df]">
        <code>{code}</code>
      </pre>
    </div>
  );
};

interface BlockListRendererProps {
  blocks: DocBlock[];
  macros: Record<string, string>;
  chapterDir: string;
  fontScale?: ReaderFontScale;
  enableDropCap?: boolean;
  onInspectFigure?: (asset: LightboxAsset) => void;
}

const PROSE_SIZE_CLASS: Record<ReaderFontScale, string> = {
  sm: 'text-[15.5px] leading-[1.78]',
  md: 'text-[17.5px] leading-[1.84]',
  lg: 'text-[19.5px] leading-[1.88]',
};

export const BlockListRenderer: React.FC<BlockListRendererProps> = ({
  blocks,
  macros,
  chapterDir,
  fontScale = 'md',
  enableDropCap = false,
  onInspectFigure,
}) => {
  const firstParagraphIdx = useMemo(
    () => (enableDropCap ? blocks.findIndex((b) => b.type === 'paragraph') : -1),
    [blocks, enableDropCap]
  );

  const proseClass = PROSE_SIZE_CLASS[fontScale];

  return (
    <>
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <React.Fragment key={idx}>
                {idx > 2 && <ClassicalFleuronDivider compact />}
                <h2
                  id={block.id}
                  className="font-display text-2xl sm:text-[1.65rem] font-bold text-[var(--ink-primary)] mt-10 mb-4 scroll-mt-24 tracking-tight pb-2 border-b border-[var(--border-hairline)]"
                >
                  <span className="text-[var(--accent-bronze)] font-normal italic tabular-nums mr-2.5">
                    § {block.number}.
                  </span>
                  <InlineRenderer spans={block.spans} macros={macros} />
                </h2>
              </React.Fragment>
            );
          }
          if (block.level === 2) {
            return (
              <h3
                key={idx}
                id={block.id}
                className="font-display text-lg sm:text-xl font-semibold text-[var(--ink-primary)] mt-8 mb-3 scroll-mt-24"
              >
                <span className="text-[var(--accent-bronze)] font-normal tabular-nums mr-2">
                  {block.number}
                </span>
                <InlineRenderer spans={block.spans} macros={macros} />
              </h3>
            );
          }
          return (
            <h4
              key={idx}
              id={block.id}
              className="font-display text-base font-semibold text-[var(--ink-secondary)] mt-6 mb-2 scroll-mt-24"
            >
              <InlineRenderer spans={block.spans} macros={macros} />
            </h4>
          );
        }

        if (block.type === 'paragraph') {
          const hasDropCap = idx === firstParagraphIdx;
          return (
            <p
              key={idx}
              className={`font-editorial ${proseClass} text-[var(--ink-primary)] my-4 ${
                hasDropCap ? 'classical-drop-cap' : ''
              }`}
            >
              <InlineRenderer spans={block.spans} macros={macros} />
            </p>
          );
        }

        if (block.type === 'math') {
          return (
            <div
              key={idx}
              className="my-6 px-4 py-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] flex items-center justify-between gap-4 overflow-x-auto"
            >
              <div className="flex-1 min-w-0">
                <MathView latex={block.latex} displayMode={true} macros={macros} />
              </div>
              {block.equationNumber !== undefined && (
                <span className="font-display italic text-sm text-[var(--accent-bronze)] tabular-nums shrink-0">
                  ({block.equationNumber})
                </span>
              )}
            </div>
          );
        }

        if (block.type === 'code') {
          return <CodeBlockCard key={idx} code={block.code} language={block.language} />;
        }

        if (block.type === 'note') {
          return (
            <aside
              key={idx}
              className="relative my-8 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] px-6 py-5"
            >
              <CornerFiligree />
              <p className="font-display text-sm font-bold text-[var(--accent-bronze)] mb-2">
                Chú giải học thuật · {block.title}
              </p>
              <div className="text-[15.5px] leading-relaxed text-[var(--ink-secondary)] [&>p]:my-2 [&>p]:text-[15.5px]">
                <BlockListRenderer
                  blocks={block.bodyBlocks}
                  macros={macros}
                  chapterDir={chapterDir}
                  fontScale="sm"
                  onInspectFigure={onInspectFigure}
                />
              </div>
            </aside>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={idx}
              className={`my-4 pl-6 space-y-2.5 font-editorial ${proseClass} text-[var(--ink-primary)] ${
                block.ordered ? 'list-decimal' : 'list-disc'
              }`}
            >
              {block.items.map((itemBlocks, itemIdx) => (
                <li key={itemIdx} className="[&>p]:my-1">
                  <BlockListRenderer
                    blocks={itemBlocks}
                    macros={macros}
                    chapterDir={chapterDir}
                    fontScale={fontScale}
                    onInspectFigure={onInspectFigure}
                  />
                </li>
              ))}
            </ListTag>
          );
        }

        if (block.type === 'figure') {
          const gridCols =
            block.images.length >= 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1';
          return (
            <figure
              key={idx}
              className="relative my-8 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5"
            >
              <CornerFiligree />
              <div className={`grid ${gridCols} gap-4 items-center`}>
                {block.images.map((img, i) => (
                  <FigureImageSlot
                    key={`${img}-${i}`}
                    imgPath={img}
                    chapterDir={chapterDir}
                    altText={`Hình ${block.figureNumber} trong giáo trình`}
                    onInspectFigure={onInspectFigure}
                  />
                ))}
              </div>
              {block.captionSpans.length > 0 && (
                <figcaption className="mt-4 pt-3 border-t border-[var(--border-hairline)] font-editorial italic text-sm text-[var(--ink-secondary)] text-center leading-relaxed">
                  <span className="font-display not-italic font-semibold text-[var(--ink-primary)] tabular-nums">
                    Hình {block.figureNumber}.{' '}
                  </span>
                  <InlineRenderer spans={block.captionSpans} macros={macros} />
                </figcaption>
              )}
            </figure>
          );
        }

        return null;
      })}
    </>
  );
};
