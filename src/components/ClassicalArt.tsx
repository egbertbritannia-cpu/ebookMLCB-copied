import React, { useState } from 'react';
import frontispieceImg from '../assets/images/classical_ml_frontispiece_1796805580827.jpg';
import linearGeometryImg from '../assets/images/plate_linear_geometry_1796805566737.jpg';
import gradientTopographyImg from '../assets/images/plate_gradient_topography_1796805568167.jpg';
import neuralConstellationImg from '../assets/images/plate_neural_constellation_1796805569126.jpg';
import dimensionalityPrismImg from '../assets/images/plate_dimensionality_prism_1796805572581.jpg';

export const CLASSICAL_PLATES = {
  frontispiece: {
    src: frontispieceImg,
    plateCode: 'Bản khắc Frontispiece',
    title: 'Hình học Tư duy, Quang phổ & Đo lường Thuật toán',
    caption: 'Minh họa đồng bản phong cách thế kỷ XVIII: khối đa diện, la bàn tỷ lệ và phép biến đổi hàm sóng.',
  },
  linearGeometry: {
    src: linearGeometryImg,
    plateCode: 'Bản khắc I · Đại số & Hình học Phẳng',
    title: 'Không gian Vector Euclid & Phép chiếu Trực giao',
    caption: 'Phân tách trực giao u = p + n và thiết diện conic nền tảng cho Hồi quy và Tối ưu lồi.',
  },
  gradientTopography: {
    src: gradientTopographyImg,
    plateCode: 'Bản khắc II · Địa hình Tối ưu hóa',
    title: 'Thung lũng Hàm mất mát & Đường đồng mức Đạo hàm',
    caption: 'Quỹ đạo hạ dốc theo ngược hướng gradient hội tụ về lòng chảo cực tiểu.',
  },
  neuralConstellation: {
    src: neuralConstellationImg,
    plateCode: 'Bản khắc III · Giải phẫu Mạng Neuron',
    title: ' Mạng lưới Liên kết Đa tầng & Sóng Kích hoạt Phi tuyến',
    caption: 'Cấu trúc truyền tin qua các nút thần kinh nhân tạo và phép biến đổi không gian đặc trưng.',
  },
  dimensionalityPrism: {
    src: dimensionalityPrismImg,
    plateCode: 'Bản khắc IV · Lăng kính Giảm chiều',
    title: 'Phép chiếu Bóng Đa diện Cao chiều xuống Mặt phẳng Con',
    caption: 'Bảo toàn phương sai cực đại trong Phân tích Thành phần chính (PCA) & Giá trị Suy biến (SVD).',
  },
} as const;

export type ClassicalPlateKey = keyof typeof CLASSICAL_PLATES;

export interface PartVisualMeta {
  roman: string;
  latinMotto: string;
  vietnameseTheme: string;
  plateKey: ClassicalPlateKey;
  emblemType: 'astrolabe' | 'compass' | 'polyhedron' | 'pendulum' | 'constellation' | 'matrix' | 'prism';
}

export const PART_VISUAL_DIRECTORY: Record<string, PartVisualMeta> = {
  'part-0': {
    roman: 'PROLOGUS',
    latinMotto: ' Scientia ex Mensura et Ratione',
    vietnameseTheme: 'Khởi nguồn Trí tuệ Nhân tạo & Tư duy Mô hình hóa',
    plateKey: 'frontispiece',
    emblemType: 'astrolabe',
  },
  'part-1': {
    roman: 'PARS I',
    latinMotto: 'Ordo in Varietate Datorum',
    vietnameseTheme: 'Phân loại Học máy, Đặc trưng & Cân bằng Khái quát hóa',
    plateKey: 'frontispiece',
    emblemType: 'compass',
  },
  'part-2': {
    roman: 'PARS II',
    latinMotto: 'Fundamenta Geometriae et Probabilitatis',
    vietnameseTheme: 'Không gian Tuyến tính, Giải tích Ma trận & Tập lồi',
    plateKey: 'linearGeometry',
    emblemType: 'polyhedron',
  },
  'part-3': {
    roman: 'PARS III',
    latinMotto: 'Approximatio et Partitio Spatii',
    vietnameseTheme: 'Hồi quy Tuyến tính, Phân cụm Voronoi & Suy diễn Bayes',
    plateKey: 'linearGeometry',
    emblemType: 'compass',
  },
  'part-4': {
    roman: 'PARS IV',
    latinMotto: 'Descensus ad Minimum Globale',
    vietnameseTheme: 'Động lực học Đạo hàm Bậc nhất, Quán tính & Nesterov',
    plateKey: 'gradientTopography',
    emblemType: 'pendulum',
  },
  'part-5': {
    roman: 'PARS V',
    latinMotto: ' Architectura Connexionum Neuralium',
    vietnameseTheme: 'Siêu phẳng Perceptron, Hồi quy Softmax & Lan truyền ngược',
    plateKey: 'neuralConstellation',
    emblemType: 'constellation',
  },
  'part-6': {
    roman: 'PARS VI',
    latinMotto: 'Affinitas et Factorizatio Matricum',
    vietnameseTheme: 'Lọc Cộng tác Lân cận & Không gian Nhân tố Ẩn',
    plateKey: 'dimensionalityPrism',
    emblemType: 'matrix',
  },
  'part-7': {
    roman: 'PARS VII',
    latinMotto: 'Projectio Orthogonalis et Essentia',
    vietnameseTheme: 'Phân rã Giá trị Suy biến (SVD) & Thành phần Chính (PCA)',
    plateKey: 'dimensionalityPrism',
    emblemType: 'prism',
  },
};

