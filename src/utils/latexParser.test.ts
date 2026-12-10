import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeMathLatex,
  parseLatexChapter,
  stripLatexComments,
} from './latexParser';

test('stripLatexComments removes commented lines while preserving Python code and escaped percents', () => {
  const sample = [
    '%!TEX root = ../../book_ML.tex',
    'Tỉ lệ 25\\% dữ liệu % trailing comment',
    '\\begin{lstlisting}[language=Python]',
    '# Python comment inside listing',
    "print('%.2f' % 3.14)",
    '\\end{lstlisting}',
  ].join('\n');

  const stripped = stripLatexComments(sample);
  assert.equal(stripped.includes('book_ML.tex'), false);
  assert.equal(stripped.includes('trailing comment'), false);
  assert.equal(stripped.includes('25\\%'), true);
  assert.equal(stripped.includes('# Python comment inside listing'), true);
});

test('normalizeMathLatex expands matrix shorthands and removes labels', () => {
  const raw = '\\label{eqn:3_2} \\L(\\bw) = \\bmt y_1 \\\\ y_2 \\emt';
  const norm = normalizeMathLatex(raw);
  assert.equal(norm.includes('\\label'), false);
  assert.equal(norm.includes('\\left[\\begin{matrix}'), true);
  assert.equal(norm.includes('\\end{matrix}\\right]'), true);
});

test('parseLatexChapter parses headings, equation refs, notes, figures, and code listings', () => {
  const tex = `
\\chapter{Hồi quy tuyến tính}
\\section{Giới thiệu}
Xét hàm dự đoán $y = \\bx^T\\bw$ trong~\\eqref{eqn:3_1}.
\\begin{equation}
\\label{eqn:3_1}
\\L(\\bw) = \\frac{1}{2N}\\|\\by - \\bX^T\\bw\\|_2^2
\\end{equation}
\\newnote{Trung bình sai số}{Hệ số $\\frac{1}{2N}$ giúp tránh tràn số.}
\\begin{figure}[t]
\\includegraphics[width=0.9\\linewidth]{Chapters/03_SimpleML/3_linearregression/polyreg.png}
\\caption{Hồi quy đa thức bậc ba.}
\\label{fig:3_lra}
\\end{figure}
\\begin{lstlisting}[language=Python]
regr.fit(X, y)
\\end{lstlisting}
`;

  const doc = parseLatexChapter(tex);
  assert.equal(doc.chapterTitle, 'Hồi quy tuyến tính');
  assert.equal(doc.outline.length, 1);
  assert.equal(doc.outline[0].title, 'Giới thiệu');

  const mathBlocks = doc.blocks.filter((b) => b.type === 'math');
  assert.equal(mathBlocks.length, 1);
  assert.equal(mathBlocks[0].type === 'math' && mathBlocks[0].equationNumber, 1);

  const noteBlocks = doc.blocks.filter((b) => b.type === 'note');
  assert.equal(noteBlocks.length, 1);
  assert.equal(noteBlocks[0].type === 'note' && noteBlocks[0].title, 'Trung bình sai số');

  const figBlocks = doc.blocks.filter((b) => b.type === 'figure');
  assert.equal(figBlocks.length, 1);
  assert.equal(
    figBlocks[0].type === 'figure' && figBlocks[0].images[0],
    'Chapters/03_SimpleML/3_linearregression/polyreg.png'
  );

  const codeBlocks = doc.blocks.filter((b) => b.type === 'code');
  assert.equal(codeBlocks.length, 1);
  assert.equal(codeBlocks[0].type === 'code' && codeBlocks[0].code, 'regr.fit(X, y)');
});

test('parseLatexChapter resolves cross-book chapter references without question marks', () => {
  const tex =
    'Xem thêm Chương~\\ref{cha:overfitting} và Chương~\\ref{cha:gradient_descent} cho biến $x_3$\n, với hệ số phạt.';
  const doc = parseLatexChapter(tex);
  assert.equal(doc.blocks.length, 1);
  assert.equal(doc.blocks[0].type, 'paragraph');
  if (doc.blocks[0].type === 'paragraph') {
    const joined = doc.blocks[0].spans.map((s) => s.content).join('');
    assert.equal(joined.includes('Chương 3'), true);
    assert.equal(joined.includes('Chương 15'), true);
    assert.equal(joined.includes('?'), false);
    assert.equal(joined.startsWith('Xem thêm'), true);
    assert.equal(doc.blocks[0].spans[doc.blocks[0].spans.length - 1].content.startsWith(','), true);
  }
});
