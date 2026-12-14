import React, { useEffect, useState } from 'react';
import type { ChapterMeta, LabId } from './types';
import { BookReader } from './components/BookReader';
import { FigureLightbox, type LightboxAsset } from './components/FigureLightbox';
import { InteractiveLab } from './components/InteractiveLab';
import { CodeExplorer } from './components/CodeExplorer';
import { KnowledgeAtlas } from './components/KnowledgeAtlas';
import type { ReaderFontScale } from './components/LatexRenderer';
import { SearchDialog } from './components/SearchDialog';

type ActiveView = 'atlas' | 'reader' | 'lab' | 'code';

const STORAGE_KEYS = {
  darkMode: 'mlcb_theme_dark_v1',
  fontScale: 'mlcb_reader_scale_v1',
  completed: 'mlcb_completed_chapters_v1',
  bookmarks: 'mlcb_bookmarked_chapters_v1',
  lastChapter: 'mlcb_last_chapter_v1',
} as const;

function readJsonArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const App: React.FC = () => {
  const [chapters, setChapters] = useState<ChapterMeta[]>([]);
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'reader' || params.get('autostart') === '1') {
      return 'reader';
    }
    return 'atlas';
  });
  const [activeChapterId, setActiveChapterId] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.lastChapter) || '00-introduce';
    } catch {
      return '00-introduce';
    }
  });
  const [activeLab, setActiveLab] = useState<LabId>('linear-regression');
  const [selectedCodePath, setSelectedCodePath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [lightboxAsset, setLightboxAsset] = useState<LightboxAsset | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.darkMode) === '1';
    } catch {
      return false;
    }
  });

  const [fontScale, setFontScale] = useState<ReaderFontScale>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.fontScale);
      return saved === 'sm' || saved === 'md' || saved === 'lg' ? saved : 'md';
    } catch {
      return 'md';
    }
  });

  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    readJsonArray(STORAGE_KEYS.completed)
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readJsonArray(STORAGE_KEYS.bookmarks)
  );

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(STORAGE_KEYS.darkMode, darkMode ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.fontScale, fontScale);
    } catch {
      // ignore
    }
  }, [fontScale]);

  useEffect(() => {
    fetch('/api/chapters')
      .then((res) => res.json() as Promise<{ chapters: ChapterMeta[] }>)
      .then((data) => {
        setChapters(data.chapters);
      })
      .catch((err) => {
        console.error('Failed to load chapter catalog:', err);
      });
  }, []);

  // Global keyboard shortcut: `/` or `Ctrl+K` / `Cmd+K` opens full-text search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!isTyping && e.key === '/' && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const handleSelectChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setActiveView('reader');
    setMobileMenuOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEYS.lastChapter, chapterId);
    } catch {
      // ignore
    }
  };

  const handleToggleCompleted = (chapterId: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId];
      try {
        window.localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleToggleBookmark = (chapterId: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId];
      try {
        window.localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleOpenLab = (labId: LabId) => {
    setActiveLab(labId);
    setActiveView('lab');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenCodeFile = (filePath: string) => {
    setSelectedCodePath(filePath);
    setActiveView('code');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[var(--bg-paper)]/95 backdrop-blur border-b border-[var(--border-strong)]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8 py-3.5">
          {/* Zone 1: Single text element wordmark in Playfair Display */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('atlas');
              setMobileMenuOpen(false);
            }}
            className="font-display text-base sm:text-xl font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            Machine Learning Cơ Bản
          </a>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--ink-secondary)]"
          >
            <button
              type="button"
              onClick={() => setActiveView('atlas')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'atlas'
                  ? 'border-[var(--accent-bronze)] text-[var(--ink-primary)] font-semibold'
                  : 'border-transparent hover:text-[var(--ink-primary)]'
              }`}
            >
              Bản đồ tri thức
            </button>
            <button
              type="button"
              onClick={() => setActiveView('reader')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'reader'
                  ? 'border-[var(--accent-bronze)] text-[var(--ink-primary)] font-semibold'
                  : 'border-transparent hover:text-[var(--ink-primary)]'
              }`}
            >
              Giáo trình
            </button>
            <button
              type="button"
              onClick={() => setActiveView('lab')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'lab'
                  ? 'border-[var(--accent-bronze)] text-[var(--ink-primary)] font-semibold'
                  : 'border-transparent hover:text-[var(--ink-primary)]'
              }`}
            >
              Phòng thí nghiệm
            </button>
            <button
              type="button"
              onClick={() => setActiveView('code')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'code'
                  ? 'border-[var(--accent-bronze)] text-[var(--ink-primary)] font-semibold'
                  : 'border-transparent hover:text-[var(--ink-primary)]'
              }`}
            >
              Mã nguồn
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="py-1 border-b-2 border-transparent hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              Tra cứu
            </button>
          </nav>

          {/* Zone 3: 1 primary action on desktop, compact menu button on mobile */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveView((prev) => (prev === 'reader' ? 'lab' : 'reader'))
              }
              className="hidden md:inline-flex px-4 py-2 text-xs font-semibold text-[#fcf9f2] dark:text-[#141210] bg-[var(--accent-lapis)] rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              {activeView === 'reader' ? 'Thực hành Mô phỏng' : 'Đọc Giáo trình'}
            </button>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label="Mở trình đơn điều hướng"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-inset)] border border-[var(--border-strong)] rounded-lg hover:bg-[var(--bg-canvas)] transition-colors whitespace-nowrap shrink-0"
            >
              {mobileMenuOpen ? 'Đóng' : 'Trình đơn'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="md:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-paper)] px-4 py-3 grid grid-cols-2 gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setActiveView('atlas');
                setMobileMenuOpen(false);
              }}
              className={`px-3 py-2.5 rounded-lg text-xs font-medium text-left ${
                activeView === 'atlas'
                  ? 'bg-[var(--bg-inset)] text-[var(--ink-primary)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              Bản đồ tri thức
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('reader');
                setMobileMenuOpen(false);
              }}
              className={`px-3 py-2.5 rounded-lg text-xs font-medium text-left ${
                activeView === 'reader'
                  ? 'bg-[var(--bg-inset)] text-[var(--ink-primary)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              Giáo trình ({chapters.length || 29} chương)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('lab');
                setMobileMenuOpen(false);
              }}
              className={`px-3 py-2.5 rounded-lg text-xs font-medium text-left ${
                activeView === 'lab'
                  ? 'bg-[var(--bg-inset)] text-[var(--ink-primary)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              Phòng thí nghiệm
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('code');
                setMobileMenuOpen(false);
              }}
              className={`px-3 py-2.5 rounded-lg text-xs font-medium text-left ${
                activeView === 'code'
                  ? 'bg-[var(--bg-inset)] text-[var(--ink-primary)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              Mã nguồn &amp; Notebook
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchOpen(true);
              }}
              className="col-span-2 px-3 py-2.5 rounded-lg text-xs font-medium text-left text-[var(--ink-secondary)] bg-[var(--bg-elevated)] border border-[var(--border-hairline)]"
            >
              Tra cứu toàn văn giáo trình (phím /)
            </button>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        {activeView === 'atlas' && (
          <KnowledgeAtlas
            chapters={chapters}
            completedIds={completedIds}
            bookmarkedIds={bookmarkedIds}
            lastReadId={activeChapterId}
            onOpenChapter={handleSelectChapter}
            onOpenLab={handleOpenLab}
            onInspectAsset={setLightboxAsset}
          />
        )}

        {activeView === 'reader' && (
          <BookReader
            chapters={chapters}
            activeChapterId={activeChapterId}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            completedIds={completedIds}
            onToggleCompleted={handleToggleCompleted}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onSelectChapter={handleSelectChapter}
            onOpenLab={handleOpenLab}
            onOpenCodeFile={handleOpenCodeFile}
            onInspectAsset={setLightboxAsset}
          />
        )}

        {activeView === 'lab' && (
          <InteractiveLab
            activeLab={activeLab}
            onSelectLab={setActiveLab}
            onJumpToChapter={handleSelectChapter}
          />
        )}

        {activeView === 'code' && <CodeExplorer initialFilePath={selectedCodePath} />}
      </main>

      {/* Quiet Editorial Colophon Footer */}
      <footer className="border-t border-[var(--border-strong)] bg-[var(--bg-paper)] mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <p className="font-editorial">
            Bản thảo giáo trình, hình vẽ toán học và mã nguồn thuộc tác giả Vũ Hữu Tiệp
            {' '}· <a className="underline" href="https://machinelearningcoban.com/">Trang của tác giả</a>
            {' '}· <a className="underline" href="https://github.com/tiepvupsu/ebookMLCB">Nguồn giáo trình</a>
            {' '}· <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
            {' '}· Ấn bản đọc và thí nghiệm tương tác.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('atlas')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Bản đồ tri thức
            </button>
            <button
              type="button"
              onClick={() => handleSelectChapter('10-linear-regression')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Hồi quy tuyến tính
            </button>
            <button
              type="button"
              onClick={() => handleSelectChapter('15-gradient-descent-1')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Gradient Descent
            </button>
            <button
              type="button"
              onClick={() => handleOpenLab('pca')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Mô phỏng PCA
            </button>
          </div>
        </div>
      </footer>

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectChapter={handleSelectChapter}
      />

      <FigureLightbox asset={lightboxAsset} onClose={() => setLightboxAsset(null)} />
    </div>
  );
};

export default App;