/**
 * Symmetrical printers' fleuron divider with central geometric compass star.
 */
export const ClassicalFleuronDivider: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    aria-hidden="true"
    className={`flex items-center justify-center gap-3 text-[var(--border-strong)] select-none ${
      compact ? 'my-4' : 'my-7'
    }`}
  >
    <span className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent to-[var(--border-strong)]" />
    <svg width="54" height="16" viewBox="0 0 54 16" fill="none" className="shrink-0">
      <circle cx="9" cy="8" r="1.6" fill="currentColor" />
      <path d="M16 8L21 4.5L26 8L21 11.5L16 8Z" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="27" cy="8" r="2.3" fill="var(--accent-bronze)" />
      <path d="M28 8L33 4.5L38 8L33 11.5L28 8Z" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="45" cy="8" r="1.6" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent to-[var(--border-strong)]" />
  </div>
);

/**
 * Delicate 18th-century intaglio corner ornaments placed inside relative containers.
 */
export const CornerFiligree: React.FC = () => (
  <>
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute top-2 left-2 w-4 h-4 text-[var(--border-strong)]"
      viewBox="0 0 18 18"
      fill="none"
    >
      <path d="M1 17V1H17" stroke="currentColor" strokeWidth="1.2" />
      <path d="M1 7C4.3 7 7 4.3 7 1" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="3.5" cy="3.5" r="1" fill="currentColor" />
    </svg>
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute top-2 right-2 w-4 h-4 text-[var(--border-strong)]"
      viewBox="0 0 18 18"
      fill="none"
    >
      <path d="M17 17V1H1" stroke="currentColor" strokeWidth="1.2" />
      <path d="M17 7C13.7 7 11 4.3 11 1" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="14.5" cy="3.5" r="1" fill="currentColor" />
    </svg>
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 text-[var(--border-strong)]"
      viewBox="0 0 18 18"
      fill="none"
    >
      <path d="M1 1V17H17" stroke="currentColor" strokeWidth="1.2" />
      <path d="M1 11C4.3 11 7 13.7 7 17" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="3.5" cy="14.5" r="1" fill="currentColor" />
    </svg>
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 text-[var(--border-strong)]"
      viewBox="0 0 18 18"
      fill="none"
    >
      <path d="M17 1V17H1" stroke="currentColor" strokeWidth="1.2" />
      <path d="M17 11C13.7 11 11 13.7 11 17" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="14.5" cy="14.5" r="1" fill="currentColor" />
    </svg>
  </>
);

/**
 * Custom mathematical SVG medallion emblem representing each Part's geometry.
 */
