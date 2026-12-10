import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileCode, FileText, Notebook } from 'lucide-react';
import type { CodeContentResponse, CodeFileEntry } from '../types';
import { CornerFiligree } from './ClassicalArt';

interface CodeExplorerProps {
  initialFilePath?: string | null;
}

export const CodeExplorer: React.FC<CodeExplorerProps> = ({ initialFilePath }) => {
  const [files, setFiles] = useState<CodeFileEntry[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'notebook' | 'python' | 'tex'>('all');
  const [query, setQuery] = useState<string>('');
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [content, setContent] = useState<CodeContentResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/code-files')
      .then((res) => res.json() as Promise<{ files: CodeFileEntry[] }>)
      .then((data) => {
        setFiles(data.files);
        const preferred =
          initialFilePath && data.files.some((f) => f.path === initialFilePath)
            ? initialFilePath
            : data.files.find((f) => f.type === 'notebook')?.path || data.files[0]?.path || '';
        setSelectedPath(preferred);
      })
      .catch(() => setLoading(false));
  }, [initialFilePath]);

  useEffect(() => {
    if (!selectedPath) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/code-content?path=${encodeURIComponent(selectedPath)}`)
      .then((res) => res.json() as Promise<CodeContentResponse>)
      .then((data) => {
        if (!cancelled) {
          setContent(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedPath]);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter((f) => {
      if (filterType !== 'all' && f.type !== filterType) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.chapterTitle.toLowerCase().includes(q) ||
        f.path.toLowerCase().includes(q)
      );
    });
  }, [files, filterType, query]);

  const handleCopyAll = () => {
    if (!content) return;
    const text =
      content.rawText ??
      (content.cells ?? []).map((c) => c.source).join('\n\n# ---\n\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Archival File Catalogue */}
        <aside className="relative lg:col-span-4 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl p-5 lg:sticky lg:top-20">
          <CornerFiligree />
          <p className="text-xs font-medium text-[var(--accent-bronze)]">
            Lưu trữ Bản thảo &amp; Thực nghiệm
          </p>
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)] mt-0.5 mb-1">
            Kho Mã Nguồn &amp; Notebooks
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mb-3 tabular-nums">
            {files.length} tệp nguyên bản trong thư mục Chapters/
          </p>

          <div className="flex items-center gap-1 p-1 bg-[var(--bg-inset)] border border-[var(--border-hairline)] rounded-lg mb-3">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'notebook', label: 'Notebook' },
                { id: 'python', label: 'Python' },
                { id: 'tex', label: 'LaTeX' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterType(t.id)}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filterType === t.id
                    ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] font-semibold'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <label htmlFor="code-search-input" className="sr-only">
            Tìm tệp mã nguồn
          </label>
          <input
            id="code-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên tệp hoặc chương..."
            className="w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-lg text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-lapis)] mb-3"
          />

          <ul className="max-h-[520px] overflow-y-auto space-y-1 pr-1">
            {filteredFiles.map((f) => {
              const active = f.path === selectedPath;
              return (
                <li key={f.path}>
                  <button
                    type="button"
                    onClick={() => setSelectedPath(f.path)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-start gap-2.5 ${
                      active
                        ? 'bg-[var(--bg-inset)] text-[var(--ink-primary)] border border-[var(--border-strong)]'
                        : 'hover:bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border border-transparent'
                    }`}
                  >
                    {f.type === 'notebook' ? (
                      <Notebook
                        className="w-4 h-4 text-[var(--accent-bronze)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : f.type === 'python' ? (
                      <FileCode
                        className="w-4 h-4 text-[var(--accent-lapis)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <FileText
                        className="w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-code text-xs font-medium truncate">{f.name}</p>
                      <p className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5 tabular-nums">
                        {f.chapterTitle} · {(f.sizeBytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
            {filteredFiles.length === 0 && (
              <li className="text-xs text-[var(--ink-muted)] py-6 text-center">
                Không tìm thấy tệp phù hợp.
              </li>
            )}
          </ul>
        </aside>

        {/* Right Folio Manuscript Viewer */}
        <section className="lg:col-span-8 bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-2xl overflow-hidden min-w-0">
          {loading && (
            <div className="p-8 text-sm text-[var(--ink-muted)]">Đang mở bản thảo tệp...</div>
          )}

          {!loading && content && (
            <>
              <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-elevated)]">
                <div className="min-w-0">
                  <h3 className="font-code text-sm font-semibold text-[var(--ink-primary)] truncate">
                    {content.name}
                  </h3>
                  <p className="font-code text-xs text-[var(--ink-muted)] truncate mt-0.5">
                    {content.path}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-paper)] border border-[var(--border-strong)] rounded-lg hover:bg-[var(--bg-inset)] transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--accent-verdigris)]" aria-hidden="true" />
                      <span>Đã sao chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sao chép mã nguồn</span>
                    </>
                  )}
                </button>
              </div>

              {content.cells ? (
                <div className="p-5 space-y-5">
                  {content.cells.map((cell, idx) => (
                    <div key={idx} className="space-y-2">
                      {cell.cell_type === 'markdown' ? (
                        <div className="px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-sm text-[var(--ink-primary)] whitespace-pre-wrap leading-relaxed">
                          {cell.source}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-[var(--border-strong)] overflow-hidden">
                          <div className="px-3.5 py-1.5 bg-[#1b1815] border-b border-[#342e27] text-[11px] font-code text-[#b8ab96] tabular-nums">
                            Ô lệnh In [{idx + 1}]:
                          </div>
                          <pre className="p-4 bg-[#141210] text-[#efe9df] font-code text-xs leading-relaxed overflow-x-auto">
                            <code>{cell.source}</code>
                          </pre>
                          {cell.outputs && cell.outputs.length > 0 && (
                            <pre className="p-3.5 bg-[var(--bg-elevated)] border-t border-[var(--border-hairline)] text-[var(--ink-secondary)] font-code text-xs leading-relaxed overflow-x-auto">
                              {cell.outputs.join('\n')}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="p-5 bg-[#141210] text-[#efe9df] font-code text-xs leading-relaxed overflow-x-auto max-h-[760px]">
                  <code>{content.rawText}</code>
                </pre>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
