export type LabId = 'linear-regression' | 'kmeans' | 'gradient-descent' | 'perceptron' | 'pca';

export interface ChapterMeta {
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  partId: string;
  partTitle: string;
  texPath: string;
  chapterDir: string;
  labId?: LabId;
  summary: string;
}

export interface ChapterAsset {
  name: string;
  relativePath: string;
  type: 'python' | 'notebook' | 'image';
  sizeBytes: number;
}

export interface ChapterDetailResponse {
  chapter: ChapterMeta;
  rawTex: string;
  assets: ChapterAsset[];
}

export interface SearchHit {
  chapterId: string;
  numberLabel: string;
  title: string;
  partTitle: string;
  snippet: string;
  matchCount: number;
}

export interface CodeFileEntry {
  path: string;
  name: string;
  type: 'python' | 'notebook' | 'tex';
  chapterTitle: string;
  partTitle: string;
  sizeBytes: number;
}

export interface NotebookCell {
  cell_type: 'markdown' | 'code' | 'raw';
  source: string;
  outputs?: string[];
}

export interface CodeContentResponse {
  path: string;
  name: string;
  type: 'python' | 'notebook' | 'tex';
  rawText?: string;
  cells?: NotebookCell[];
}
