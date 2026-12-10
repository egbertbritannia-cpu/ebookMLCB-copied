import React, { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { SearchHit } from '../types';
import { CornerFiligree } from './ClassicalArt';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  onSelectChapter: (chapterId: string) => void;
}

export const SearchDialog: React.FC<SearchDialogProps> = ({
  open,
  onClose,
  onSelectChapter,
}) => {
  const [query, setQuery] = useState<string>('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((res) => res.json() as Promise<{ hits: SearchHit[] }>)
        .then((data) => {
          if (!cancelled) {
            setHits(data.hits);
            setSearching(false);
          }
        })
        .catch(() => {
          if (!cancelled) setSearching(false);
        });
    }, 160);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu toàn văn giáo trình"
      className="fixed inset-0 z-50 bg-[#141210]/65 backdrop-blur-[2px] flex items-start justify-center pt-16 px-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[var(--bg-paper)] rounded-2xl border border-[var(--border-strong)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerFiligree />

        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-hairline)]">
          <Search className="w-4 h-4 text-[var(--accent-bronze)] shrink-0" aria-hidden="true" />
          <label htmlFor="global-book-search" className="sr-only">
            Nhập từ khóa thuật toán hoặc khái niệm toán học
          </label>
          <input
            id="global-book-search"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tra cứu thuật toán, định lý, ký hiệu (ví dụ: hàm mất mát, eigenfaces, SVD, Bayes)..."
            className="flex-1 text-sm bg-transparent text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại tra cứu"
            className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[430px] overflow-y-auto p-4">
          {query.trim().length < 2 && (
            <div className="py-8 px-4 text-center">
              <p className="font-display text-base text-[var(--ink-primary)]">
                Thẻ Mục Lục Tra Cứu Toàn Văn 29 Chương
              </p>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                Nhập từ khóa bất kỳ để tìm chính xác đoạn văn, công thức hoặc thuật toán trong sách.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {['hàm mất mát', 'gradient descent', 'overfitting', 'eigenfaces', 'collaborative'].map(
                  (sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setQuery(sample)}
                      className="px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-hairline)] rounded-lg hover:border-[var(--border-strong)] transition-colors"
                    >
                      {sample}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {query.trim().length >= 2 && searching && (
            <p className="py-8 text-center text-sm text-[var(--ink-muted)]">Đang lục tìm bản thảo...</p>
          )}

          {query.trim().length >= 2 && !searching && hits.length === 0 && (
            <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
              Không tìm thấy mục nào khớp với “{query}”.
            </p>
          )}

          {hits.length > 0 && (
            <ul className="space-y-2">
              {hits.map((hit) => (
                <li key={hit.chapterId}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectChapter(hit.chapterId);
                      onClose();
                    }}
                    className="w-full text-left p-3.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                      <span>
                        {hit.partTitle} · {hit.numberLabel}
                      </span>
                      <span className="font-code tabular-nums text-[var(--accent-bronze)]">
                        {hit.matchCount} trích dẫn
                      </span>
                    </div>
                    <p className="mt-1 font-display text-base font-bold text-[var(--ink-primary)]">
                      {hit.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)] line-clamp-2 leading-relaxed">
                      {hit.snippet}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
