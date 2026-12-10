import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import type {
  ChapterAsset,
  ChapterMeta,
  CodeFileEntry,
  NotebookCell,
  SearchHit,
} from './src/types.ts';

const ROOT_DIR = process.cwd();
const CHAPTERS_ROOT = path.resolve(ROOT_DIR, 'Chapters');

const CHAPTER_CATALOG: ChapterMeta[] = [
  {
    id: '00-introduce',
    numberLabel: 'Mở đầu',
    title: 'Lời nói đầu & Giới thiệu Học máy',
    subtitle: 'Artificial Intelligence, Machine Learning & Deep Learning',
    partId: 'part-0',
    partTitle: 'Phần 0 · Mở đầu',
    texPath: 'Chapters/01_Overview/01_introduce2.tex',
    chapterDir: 'Chapters/00_loinoidau',
    summary: 'Tổng quan về Trí tuệ nhân tạo, Học máy, Học sâu, mục đích cuốn sách và lộ trình tiếp cận qua hàm mất mát và tối ưu.',
  },
  {
    id: '00-convex-preface',
    numberLabel: 'Phụ lục Mở đầu',
    title: 'Lời nói đầu: Tối ưu lồi & SVM',
    subtitle: 'Convex Optimization Preface',
    partId: 'part-0',
    partTitle: 'Phần 0 · Mở đầu',
    texPath: 'Chapters/00_loinoidau/loinoidau.tex',
    chapterDir: 'Chapters/00_loinoidau',
    summary: 'Giới thiệu chuyên đề Tối ưu lồi, Support Vector Machines và nền tảng Đại số tuyến tính của Vũ Hữu Tiệp.',
  },
  {
    id: '01-categories',
    numberLabel: 'Chương 1',
    title: 'Các khái niệm cơ bản',
    subtitle: 'Supervised, Unsupervised & Reinforcement Learning',
    partId: 'part-1',
    partTitle: 'Phần I · Tổng quan Machine Learning',
    texPath: 'Chapters/01_Overview/02_categories22.tex',
    chapterDir: 'Chapters/01_Overview',
    summary: 'Phân nhóm các thuật toán học máy: Học có giám sát, không giám sát, bán giám sát, hồi quy và phân loại.',
  },
  {
    id: '02-feature-engineering',
    numberLabel: 'Chương 2',
    title: 'Các kỹ thuật xây dựng đặc trưng',
    subtitle: 'Feature Engineering & Bag-of-Words',
    partId: 'part-1',
    partTitle: 'Phần I · Tổng quan Machine Learning',
    texPath: 'Chapters/01_Overview/11_featureengineering2.tex',
    chapterDir: 'Chapters/01_Overview/11_featureengineering',
    summary: 'Trích xuất và chuẩn hóa vector đặc trưng cho văn bản (Bag-of-Words), hình ảnh và dữ liệu bảng.',
  },
  {
    id: '03-overfitting',
    numberLabel: 'Chương 3',
    title: 'Quá khớp và Chính quy hóa',
    subtitle: 'Overfitting, Validation, Dropout & Weight Decay',
    partId: 'part-1',
    partTitle: 'Phần I · Tổng quan Machine Learning',
    texPath: 'Chapters/01_Overview/15_overfitting2.tex',
    chapterDir: 'Chapters/01_Overview/15_overfitting',
    labId: 'linear-regression',
    summary: 'Hiện tượng Underfitting, Overfitting, kiểm định chéo (Cross-validation), Early Stopping, L2 Regularization và Dropout.',
  },
  {
    id: '04-transfer-learning',
    numberLabel: 'Chương 4',
    title: 'Học chuyển giao',
    subtitle: 'Transfer Learning & Fine-tuning',
    partId: 'part-1',
    partTitle: 'Phần I · Tổng quan Machine Learning',
    texPath: 'Chapters/01_Overview/transfer_learning.tex',
    chapterDir: 'Chapters/01_Overview/q2_tl',
    summary: 'Tận dụng mô hình đã huấn luyện sẵn (Pre-trained Models) để trích xuất đặc trưng và tinh chỉnh cho bài toán mới.',
  },
  {
    id: '05-linear-algebra',
    numberLabel: 'Chương 5',
    title: 'Ôn tập Đại số tuyến tính',
    subtitle: 'Vectors, Matrices, Norms & Eigenvalues',
    partId: 'part-2',
    partTitle: 'Phần II · Nền tảng Toán học',
    texPath: 'Chapters/02_LinearAlgebra/linearalgebra2.tex',
    chapterDir: 'Chapters/02_LinearAlgebra',
    summary: 'Không gian vector, phép nhân ma trận, định thức, hạng ma trận, chuẩn (Norms), trị riêng và vector riêng.',
  },
  {
    id: '06-matrix-calculus',
    numberLabel: 'Chương 6',
    title: 'Giải tích ma trận',
    subtitle: 'Matrix Calculus, Gradients & Hessians',
    partId: 'part-2',
    partTitle: 'Phần II · Nền tảng Toán học',
    texPath: 'Chapters/02_LinearAlgebra/matrixcalc2.tex',
    chapterDir: 'Chapters/02_LinearAlgebra/matrixcalc',
    summary: 'Đạo hàm của hàm vô hướng theo vector và ma trận, quy tắc chuỗi và kiểm tra đạo hàm số học (Numerical Gradient Checking).',
  },
  {
    id: '07-probability',
    numberLabel: 'Chương 7',
    title: 'Ôn tập Xác suất',
    subtitle: 'Probability Distributions & Bayes Rule',
    partId: 'part-2',
    partTitle: 'Phần II · Nền tảng Toán học',
    texPath: 'Chapters/02_LinearAlgebra/30_prob2.tex',
    chapterDir: 'Chapters/02_LinearAlgebra/30_prob',
    summary: 'Xác suất có điều kiện, quy tắc Bayes, kỳ vọng, phương sai và các phân phối Bernoulli, Beta, Gaussian đa chiều.',
  },
  {
    id: '08-mle-map',
    numberLabel: 'Chương 8',
    title: 'Ước lượng tham số mô hình',
    subtitle: 'Maximum Likelihood (MLE) & Maximum A Posteriori (MAP)',
    partId: 'part-2',
    partTitle: 'Phần II · Nền tảng Toán học',
    texPath: 'Chapters/02_LinearAlgebra/31_mlemap2.tex',
    chapterDir: 'Chapters/02_LinearAlgebra',
    summary: 'Phương pháp hợp lý cực đại (MLE) và hậu nghiệm cực đại (MAP) để suy diễn tham số thống kê cho mô hình học máy.',
  },
  {
    id: '09-convex-sets',
    numberLabel: 'Chương 9',
    title: 'Tập lồi và Hàm lồi',
    subtitle: 'Convex Sets & Convex Functions',
    partId: 'part-2',
    partTitle: 'Phần II · Nền tảng Toán học',
    texPath: 'Chapters/02_LinearAlgebra/0_math.tex',
    chapterDir: 'Chapters/02_LinearAlgebra',
    summary: 'Định nghĩa tập lồi, hàm lồi, bất đẳng thức Jensen và điều kiện bậc nhất/bậc hai trong tối ưu lồi.',
  },
  {
    id: '10-linear-regression',
    numberLabel: 'Chương 10',
    title: 'Hồi quy tuyến tính',
    subtitle: 'Linear, Polynomial & Ridge Regression',
    partId: 'part-3',
    partTitle: 'Phần III · Thuật toán Học máy Cơ bản',
    texPath: 'Chapters/03_SimpleML/3_linearregression2.tex',
    chapterDir: 'Chapters/03_SimpleML/3_linearregression',
    labId: 'linear-regression',
    summary: 'Xây dựng hàm mất mát bình phương tối thiểu, nghiệm giả nghịch đảo, thủ thuật gộp hệ số điều chỉnh (bias trick) và hồi quy Ridge.',
  },
  {
    id: '11-kmeans',
    numberLabel: 'Chương 11',
    title: 'Phân cụm K-means',
    subtitle: 'K-Means Clustering & Voronoi Diagrams',
    partId: 'part-3',
    partTitle: 'Phần III · Thuật toán Học máy Cơ bản',
    texPath: 'Chapters/03_SimpleML/4_kmeans2.tex',
    chapterDir: 'Chapters/03_SimpleML/4_kmeans',
    labId: 'kmeans',
    summary: 'Bài toán tối ưu phân cụm không giám sát, mã hóa one-hot, cập nhật xen kẽ tâm cụm và nhãn điểm dữ liệu.',
  },
  {
    id: '12-kmeans-apps',
    numberLabel: 'Chương 12',
    title: 'Ứng dụng Phân cụm K-means',
    subtitle: 'Object Segmentation, Image Compression & MNIST',
    partId: 'part-3',
    partTitle: 'Phần III · Thuật toán Học máy Cơ bản',
    texPath: 'Chapters/03_SimpleML/5_kmeans2.tex',
    chapterDir: 'Chapters/03_SimpleML/4_kmeans',
    labId: 'kmeans',
    summary: 'Ứng dụng thực tế của K-means trên bộ chữ số viết tay MNIST, tách vật thể và nén màu ảnh.',
  },
  {
    id: '13-knn',
    numberLabel: 'Chương 13',
    title: 'K lân cận gần nhất',
    subtitle: 'K-Nearest Neighbors (KNN)',
    partId: 'part-3',
    partTitle: 'Phần III · Thuật toán Học máy Cơ bản',
    texPath: 'Chapters/03_SimpleML/6_knn2.tex',
    chapterDir: 'Chapters/03_SimpleML/6_knn',
    summary: 'Thuật toán học lười (Lazy Learning) dựa trên khoảng cách lân cận cho bài toán phân loại Iris và hồi quy.',
  },
  {
    id: '14-naive-bayes',
    numberLabel: 'Chương 14',
    title: 'Bộ phân loại Naive Bayes',
    subtitle: 'Multinomial, Bernoulli & Gaussian Naive Bayes',
    partId: 'part-3',
    partTitle: 'Phần III · Thuật toán Học máy Cơ bản',
    texPath: 'Chapters/03_SimpleML/32_nbc2.tex',
    chapterDir: 'Chapters/03_SimpleML/32_nbc',
    summary: 'Giả thiết độc lập có điều kiện, làm mịn Laplace (Laplace Smoothing) và ứng dụng lọc thư rác (Spam Filtering).',
  },
  {
    id: '15-gradient-descent-1',
    numberLabel: 'Chương 15',
    title: 'Gradient Descent (Phần 1)',
    subtitle: 'First-Order Optimization & Learning Rate',
    partId: 'part-4',
    partTitle: 'Phần IV · Tối ưu hóa Gradient Descent',
    texPath: 'Chapters/04_GradientDescent/7_gradientdescent2.tex',
    chapterDir: 'Chapters/04_GradientDescent/GD',
    labId: 'gradient-descent',
    summary: 'Cực tiểu địa phương và toàn cục, quy tắc cập nhật ngược hướng đạo hàm, ảnh hưởng của tốc độ học cho hàm một biến và nhiều biến.',
  },
  {
    id: '16-gradient-descent-2',
    numberLabel: 'Chương 16',
    title: 'Gradient Descent (Phần 2)',
    subtitle: 'Momentum, Nesterov (NAG), SGD & Mini-batch',
    partId: 'part-4',
    partTitle: 'Phần IV · Tối ưu hóa Gradient Descent',
    texPath: 'Chapters/04_GradientDescent/8_gradientdescent2.tex',
    chapterDir: 'Chapters/04_GradientDescent/GD',
    labId: 'gradient-descent',
    summary: 'Tăng tốc hội tụ và vượt qua cực tiểu địa phương với Momentum, Nesterov Accelerated Gradient, Stochastic và Mini-batch GD.',
  },
  {
    id: '17-perceptron',
    numberLabel: 'Chương 17',
    title: 'Thuật toán học Perceptron',
    subtitle: 'Perceptron Learning Algorithm (PLA)',
    partId: 'part-5',
    partTitle: 'Phần V · Mạng Neuron Nhân tạo',
    texPath: 'Chapters/05_NeuralNetworks/09_perceptron2.tex',
    chapterDir: 'Chapters/05_NeuralNetworks/09_perceptron',
    labId: 'perceptron',
    summary: 'Mô hình neuron đơn giản nhất phân tách tuyến tính hai lớp dữ liệu và chứng minh sự hội tụ của PLA.',
  },
  {
    id: '18-logistic-regression',
    numberLabel: 'Chương 18',
    title: 'Hồi quy Logistic',
    subtitle: 'Logistic Regression & Sigmoid Activation',
    partId: 'part-5',
    partTitle: 'Phần V · Mạng Neuron Nhân tạo',
    texPath: 'Chapters/05_NeuralNetworks/10_logisticregression2.tex',
    chapterDir: 'Chapters/05_NeuralNetworks/10_logisticregression',
    labId: 'perceptron',
    summary: 'Hàm kích hoạt Sigmoid, hàm mất mát Cross-Entropy từ ước lượng hợp lý cực đại và đường ranh giới phân lớp xác suất.',
  },
  {
    id: '19-binary-classifiers',
    numberLabel: 'Chương 19',
    title: 'Các bộ phân loại nhị phân',
    subtitle: 'Binary Classifiers & Gender Recognition',
    partId: 'part-5',
    partTitle: 'Phần V · Mạng Neuron Nhân tạo',
    texPath: 'Chapters/05_NeuralNetworks/12_binaryclassifiers.tex',
    chapterDir: 'Chapters/05_NeuralNetworks/12_binaryclassifiers',
    summary: 'Ứng dụng phân loại chữ số MNIST và phân biệt giới tính từ ảnh khuôn mặt AR Face Database.',
  },
  {
    id: '20-softmax-regression',
    numberLabel: 'Chương 20',
    title: 'Hồi quy Softmax',
    subtitle: 'Multiclass Classification & Cross-Entropy',
    partId: 'part-5',
    partTitle: 'Phần V · Mạng Neuron Nhân tạo',
    texPath: 'Chapters/05_NeuralNetworks/13_softmax2.tex',
    chapterDir: 'Chapters/05_NeuralNetworks/13_softmax',
    summary: 'Tổng quát hóa hồi quy Logistic cho bài toán phân loại đa lớp với phân phối xác suất Softmax và One-vs-Rest.',
  },
  {
    id: '21-mlp',
    numberLabel: 'Chương 21',
    title: 'Mạng Neuron đa tầng & Lan truyền ngược',
    subtitle: 'Multi-layer Perceptron & Backpropagation',
    partId: 'part-5',
    partTitle: 'Phần V · Mạng Neuron Nhân tạo',
    texPath: 'Chapters/05_NeuralNetworks/14_mlp2.tex',
    chapterDir: 'Chapters/05_NeuralNetworks/14_mlp',
    summary: 'Giải quyết bài toán phi tuyến XOR, kiến trúc tầng ẩn, hàm kích hoạt ReLU/Tanh và thuật toán lan truyền ngược (Backpropagation).',
  },
  {
    id: '22-content-based-rs',
    numberLabel: 'Chương 22',
    title: 'Hệ thống gợi ý dựa trên nội dung',
    subtitle: 'Content-Based Recommendation Systems & TF-IDF',
    partId: 'part-6',
    partTitle: 'Phần VI · Hệ thống Gợi ý',
    texPath: 'Chapters/06_RecommendationSystems/23_contentbasedRS2.tex',
    chapterDir: 'Chapters/06_RecommendationSystems/23_contentbasedrecommendersys',
    summary: 'Ma trận tiện ích (Utility Matrix), đặc trưng TF-IDF và học hồ sơ sở thích người dùng trên bộ dữ liệu MovieLens 100k.',
  },
  {
    id: '23-neighborhood-cf',
    numberLabel: 'Chương 23',
    title: 'Lọc cộng tác lân cận',
    subtitle: 'User-User & Item-Item Collaborative Filtering',
    partId: 'part-6',
    partTitle: 'Phần VI · Hệ thống Gợi ý',
    texPath: 'Chapters/06_RecommendationSystems/24_neighborhoodRS2.tex',
    chapterDir: 'Chapters/06_RecommendationSystems/24_collaborativefiltering',
    summary: 'Độ tương đồng Cosine & Pearson, chuẩn hóa đánh giá người dùng và so sánh lọc cộng tác hướng User-based với Item-based.',
  },
  {
    id: '24-matrix-factorization',
    numberLabel: 'Chương 24',
    title: 'Lọc cộng tác phân tích ma trận',
    subtitle: 'Matrix Factorization Collaborative Filtering',
    partId: 'part-6',
    partTitle: 'Phần VI · Hệ thống Gợi ý',
    texPath: 'Chapters/06_RecommendationSystems/25_matrixfactorizationRS2.tex',
    chapterDir: 'Chapters/06_RecommendationSystems/25_mf',
    summary: 'Xấp xỉ ma trận hạng thấp không gian nhân tố ẩn (Latent Factors) và tối ưu với Gradient Descent có hệ số điều chỉnh.',
  },
  {
    id: '25-svd',
    numberLabel: 'Chương 25',
    title: 'Phân tích giá trị suy biến (SVD)',
    subtitle: 'Singular Value Decomposition & Truncated SVD',
    partId: 'part-7',
    partTitle: 'Phần VII · Giảm chiều Dữ liệu',
    texPath: 'Chapters/07_DimemsionalityReduction/26_svd2.tex',
    chapterDir: 'Chapters/07_DimemsionalityReduction/26_svd',
    labId: 'pca',
    summary: 'Phân rã ma trận bất kỳ qua các giá trị suy biến, xấp xỉ hạng thấp Eckart–Young và ứng dụng nén ảnh.',
  },
  {
    id: '26-pca-1',
    numberLabel: 'Chương 26',
    title: 'Phân tích thành phần chính (PCA — Phần 1)',
    subtitle: 'Principal Component Analysis & Variance Maximization',
    partId: 'part-7',
    partTitle: 'Phần VII · Giảm chiều Dữ liệu',
    texPath: 'Chapters/07_DimemsionalityReduction/27_pca2.tex',
    chapterDir: 'Chapters/07_DimemsionalityReduction/27_pca',
    labId: 'pca',
    summary: 'Ma trận hiệp phương sai, phép chiếu trực giao giữ lại lượng thông tin (phương sai) lớn nhất của dữ liệu nhiều chiều.',
  },
  {
    id: '27-pca-2',
    numberLabel: 'Chương 27',
    title: 'Phân tích thành phần chính (PCA — Phần 2)',
    subtitle: 'PCA Properties & Eigenfaces Recognition',
    partId: 'part-7',
    partTitle: 'Phần VII · Giảm chiều Dữ liệu',
    texPath: 'Chapters/07_DimemsionalityReduction/28_pca2.tex',
    chapterDir: 'Chapters/07_DimemsionalityReduction/28_pca2',
    labId: 'pca',
    summary: 'Liên hệ giữa PCA và SVD, bài toán dữ liệu số chiều lớn hơn số mẫu và nhận diện khuôn mặt Eigenfaces trên Yale Face Database.',
  },
];

