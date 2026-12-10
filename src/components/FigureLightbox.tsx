import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { CornerFiligree } from './ClassicalArt';

export interface LightboxAsset {
  src: string;
  title: string;
  caption?: string;
}

interface FigureLightboxProps {
  asset: LightboxAsset | null;
  onClose: () => void;
}

export const FigureLightbox: React.FC<FigureLightboxProps> = ({ asset, onClose }) => {
  useEffect(() => {
    if (!asset) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [asset, onClose]);

  if (!asset) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Xem chi tiết hình: ${asset.title}`}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#141210]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl rounded-xl border border-[var(--border-strong)] bg-[var(--bg-paper)] p-5 sm:p-7 shadow-2xl"
      >
        <CornerFiligree />

        <div className="flex items-start justify-between gap-4 pb-3 mb-4 border-b border-[var(--border-hairline)]">
          <div>
            <p className="text-xs text-[var(--ink-muted)]">Bản lưu trữ hình ảnh & đồ thị</p>
            <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
              {asset.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng khung phóng to hình"
            className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[#fcf9f2] p-3 flex items-center justify-center max-h-[68vh] overflow-auto">
          <img
            src={asset.src}
            alt={asset.title}
            referrerPolicy="no-referrer"
            className="max-h-[62vh] w-auto object-contain rounded"
          />
        </div>

        {asset.caption && (
          <p className="mt-3 text-center font-editorial italic text-sm text-[var(--ink-secondary)]">
            {asset.caption}
          </p>
        )}
      </div>
    </div>
  );
};