export const PartGeometricEmblem: React.FC<{
  type: PartVisualMeta['emblemType'];
  className?: string;
}> = ({ type, className = 'w-11 h-11' }) => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      className={`${className} text-[var(--accent-lapis)] shrink-0`}
    >
      <circle cx="24" cy="24" r="22" stroke="var(--border-strong)" strokeWidth="1" />
      <circle
        cx="24"
        cy="24"
        r="19"
        stroke="var(--border-hairline)"
        strokeWidth="0.8"
        strokeDasharray="2 2"
      />
      {type === 'astrolabe' && (
        <>
          <ellipse cx="24" cy="24" rx="14" ry="7" stroke="currentColor" strokeWidth="1.3" />
          <ellipse
            cx="24"
            cy="24"
            rx="7"
            ry="14"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <line x1="10" y1="24" x2="38" y2="24" stroke="var(--accent-bronze)" strokeWidth="1.1" />
          <line x1="24" y1="10" x2="24" y2="38" stroke="var(--accent-bronze)" strokeWidth="1.1" />
          <circle cx="24" cy="24" r="2.5" fill="var(--accent-crimson)" />
        </>
      )}
      {type === 'compass' && (
        <>
          <path d="M24 10L15 35M24 10L33 35" stroke="currentColor" strokeWidth="1.5" />
          <path d="M13 28C19 31 29 31 35 28" stroke="var(--accent-bronze)" strokeWidth="1.2" />
          <circle cx="24" cy="10" r="2.5" fill="var(--accent-bronze)" />
        </>
      )}
      {type === 'polyhedron' && (
        <>
          <polygon
            points="24,9 37,18 33,35 15,35 11,18"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <line x1="24" y1="9" x2="24" y2="25" stroke="currentColor" strokeWidth="1" />
          <line x1="11" y1="18" x2="24" y2="25" stroke="currentColor" strokeWidth="1" />
          <line x1="37" y1="18" x2="24" y2="25" stroke="currentColor" strokeWidth="1" />
          <line x1="15" y1="35" x2="24" y2="25" stroke="var(--accent-bronze)" strokeWidth="1" />
          <line x1="33" y1="35" x2="24" y2="25" stroke="var(--accent-bronze)" strokeWidth="1" />
        </>
      )}
      {type === 'pendulum' && (
        <>
          <path
            d="M11 16Q24 39 37 14"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M14 21Q24 36 34 19"
            stroke="var(--accent-bronze)"
            strokeWidth="1"
            strokeDasharray="2 2"
            fill="none"
          />
          <circle cx="24" cy="26.5" r="3" fill="var(--accent-crimson)" />
        </>
      )}
      {type === 'constellation' && (
        <>
          <line x1="14" y1="16" x2="24" y2="13" stroke="currentColor" strokeWidth="1.1" />
          <line x1="14" y1="16" x2="24" y2="24" stroke="currentColor" strokeWidth="1.1" />
          <line x1="14" y1="32" x2="24" y2="24" stroke="currentColor" strokeWidth="1.1" />
          <line x1="14" y1="32" x2="24" y2="35" stroke="currentColor" strokeWidth="1.1" />
          <line x1="24" y1="13" x2="35" y2="24" stroke="var(--accent-bronze)" strokeWidth="1.2" />
          <line x1="24" y1="24" x2="35" y2="24" stroke="var(--accent-bronze)" strokeWidth="1.2" />
          <line x1="24" y1="35" x2="35" y2="24" stroke="var(--accent-bronze)" strokeWidth="1.2" />
          {[
            [14, 16],
            [14, 32],
            [24, 13],
            [24, 24],
            [24, 35],
            [35, 24],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.3" fill="currentColor" />
          ))}
        </>
      )}
      {type === 'matrix' && (
        <>
          <path d="M16 13H13V35H16M32 13H35V35H32" stroke="currentColor" strokeWidth="1.4" />
          {[18, 24, 30].map((x) =>
            [18, 24, 30].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="1.7"
                fill={x === y ? 'var(--accent-crimson)' : 'currentColor'}
              />
            ))
          )}
        </>
      )}
      {type === 'prism' && (
        <>
          <polygon points="24,11 36,31 12,31" stroke="currentColor" strokeWidth="1.4" />
          <line
            x1="12"
            y1="36"
            x2="36"
            y2="36"
            stroke="var(--accent-bronze)"
            strokeWidth="1.5"
          />
          <line
            x1="24"
            y1="11"
            x2="24"
            y2="36"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
        </>
      )}
    </svg>
  );
};

/**
 * Archival Copperplate Image Container with Zero-Broken-Image fallback & optional zoom handler.
 */
export const EngravedPlateImage: React.FC<{
  plateKey: ClassicalPlateKey;
  aspectClass?: string;
  onInspect?: (src: string, title: string, caption: string) => void;
}> = ({ plateKey, aspectClass = 'aspect-[16/9]', onInspect }) => {
  const [failed, setFailed] = useState(false);
  const plate = CLASSICAL_PLATES[plateKey];

  return (
    <figure className="relative rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] p-2.5 overflow-hidden">
      <div className={`relative w-full ${aspectClass} overflow-hidden rounded border border-[var(--border-hairline)] bg-[#f4ebd9]`}>
        {!failed ? (
          <img
            src={plate.src}
            alt={`${plate.title} — ${plate.caption}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            onClick={() => onInspect?.(plate.src, plate.title, plate.caption)}
            className={`w-full h-full object-cover ${
              onInspect ? 'cursor-zoom-in transition-transform duration-200 hover:scale-[1.015]' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-inset)]">
            <PartGeometricEmblem type="astrolabe" className="w-14 h-14 mb-2" />
            <p className="font-display text-sm font-semibold text-[var(--ink-primary)]">
              {plate.title}
            </p>
            <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-sm">{plate.caption}</p>
          </div>
        )}
      </div>
      <figcaption className="mt-2 px-1 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <span className="font-display italic text-[var(--ink-secondary)]">
          {plate.plateCode}: {plate.title}
        </span>
        {onInspect && !failed && (
          <button
            type="button"
            onClick={() => onInspect(plate.src, plate.title, plate.caption)}
            className="text-[11px] font-medium text-[var(--accent-lapis)] hover:underline whitespace-nowrap shrink-0"
          >
            Phóng to bản khắc
          </button>
        )}
      </figcaption>
    </figure>
  );
};