function isInsideChapters(resolvedPath: string): boolean {
  return (
    resolvedPath === CHAPTERS_ROOT ||
    resolvedPath.startsWith(CHAPTERS_ROOT + path.sep)
  );
}

/**
 * Resolves a path inside Chapters/ case-insensitively segment by segment.
 */
function resolveCaseInsensitiveInChapters(relFromRoot: string): string | null {
  const cleaned = relFromRoot.replace(/^\/+/, '').replace(/^Chapters\/?/i, '');
  const segments = cleaned.split('/').filter(Boolean);
  let current = CHAPTERS_ROOT;

  for (const seg of segments) {
    if (!fs.existsSync(current) || !fs.statSync(current).isDirectory()) {
      return null;
    }
    const entries = fs.readdirSync(current);
    const exact = entries.find((e) => e === seg);
    if (exact) {
      current = path.join(current, exact);
      continue;
    }
    const ci = entries.find((e) => e.toLowerCase() === seg.toLowerCase());
    if (ci) {
      current = path.join(current, ci);
    } else {
      return null;
    }
  }

  return isInsideChapters(current) && fs.existsSync(current) ? current : null;
}

const IMAGE_EXTENSIONS = ['.png', '.gif', '.jpg', '.jpeg', '.svg'];

function findRasterSibling(targetFile: string): string | null {
  const ext = path.extname(targetFile).toLowerCase();
  if (IMAGE_EXTENSIONS.includes(ext) && fs.existsSync(targetFile)) {
    return targetFile;
  }

  const dir = path.dirname(targetFile);
  const base = path.basename(targetFile, path.extname(targetFile));

  // 1. Check same directory with image extensions
  for (const imgExt of IMAGE_EXTENSIONS) {
    const candidate = path.join(dir, base + imgExt);
    if (isInsideChapters(candidate) && fs.existsSync(candidate)) {
      return candidate;
    }
  }

  // 2. If inside a /latex directory, check parent directory
  const parentDir = path.dirname(dir);
  if (isInsideChapters(parentDir)) {
    for (const imgExt of IMAGE_EXTENSIONS) {
      const candidate = path.join(parentDir, base + imgExt);
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return null;
}

function searchFileByBasename(startDir: string, basenameNoExt: string): string | null {
  if (!isInsideChapters(startDir) || !fs.existsSync(startDir)) return null;
  const targetLower = basenameNoExt.toLowerCase();
  const queue: string[] = [startDir];
  let visited = 0;

  while (queue.length > 0 && visited < 250) {
    const dir = queue.shift()!;
    visited++;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'unpadded' && entry.name !== 'ml-100k' && entry.name !== 'ml-1m') {
          queue.push(full);
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        const nameNoExt = path.basename(entry.name, ext).toLowerCase();
        if (IMAGE_EXTENSIONS.includes(ext) && nameNoExt === targetLower) {
          return full;
        }
      }
    }
  }
  return null;
}

function resolveFigureOnDisk(rawLatexPath: string, chapterDirRel?: string): string | null {
  const cleaned = rawLatexPath.trim().replace(/^\/+/, '');
  const ext = path.extname(cleaned);
  const baseNoExt = path.basename(cleaned, ext);

  // Try direct resolution under Chapters/
  if (/^chapters\//i.test(cleaned)) {
    const exact = resolveCaseInsensitiveInChapters(cleaned);
    if (exact) {
      const raster = findRasterSibling(exact);
      if (raster) return raster;
    }
    // Try replacing .pdf with .png/.gif before case-insensitive lookup
    const withoutExt = cleaned.slice(0, cleaned.length - ext.length);
    for (const imgExt of IMAGE_EXTENSIONS) {
      const match = resolveCaseInsensitiveInChapters(withoutExt + imgExt);
      if (match) return match;
      // Also try stripping /latex/ segment
      const withoutLatex = (withoutExt + imgExt).replace(/\/latex\//i, '/');
      const matchParent = resolveCaseInsensitiveInChapters(withoutLatex);
      if (matchParent) return matchParent;
    }
  }

  // Fallback: search inside chapterDirRel
  if (chapterDirRel) {
    const chDir = resolveCaseInsensitiveInChapters(chapterDirRel);
    if (chDir) {
      const byBase = searchFileByBasename(chDir, baseNoExt);
      if (byBase) return byBase;
      // Also check parent of chapterDir (e.g. Chapters/03_SimpleML/3_linearregression -> Chapters/03_SimpleML)
      const parent = path.dirname(chDir);
      if (isInsideChapters(parent) && parent !== CHAPTERS_ROOT) {
        const byParent = searchFileByBasename(parent, baseNoExt);
        if (byParent) return byParent;
      }
    }
  }

  return null;
}

function collectChapterAssets(chapterDirRel: string): ChapterAsset[] {
  const resolvedDir = resolveCaseInsensitiveInChapters(chapterDirRel);
  if (!resolvedDir || !fs.existsSync(resolvedDir)) return [];

  const results: ChapterAsset[] = [];
  const queue: string[] = [resolvedDir];
  let dirsVisited = 0;

  while (queue.length > 0 && dirsVisited < 35) {
    const current = queue.shift()!;
    dirsVisited++;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!['ml-100k', 'ml-1m', 'ml-latest-small', 'unpadded', 'ex6DataPrepared'].includes(entry.name)) {
          queue.push(full);
        }
        continue;
      }
      if (!entry.isFile()) continue;

      const ext = path.extname(entry.name).toLowerCase();
      let type: ChapterAsset['type'] | null = null;
      if (ext === '.py') type = 'python';
      else if (ext === '.ipynb') type = 'notebook';
      else if (['.png', '.gif', '.jpg', '.jpeg'].includes(ext)) type = 'image';

      if (type) {
        const stat = fs.statSync(full);
        const rel = path.relative(ROOT_DIR, full).split(path.sep).join('/');
        results.push({
          name: entry.name,
          relativePath: rel,
          type,
          sizeBytes: stat.size,
        });
      }
    }
  }

  return results.sort((a, b) => {
    const order = { notebook: 0, python: 1, image: 2 };
    if (order[a.type] !== order[b.type]) return order[a.type] - order[b.type];
    return a.name.localeCompare(b.name);
  });
}

let cachedCodeFiles: CodeFileEntry[] | null = null;

function buildCodeFilesCatalog(): CodeFileEntry[] {
  if (cachedCodeFiles) return cachedCodeFiles;

  const seen = new Set<string>();
  const list: CodeFileEntry[] = [];

  for (const ch of CHAPTER_CATALOG) {
    // Include canonical .tex file
    const texFull = path.resolve(ROOT_DIR, ch.texPath);
    if (isInsideChapters(texFull) && fs.existsSync(texFull) && !seen.has(ch.texPath)) {
      seen.add(ch.texPath);
      list.push({
        path: ch.texPath,
        name: path.basename(ch.texPath),
        type: 'tex',
        chapterTitle: ch.title,
        partTitle: ch.partTitle,
        sizeBytes: fs.statSync(texFull).size,
      });
    }

    const assets = collectChapterAssets(ch.chapterDir);
    for (const asset of assets) {
      if ((asset.type === 'python' || asset.type === 'notebook') && !seen.has(asset.relativePath)) {
        seen.add(asset.relativePath);
        list.push({
          path: asset.relativePath,
          name: asset.name,
          type: asset.type,
          chapterTitle: ch.title,
          partTitle: ch.partTitle,
          sizeBytes: asset.sizeBytes,
        });
      }
    }
  }

  cachedCodeFiles = list;
  return list;
}

function parseNotebookJson(rawJson: string): NotebookCell[] {
  const parsed = JSON.parse(rawJson) as {
    cells?: Array<{
      cell_type?: string;
      source?: string | string[];
      outputs?: Array<{
        text?: string | string[];
        data?: Record<string, string | string[]>;
      }>;
    }>;
  };

  const cells: NotebookCell[] = [];
  for (const c of parsed.cells ?? []) {
    const cellType =
      c.cell_type === 'markdown' || c.cell_type === 'code' ? c.cell_type : 'raw';
    const source = Array.isArray(c.source) ? c.source.join('') : String(c.source ?? '');
    if (!source.trim()) continue;

    const outputs: string[] = [];
    if (Array.isArray(c.outputs)) {
      for (const out of c.outputs) {
        if (out.text) {
          outputs.push(Array.isArray(out.text) ? out.text.join('') : String(out.text));
        } else if (out.data && out.data['text/plain']) {
          const plain = out.data['text/plain'];
          outputs.push(Array.isArray(plain) ? plain.join('') : String(plain));
        }
      }
    }

    cells.push({
      cell_type: cellType,
      source,
      outputs: outputs.length > 0 ? outputs : undefined,
    });
  }
  return cells;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Serve raw assets inside /Chapters safely
  app.use('/Chapters', express.static(CHAPTERS_ROOT));

  // Catalog of all chapters
  app.get('/api/chapters', (_req, res) => {
    res.json({ chapters: CHAPTER_CATALOG });
  });

  // Single chapter .tex content & sibling assets
  app.get('/api/chapter/:id', (req, res) => {
    const chapter = CHAPTER_CATALOG.find((c) => c.id === req.params.id);
    if (!chapter) {
      res.status(404).json({ error: 'Không tìm thấy chương yêu cầu.' });
      return;
    }

    const fullPath = path.resolve(ROOT_DIR, chapter.texPath);
    if (!isInsideChapters(fullPath) || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Không tìm thấy tệp nội dung chương.' });
      return;
    }

    const rawTex = fs.readFileSync(fullPath, 'utf-8');
    const assets = collectChapterAssets(chapter.chapterDir);
    res.json({ chapter, rawTex, assets });
  });

  // Smart figure resolver (handles case differences & .pdf -> .png/.gif fallbacks)
  app.get('/api/figure', (req, res) => {
    const figPath = typeof req.query.path === 'string' ? req.query.path : '';
    const chapterDir = typeof req.query.chapterDir === 'string' ? req.query.chapterDir : undefined;

    if (!figPath) {
      res.status(400).json({ error: 'Missing path parameter' });
      return;
    }

    const resolved = resolveFigureOnDisk(figPath, chapterDir);
    if (!resolved || !isInsideChapters(resolved)) {
      res.status(404).end();
      return;
    }

    res.sendFile(resolved);
  });

  // Full-text search across canonical chapters
  app.get('/api/search', (req, res) => {
    const q = (typeof req.query.q === 'string' ? req.query.q : '').trim();
    if (q.length < 2) {
      res.json({ hits: [] });
      return;
    }

    const qLower = q.toLowerCase();
    const hits: SearchHit[] = [];

    for (const ch of CHAPTER_CATALOG) {
      const fullPath = path.resolve(ROOT_DIR, ch.texPath);
      if (!isInsideChapters(fullPath) || !fs.existsSync(fullPath)) continue;

      const raw = fs.readFileSync(fullPath, 'utf-8');
      // Strip LaTeX comment lines before searching
      const cleanLines = raw
        .split(/\r?\n/)
        .filter((line) => !line.trim().startsWith('%'))
        .join(' ')
        .replace(/\\(textbf|textit|emph|section|subsection|chapter)\{/g, '')
        .replace(/\s+/g, ' ');

      const lower = cleanLines.toLowerCase();
      let idx = lower.indexOf(qLower);
      const titleMatch =
        ch.title.toLowerCase().includes(qLower) ||
        ch.subtitle.toLowerCase().includes(qLower);

      if (idx === -1 && !titleMatch) continue;

      let matchCount = titleMatch ? 1 : 0;
      let firstIdx = idx;
      while (idx !== -1) {
        matchCount++;
        idx = lower.indexOf(qLower, idx + qLower.length);
      }

      let snippet = ch.summary;
      if (firstIdx !== -1) {
        const start = Math.max(0, firstIdx - 70);
        const end = Math.min(cleanLines.length, firstIdx + q.length + 110);
        snippet =
          (start > 0 ? '…' : '') +
          cleanLines.slice(start, end).trim() +
          (end < cleanLines.length ? '…' : '');
      }

      hits.push({
        chapterId: ch.id,
        numberLabel: ch.numberLabel,
        title: ch.title,
        partTitle: ch.partTitle,
        snippet,
        matchCount,
      });
    }

    hits.sort((a, b) => b.matchCount - a.matchCount);
    res.json({ hits: hits.slice(0, 18) });
  });

  // Repository code & notebook catalog
  app.get('/api/code-files', (_req, res) => {
    res.json({ files: buildCodeFilesCatalog() });
  });

  // Read single .py, .ipynb, or .tex file safely
  app.get('/api/code-content', (req, res) => {
    const relPath = typeof req.query.path === 'string' ? req.query.path : '';
    if (!relPath) {
      res.status(400).json({ error: 'Thiếu đường dẫn tệp.' });
      return;
    }

    const resolved = path.resolve(ROOT_DIR, relPath);
    if (!isInsideChapters(resolved) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      res.status(404).json({ error: 'Không tìm thấy tệp mã nguồn.' });
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const raw = fs.readFileSync(resolved, 'utf-8');
    const name = path.basename(resolved);

    if (ext === '.ipynb') {
      try {
        const cells = parseNotebookJson(raw);
        res.json({
          path: relPath,
          name,
          type: 'notebook',
          cells,
        });
      } catch {
        res.json({
          path: relPath,
          name,
          type: 'notebook',
          rawText: raw,
        });
      }
      return;
    }

    res.json({
      path: relPath,
      name,
      type: ext === '.py' ? 'python' : 'tex',
      rawText: raw,
    });
  });

  const distPath = path.resolve(ROOT_DIR, 'dist');
  const distIndexHtml = path.join(distPath, 'index.html');
  const wantsProd =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start';
  const useStaticDist = wantsProd && fs.existsSync(distIndexHtml);

  if (!useStaticDist) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: {
          ignored: ['**/Chapters/**', '**/.playwright-cli/**', '**/dist/**'],
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.path.startsWith('/api/') ||
        req.path.startsWith('/Chapters/')
      ) {
        next();
        return;
      }
      res.sendFile(distIndexHtml);
    });
  }

  const portFlagIdx = process.argv.indexOf('--port');
  const cliPort =
    portFlagIdx !== -1 && process.argv[portFlagIdx + 1]
      ? Number(process.argv[portFlagIdx + 1])
      : NaN;
  const envPort = process.env.PORT ? Number(process.env.PORT) : NaN;
  const port =
    Number.isFinite(cliPort) && cliPort > 0
      ? cliPort
      : Number.isFinite(envPort) && envPort > 0
      ? envPort
      : 3000;

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
