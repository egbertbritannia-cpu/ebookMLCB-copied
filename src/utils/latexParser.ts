export interface InlineSpan {
  type: 'text' | 'bold' | 'italic' | 'code' | 'math' | 'link' | 'footnote';
  content: string;
  href?: string;
  children?: InlineSpan[];
}

export interface OutlineItem {
  id: string;
  level: 1 | 2 | 3;
  number: string;
  title: string;
}

export type DocBlock =
  | {
      type: 'heading';
      id: string;
      level: 1 | 2 | 3;
      number: string;
      title: string;
      spans: InlineSpan[];
    }
  | {
      type: 'paragraph';
      spans: InlineSpan[];
    }
  | {
      type: 'math';
      latex: string;
      equationNumber?: number;
      label?: string;
    }
  | {
      type: 'code';
      language: string;
      code: string;
    }
  | {
      type: 'note';
      title: string;
      bodyBlocks: DocBlock[];
    }
  | {
      type: 'list';
      ordered: boolean;
      items: DocBlock[][];
    }
  | {
      type: 'figure';
      images: string[];
      captionSpans: InlineSpan[];
      figureNumber: number;
      label?: string;
    };

export interface ParsedChapterDoc {
  chapterTitle: string | null;
  outline: OutlineItem[];
  blocks: DocBlock[];
  macros: Record<string, string>;
}

/**
 * Standard macros from Chapters/05_NeuralNetworks/definitions.tex and book_ML.tex
 */
export const BOOK_KATEX_MACROS: Record<string, string> = {
  '\\R': '\\mathbb{R}',
  '\\Z': '\\mathbb{Z}',
  '\\N': '\\mathbb{N}',
  '\\C': '\\mathbb{C}',
  '\\L': '\\mathcal{L}',
  '\\M': '\\mathcal{M}',
  '\\mM': '\\mathcal{M}',
  '\\mcd': '\\mathcal{D}',
  '\\mcv': '\\mathcal{V}',
  '\\half': '\\frac{1}{2}',
  '\\imply': '\\Rightarrow',
  '\\eqv': '\\Leftrightarrow',
  '\\dpcm': '\\square',
  '\\la': '\\langle',
  '\\ra': '\\rangle',
  '\\bzeros': '\\mathbf{0}',
  '\\bzero': '\\mathbf{0}',
  '\\bone': '\\mathbf{1}',
  '\\bones': '\\mathbf{1}',
  '\\x': '\\mathbf{x}',
  '\\bx': '\\mathbf{x}',
  '\\ba': '\\mathbf{a}',
  '\\bb': '\\mathbf{b}',
  '\\bc': '\\mathbf{c}',
  '\\bd': '\\mathbf{d}',
  '\\be': '\\mathbf{e}',
  '\\bf': '\\mathbf{f}',
  '\\fb': '\\mathbf{f}',
  '\\bg': '\\mathbf{g}',
  '\\bh': '\\mathbf{h}',
  '\\bm': '\\mathbf{m}',
  '\\bn': '\\mathbf{n}',
  '\\bp': '\\mathbf{p}',
  '\\bq': '\\mathbf{q}',
  '\\br': '\\mathbf{r}',
  '\\bs': '\\mathbf{s}',
  '\\bt': '\\mathbf{t}',
  '\\bu': '\\mathbf{u}',
  '\\bv': '\\mathbf{v}',
  '\\bw': '\\mathbf{w}',
  '\\by': '\\mathbf{y}',
  '\\bz': '\\mathbf{z}',
  '\\bA': '\\mathbf{A}',
  '\\bB': '\\mathbf{B}',
  '\\bC': '\\mathbf{C}',
  '\\bD': '\\mathbf{D}',
  '\\bE': '\\mathbf{E}',
  '\\bF': '\\mathbf{F}',
  '\\Fb': '\\mathbf{F}',
  '\\bG': '\\mathbf{G}',
  '\\bH': '\\mathbf{H}',
  '\\bI': '\\mathbf{I}',
  '\\bJ': '\\mathbf{J}',
  '\\bK': '\\mathbf{K}',
  '\\bL': '\\mathbf{L}',
  '\\bM': '\\mathbf{M}',
  '\\bN': '\\mathbf{N}',
  '\\bP': '\\mathbf{P}',
  '\\bQ': '\\mathbf{Q}',
  '\\bR': '\\mathbf{R}',
  '\\bS': '\\mathbf{S}',
  '\\bT': '\\mathbf{T}',
  '\\bU': '\\mathbf{U}',
  '\\bV': '\\mathbf{V}',
  '\\bW': '\\mathbf{W}',
  '\\bX': '\\mathbf{X}',
  '\\bY': '\\mathbf{Y}',
  '\\bZ': '\\mathbf{Z}',
  '\\bDi': '\\mathbf{D}_i',
  '\\bXi': '\\mathbf{X}_i',
  '\\bDc': '\\mathbf{D}_0',
  '\\bXc': '\\mathbf{X}^0',
  '\\barN': '\\bar{N}',
  '\\barNi': '\\bar{N}_i',
  '\\barX': '\\bar{\\mathbf{X}}',
  '\\barD': '\\bar{\\mathbf{D}}',
  '\\barXi': '\\bar{\\mathbf{X}}_i',
  '\\barDi': '\\bar{\\mathbf{D}}_i',
  '\\bbx': '\\bar{\\mathbf{x}}',
  '\\bbw': '\\bar{\\mathbf{w}}',
  '\\bbX': '\\bar{\\mathbf{X}}',
  '\\bbY': '\\bar{\\mathbf{Y}}',
  '\\bbD': '\\bar{\\mathbf{D}}',
  '\\lbX': '\\overline{\\mathbf{X}}',
  '\\lbY': '\\overline{\\mathbf{Y}}',
  '\\lbD': '\\overline{\\mathbf{D}}',
  '\\lbar': '\\overline{#1}',
  '\\vect': '\\mathbf{#1}',
  '\\mat': '\\mathbf{#1}',
  '\\mb': '\\mathbf{#1}',
  '\\mc': '\\mathcal{#1}',
  '\\tb': '\\textbf{#1}',
  '\\wt': '\\widetilde{#1}',
  '\\abs': '\\left|#1\\right|',
  '\\norm': '\\left\\|#1\\right\\|',
  '\\argmin': '\\operatorname*{arg\\,min}',
  '\\argmax': '\\operatorname*{arg\\,max}',
  '\\mini': '\\operatorname*{minimize}',
  '\\maxi': '\\operatorname*{maximize}',
  '\\trace': '\\operatorname{trace}',
  '\\tr': '\\operatorname{tr}',
  '\\diag': '\\operatorname{diag}',
  '\\rank': '\\operatorname{rank}',
  '\\sgn': '\\operatorname{sgn}',
  '\\sign': '\\operatorname{sign}',
  '\\cov': '\\operatorname{cov}',
  '\\var': '\\operatorname{var}',
  '\\dom': '\\operatorname{dom}',
  '\\st': '\\text{subject to }',
  '\\and': '\\text{ and }',
  '\\foralli': '\\forall i = 1, 2, \\dots, n',
  '\\tcr': '\\textcolor{red}{#1}',
  '\\tcb': '\\textcolor{blue}{#1}',
  '\\tcg': '\\textcolor{green}{#1}',
  '\\tco': '\\textcolor{orange}{#1}',
  '\\tcgr': '\\textcolor{gray}{#1}',
};

/**
 * Normalizes book math expressions before passing to KaTeX so matrix delimiters and labels work cleanly.
 */
export function normalizeMathLatex(rawMath: string): string {
  return rawMath
    .replace(/\\label\{[^}]*\}/g, '')
    .replace(/\\index\{[^}]*\}/g, '')
    .replace(/\\bmt\b/g, '\\left[\\begin{matrix}')
    .replace(/\\emt\b/g, '\\end{matrix}\\right]')
    .replace(/\\triangleq\b/g, '\\stackrel{\\Delta}{=}')
    .replace(/\\nonumber\b/g, '')
    .trim();
}

/**
 * Strips LaTeX comments (%) outside verbatim/lstlisting blocks and unescaped \%
 */
export function stripLatexComments(source: string): string {
  const lines = source.split(/\r?\n/);
  const out: string[] = [];
  let inCode = false;

  for (const line of lines) {
    if (/\\begin\{(lstlisting|verbatim|minted)\}/.test(line)) {
      inCode = true;
      out.push(line);
      continue;
    }
    if (/\\end\{(lstlisting|verbatim|minted)\}/.test(line)) {
      inCode = false;
      out.push(line);
      continue;
    }
    if (inCode) {
      out.push(line);
      continue;
    }

    // Find first unescaped % not inside \url{...} or \href{...}
    let cutIdx = -1;
    let braceDepthInUrl = 0;
    let i = 0;
    while (i < line.length) {
      if (line.startsWith('\\url{', i) || line.startsWith('\\href{', i)) {
        const bracePos = line.indexOf('{', i);
        braceDepthInUrl = 1;
        i = bracePos + 1;
        continue;
      }
      if (braceDepthInUrl > 0) {
        if (line[i] === '{' && line[i - 1] !== '\\') braceDepthInUrl++;
        else if (line[i] === '}' && line[i - 1] !== '\\') braceDepthInUrl--;
        i++;
        continue;
      }
      if (line[i] === '%' && (i === 0 || line[i - 1] !== '\\')) {
        cutIdx = i;
        break;
      }
      i++;
    }

    if (cutIdx === 0 || (cutIdx > 0 && line.slice(0, cutIdx).trim() === '')) {
      continue;
    }
    out.push(cutIdx >= 0 ? line.slice(0, cutIdx) : line);
  }

  return out.join('\n');
}

/**
 * Extracts balanced {...} content starting at index of '{'. Returns [content, nextIndex].
 */
export function readBalancedBraces(text: string, openBraceIdx: number): [string, number] {
  if (text[openBraceIdx] !== '{') return ['', openBraceIdx];
  let depth = 1;
  let i = openBraceIdx + 1;
  while (i < text.length && depth > 0) {
    if (text[i] === '\\') {
      i += 2;
      continue;
    }
    if (text[i] === '{') depth++;
    else if (text[i] === '}') depth--;
    i++;
  }
  return [text.slice(openBraceIdx + 1, i - 1), i];
}

function unescapeProseText(s: string): string {
  return s
    .replace(/``/g, '“')
    .replace(/''/g, '”')
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/~/g, ' ')
    .replace(/\\%/g, '%')
    .replace(/\\_/g, '_')
    .replace(/\\&/g, '&')
    .replace(/\\#/g, '#')
    .replace(/\\\$/g, '$')
    .replace(/\\dots\b/g, '…')
    .replace(/\\ldots\b/g, '…')
    .replace(/\\\\/g, '\n')
    .replace(/\s+/g, ' ')
    .replace(/^\s+([,.;:!?])/g, '$1');
}

export function parseInlineSpans(
  raw: string,
  labelMap: Record<string, string> = {}
): InlineSpan[] {
  // Pre-clean silent metadata commands
  let text = raw
    .replace(/\\index\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '')
    .replace(/\\label\{[^}]*\}/g, '')
    .replace(/\\noindent\b/g, '')
    .replace(/\\newpage\b/g, '')
    .replace(/\\clearpage\b/g, '');

  // Resolve references
  text = text.replace(/\\eqref\{([^}]+)\}/g, (_m, key) => {
    const resolved = labelMap[key.trim()];
    return resolved ? `(${resolved})` : '(?)';
  });
  text = text.replace(/\\ref\{([^}]+)\}/g, (_m, key) => {
    const resolved = labelMap[key.trim()];
    return resolved ? resolved : '?';
  });

  const spans: InlineSpan[] = [];
  let buf = '';
  let i = 0;

  const flushText = () => {
    if (buf) {
      const cleaned = unescapeProseText(buf);
      if (cleaned) {
        spans.push({ type: 'text', content: cleaned });
      }
      buf = '';
    }
  };

  while (i < text.length) {
    // Inline math $...$
    if (text[i] === '$' && (i === 0 || text[i - 1] !== '\\')) {
      if (text[i + 1] === '$') {
        const closeIdx = text.indexOf('$$', i + 2);
        if (closeIdx !== -1) {
          flushText();
          spans.push({
            type: 'math',
            content: normalizeMathLatex(text.slice(i + 2, closeIdx)),
          });
          i = closeIdx + 2;
          continue;
        }
      } else {
        let closeIdx = i + 1;
        while (closeIdx < text.length) {
          if (text[closeIdx] === '$' && text[closeIdx - 1] !== '\\') break;
          closeIdx++;
        }
        if (closeIdx < text.length) {
          flushText();
          spans.push({
            type: 'math',
            content: normalizeMathLatex(text.slice(i + 1, closeIdx)),
          });
          i = closeIdx + 1;
          continue;
        }
      }
    }

    // Inline math \( ... \)
    if (text.startsWith('\\(', i)) {
      const closeIdx = text.indexOf('\\)', i + 2);
      if (closeIdx !== -1) {
        flushText();
        spans.push({
          type: 'math',
          content: normalizeMathLatex(text.slice(i + 2, closeIdx)),
        });
        i = closeIdx + 2;
        continue;
      }
    }

    // Commands starting with \
    if (text[i] === '\\') {
      const cmdMatch = text.slice(i).match(/^\\([a-zA-Z]+)\s*/);
      if (cmdMatch) {
        const cmd = cmdMatch[1];
        const afterCmd = i + cmdMatch[0].length;

        if ((cmd === 'textbf' || cmd === 'tb') && text[afterCmd] === '{') {
          flushText();
          const [inner, next] = readBalancedBraces(text, afterCmd);
          spans.push({
            type: 'bold',
            content: '',
            children: parseInlineSpans(inner, labelMap),
          });
          i = next;
          continue;
        }

        if ((cmd === 'textit' || cmd === 'emph') && text[afterCmd] === '{') {
          flushText();
          const [inner, next] = readBalancedBraces(text, afterCmd);
          spans.push({
            type: 'italic',
            content: '',
            children: parseInlineSpans(inner, labelMap),
          });
          i = next;
          continue;
        }

        if (cmd === 'texttt' && text[afterCmd] === '{') {
          flushText();
          const [inner, next] = readBalancedBraces(text, afterCmd);
          spans.push({ type: 'code', content: inner });
          i = next;
          continue;
        }

        if (cmd === 'url' && text[afterCmd] === '{') {
          flushText();
          const [urlStr, next] = readBalancedBraces(text, afterCmd);
          const href = urlStr.startsWith('http') ? urlStr : `https://${urlStr}`;
          spans.push({ type: 'link', content: urlStr, href });
          i = next;
          continue;
        }

        if (cmd === 'href' && text[afterCmd] === '{') {
          flushText();
          const [urlStr, afterUrl] = readBalancedBraces(text, afterCmd);
          let pos = afterUrl;
          while (pos < text.length && /\s/.test(text[pos])) pos++;
          if (text[pos] === '{') {
            const [labelStr, next] = readBalancedBraces(text, pos);
            const href =
              urlStr.startsWith('http') || urlStr.startsWith('#')
                ? urlStr
                : `https://${urlStr}`;
            spans.push({
              type: 'link',
              content: unescapeProseText(labelStr),
              href,
            });
            i = next;
            continue;
          }
        }

        if (cmd === 'footnote' && text[afterCmd] === '{') {
          flushText();
          const [fnInner, next] = readBalancedBraces(text, afterCmd);
          spans.push({
            type: 'footnote',
            content: '',
            children: parseInlineSpans(fnInner, labelMap),
          });
          i = next;
          continue;
        }

        if ((cmd === 'textcolor' || cmd === 'tcr' || cmd === 'tcb') && text[afterCmd] === '{') {
          if (cmd === 'textcolor') {
            const [, afterColor] = readBalancedBraces(text, afterCmd);
            if (text[afterColor] === '{') {
              const [inner, next] = readBalancedBraces(text, afterColor);
              flushText();
              spans.push(...parseInlineSpans(inner, labelMap));
              i = next;
              continue;
            }
          } else {
            const [inner, next] = readBalancedBraces(text, afterCmd);
            flushText();
            spans.push(...parseInlineSpans(inner, labelMap));
            i = next;
            continue;
          }
        }

        if (cmd === 'etal') {
          buf += 'et al.';
          i = afterCmd;
          continue;
        }
      }
    }

    // Strip anonymous brace groups {text} used in LaTeX prose
    if (text[i] === '{') {
      const [inner, next] = readBalancedBraces(text, i);
      flushText();
      spans.push(...parseInlineSpans(inner, labelMap));
      i = next;
      continue;
    }

    buf += text[i];
    i++;
  }

  flushText();
  return spans;
}

function spansToPlainText(spans: InlineSpan[]): string {
  return spans
    .map((sp) => (sp.children ? spansToPlainText(sp.children) : sp.content))
    .join('')
    .trim();
}

const GLOBAL_BOOK_LABELS: Record<string, string> = {
  'cha:introduce': 'Mở đầu',
  'cha:categories': '1',
  'cha:feature': '2',
  'cha:overfitting': '3',
  'cha:linearalgebra': '5',
  'cha:matrixcalc': '6',
  'cha:prob': '7',
  'cha:mlemap': '8',
  'cha:linear_regression': '10',
  'cha:kmeans': '11',
  'cha:knn': '13',
  'cha:nbc': '14',
  'cha:gradient_descent': '15',
  'cha:gd2': '16',
  'cha:pla': '17',
  'cha:perceptron': '17',
  'cha:logisticregression': '18',
  'cha:logistic_regression': '18',
  'cha:softmax': '20',
  'cha:mlp': '21',
  'cha:content_based': '22',
  'cha:contentbased': '22',
  'cha:CF': '23',
  'cha:matrix_factorization': '24',
  'cha:svd': '25',
  'cha:pca': '26',
  'part:math': 'II',
  'part:cvxopt': 'Tối ưu lồi',
  'tab:commongr': '6.1',
};

function collectLabelsAndMacros(cleanTex: string): {
  labelMap: Record<string, string>;
  extraMacros: Record<string, string>;
} {
  const labelMap: Record<string, string> = { ...GLOBAL_BOOK_LABELS };
  const extraMacros: Record<string, string> = {};

  // Collect zero-argument \def\foo{...}
  const defRegex = /\\def\\([a-zA-Z]+)\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g;
  let dm: RegExpExecArray | null;
  while ((dm = defRegex.exec(cleanTex)) !== null) {
    const macroName = `\\${dm[1]}`;
    const body = dm[2].trim();
    if (!macroName.startsWith('\\footnote') && !macroName.startsWith('\\myaddplot')) {
      extraMacros[macroName] = body;
    }
  }

  // First pass for equation, figure, and section numbers
  let eqCounter = 0;
  let figCounter = 0;
  let secCounter = 0;
  let subCounter = 0;

  const tokenRegex =
    /\\begin\{(equation|align|figure)\}|\\(section|subsection)\{([^}]*)\}(?:\s*\\label\{([^}]+)\})?/g;
  let tm: RegExpExecArray | null;
  while ((tm = tokenRegex.exec(cleanTex)) !== null) {
    const env = tm[1];
    const secType = tm[2];
    if (env === 'equation' || env === 'align') {
      const endTag = `\\end{${env}}`;
      const endPos = cleanTex.indexOf(endTag, tm.index);
      if (endPos !== -1) {
        eqCounter++;
        const slice = cleanTex.slice(tm.index, endPos);
        const lbls = slice.matchAll(/\\label\{([^}]+)\}/g);
        for (const l of lbls) {
          labelMap[l[1].trim()] = String(eqCounter);
        }
      }
    } else if (env === 'figure') {
      const endPos = cleanTex.indexOf('\\end{figure}', tm.index);
      if (endPos !== -1) {
        figCounter++;
        const slice = cleanTex.slice(tm.index, endPos);
        const lbls = slice.matchAll(/\\label\{([^}]+)\}/g);
        for (const l of lbls) {
          labelMap[l[1].trim()] = String(figCounter);
        }
      }
    } else if (secType === 'section') {
      secCounter++;
      subCounter = 0;
      if (tm[4]) labelMap[tm[4].trim()] = `${secCounter}`;
    } else if (secType === 'subsection') {
      subCounter++;
      if (tm[4]) labelMap[tm[4].trim()] = `${secCounter}.${subCounter}`;
    }
  }

  return { labelMap, extraMacros };
}

function parseFigureBlock(
  rawFigure: string,
  figNum: number,
  labelMap: Record<string, string>
): DocBlock | null {
  const images: string[] = [];
  const imgRegex = /\\includegraphics(?:\[[^\]]*\])?\{([^}]+)\}/g;
  let im: RegExpExecArray | null;
  while ((im = imgRegex.exec(rawFigure)) !== null) {
    const p = im[1].trim();
    if (p) images.push(p);
  }

  if (images.length === 0) return null;

  // Find the main caption (last non-empty \caption{...})
  let captionRaw = '';
  let searchPos = 0;
  while (searchPos < rawFigure.length) {
    const cIdx = rawFigure.indexOf('\\caption', searchPos);
    if (cIdx === -1) break;
    let braceIdx = cIdx + '\\caption'.length;
    while (braceIdx < rawFigure.length && /\s/.test(rawFigure[braceIdx])) braceIdx++;
    if (rawFigure[braceIdx] === '[') {
      const closeBracket = rawFigure.indexOf(']', braceIdx);
      if (closeBracket !== -1) braceIdx = closeBracket + 1;
    }
    while (braceIdx < rawFigure.length && /\s/.test(rawFigure[braceIdx])) braceIdx++;
    if (rawFigure[braceIdx] === '{') {
      const [capText, nextPos] = readBalancedBraces(rawFigure, braceIdx);
      if (capText.trim()) {
        captionRaw = capText.trim();
      }
      searchPos = nextPos;
    } else {
      searchPos = braceIdx + 1;
    }
  }

  const lblMatch = rawFigure.match(/\\label\{([^}]+)\}/);
  return {
    type: 'figure',
    images,
    captionSpans: captionRaw ? parseInlineSpans(captionRaw, labelMap) : [],
    figureNumber: figNum,
    label: lblMatch ? lblMatch[1].trim() : undefined,
  };
}

function parseListItems(
  innerList: string,
  labelMap: Record<string, string>,
  counters: { eq: number; fig: number }
): DocBlock[][] {
  const items: string[] = [];
  let depth = 0;
  let current = '';
  let i = 0;
  let started = false;

  while (i < innerList.length) {
    if (innerList.startsWith('\\begin{itemize}', i) || innerList.startsWith('\\begin{enumerate}', i)) {
      depth++;
    } else if (innerList.startsWith('\\end{itemize}', i) || innerList.startsWith('\\end{enumerate}', i)) {
      depth = Math.max(0, depth - 1);
    }

    if (depth === 0 && /^\\item(?:\s|\[|$)/.test(innerList.slice(i))) {
      if (started && current.trim()) {
        items.push(current.trim());
      }
      started = true;
      current = '';
      i += 5;
      while (i < innerList.length && /\s/.test(innerList[i])) i++;
      if (innerList[i] === '[') {
        const closeB = innerList.indexOf(']', i);
        if (closeB !== -1) {
          const optLabel = innerList.slice(i + 1, closeB);
          current += `\\textbf{${optLabel}} `;
          i = closeB + 1;
        }
      }
      continue;
    }

    if (started) {
      current += innerList[i];
    }
    i++;
  }
  if (started && current.trim()) {
    items.push(current.trim());
  }

  return items.map((itemStr) => parseBlocksInternal(itemStr, labelMap, counters, []));
}

function parseBlocksInternal(
  source: string,
  labelMap: Record<string, string>,
  counters: { eq: number; fig: number; sec?: number; sub?: number; subsub?: number },
  outline: OutlineItem[]
): DocBlock[] {
  // Remove standalone preamble / counter / def commands
  const cleaned = source
    .replace(/\\setcounter\{[^}]*\}\{[^}]*\}/g, '')
    .replace(/\\def\\[a-zA-Z]+\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '')
    .replace(/\\renewcommand\{[^}]*\}\{[^}]*\}/g, '');

  const blocks: DocBlock[] = [];
  let paraBuf = '';
  let i = 0;

  const flushParagraph = () => {
    const trimmed = paraBuf.trim();
    paraBuf = '';
    if (!trimmed) return;
    const paragraphs = trimmed.split(/\n\s*\n/);
    for (const p of paragraphs) {
      const pClean = p.trim();
      if (!pClean) continue;
      const spans = parseInlineSpans(pClean, labelMap);
      if (spans.length > 0 && spansToPlainText(spans).length > 0) {
        blocks.push({ type: 'paragraph', spans });
      }
    }
  };

  while (i < cleaned.length) {
    // 1. Environments: \begin{...}
    if (cleaned.startsWith('\\begin{', i)) {
      const envMatch = cleaned.slice(i).match(/^\\begin\{([a-zA-Z*]+)\}/);
      if (envMatch) {
        const envName = envMatch[1];
        const endTag = `\\end{${envName}}`;

        // Find matching \end{envName} handling nested identical environments
        let depth = 1;
        let scan = i + envMatch[0].length;
        const beginTag = `\\begin{${envName}}`;
        while (scan < cleaned.length && depth > 0) {
          if (cleaned.startsWith(beginTag, scan)) {
            depth++;
            scan += beginTag.length;
          } else if (cleaned.startsWith(endTag, scan)) {
            depth--;
            if (depth === 0) break;
            scan += endTag.length;
          } else {
            scan++;
          }
        }

        if (depth === 0) {
          const innerStart = i + envMatch[0].length;
          const innerContent = cleaned.slice(innerStart, scan);
          const afterEnd = scan + endTag.length;

          if (envName === 'lstlisting' || envName === 'verbatim' || envName === 'minted') {
            flushParagraph();
            let codeText = innerContent;
            let lang = 'python';
            const optMatch = codeText.match(/^\s*\[([^\]]*)\]/);
            if (optMatch) {
              const langM = optMatch[1].match(/language\s*=\s*([a-zA-Z0-9+#]+)/i);
              if (langM) lang = langM[1].toLowerCase();
              codeText = codeText.slice(optMatch[0].length);
            }
            blocks.push({
              type: 'code',
              language: lang,
              code: codeText.replace(/^\r?\n/, '').replace(/\s+$/, ''),
            });
            i = afterEnd;
            continue;
          }

          if (
            envName === 'equation' ||
            envName === 'equation*' ||
            envName === 'align' ||
            envName === 'align*' ||
            envName === 'eqnarray' ||
            envName === 'eqnarray*'
          ) {
            flushParagraph();
            const isNumbered = !envName.endsWith('*');
            if (isNumbered) counters.eq++;
            const lblMatch = innerContent.match(/\\label\{([^}]+)\}/);
            let mathBody = normalizeMathLatex(innerContent);
            if (envName.startsWith('align')) {
              mathBody = `\\begin{aligned}${mathBody}\\end{aligned}`;
            }
            blocks.push({
              type: 'math',
              latex: mathBody,
              equationNumber: isNumbered ? counters.eq : undefined,
              label: lblMatch ? lblMatch[1].trim() : undefined,
            });
            i = afterEnd;
            continue;
          }

          if (envName === 'figure' || envName === 'figure*') {
            flushParagraph();
            counters.fig++;
            const figBlock = parseFigureBlock(innerContent, counters.fig, labelMap);
            if (figBlock) blocks.push(figBlock);
            i = afterEnd;
            continue;
          }

          if (envName === 'itemize' || envName === 'enumerate') {
            flushParagraph();
            const listItems = parseListItems(innerContent, labelMap, counters);
            if (listItems.length > 0) {
              blocks.push({
                type: 'list',
                ordered: envName === 'enumerate',
                items: listItems,
              });
            }
            i = afterEnd;
            continue;
          }

          // Unknown wrapper environment (center, quote, theorem, proof): parse inner content
          flushParagraph();
          blocks.push(...parseBlocksInternal(innerContent, labelMap, counters, outline));
          i = afterEnd;
          continue;
        }
      }
    }

    // 2. Display math \[ ... \]
    if (cleaned.startsWith('\\[', i)) {
      const closeIdx = cleaned.indexOf('\\]', i + 2);
      if (closeIdx !== -1) {
        flushParagraph();
        blocks.push({
          type: 'math',
          latex: normalizeMathLatex(cleaned.slice(i + 2, closeIdx)),
        });
        i = closeIdx + 2;
        continue;
      }
    }

    // 3. Headings: \chapter, \section, \subsection, \subsubsection
    const headingMatch = cleaned
      .slice(i)
      .match(/^\\(chapter|section|subsection|subsubsection)\*?\s*/);
    if (headingMatch && cleaned[i + headingMatch[0].length] === '{') {
      const hType = headingMatch[1];
      const [rawTitle, nextPos] = readBalancedBraces(cleaned, i + headingMatch[0].length);
      flushParagraph();

      if (hType === 'chapter') {
        // Handled at document header level; skip duplicate body heading
        i = nextPos;
        continue;
      }

      counters.sec = counters.sec ?? 0;
      counters.sub = counters.sub ?? 0;
      counters.subsub = counters.subsub ?? 0;

      let level: 1 | 2 | 3 = 1;
      let number = '';
      if (hType === 'section') {
        counters.sec++;
        counters.sub = 0;
        counters.subsub = 0;
        level = 1;
        number = `${counters.sec}`;
      } else if (hType === 'subsection') {
        counters.sub++;
        counters.subsub = 0;
        level = 2;
        number = `${counters.sec}.${counters.sub}`;
      } else {
        counters.subsub++;
        level = 3;
        number = `${counters.sec}.${counters.sub}.${counters.subsub}`;
      }

      const titleSpans = parseInlineSpans(rawTitle, labelMap);
      const plainTitle = spansToPlainText(titleSpans);
      const id = `sec-${number.replace(/\./g, '-')}`;

      if (level <= 2) {
        outline.push({ id, level, number, title: plainTitle });
      }

      blocks.push({
        type: 'heading',
        id,
        level,
        number,
        title: plainTitle,
        spans: titleSpans,
      });
      i = nextPos;
      continue;
    }

    // 4. \newnote{Title}{Content}
    const noteMatch = cleaned.slice(i).match(/^\\newnote\s*/);
    if (noteMatch && cleaned[i + noteMatch[0].length] === '{') {
      const [noteTitleRaw, afterTitle] = readBalancedBraces(
        cleaned,
        i + noteMatch[0].length
      );
      let pos = afterTitle;
      while (pos < cleaned.length && /\s/.test(cleaned[pos])) pos++;
      if (cleaned[pos] === '{') {
        const [noteBodyRaw, nextPos] = readBalancedBraces(cleaned, pos);
        flushParagraph();
        const titlePlain = spansToPlainText(parseInlineSpans(noteTitleRaw, labelMap));
        const bodyBlocks = parseBlocksInternal(noteBodyRaw, labelMap, counters, []);
        blocks.push({
          type: 'note',
          title: titlePlain || 'Ghi chú quan trọng',
          bodyBlocks,
        });
        i = nextPos;
        continue;
      }
    }

    paraBuf += cleaned[i];
    i++;
  }

  flushParagraph();
  return blocks;
}

export function parseLatexChapter(rawTex: string): ParsedChapterDoc {
  const cleanTex = stripLatexComments(rawTex);
  const { labelMap, extraMacros } = collectLabelsAndMacros(cleanTex);

  let chapterTitle: string | null = null;
  const chMatch = cleanTex.match(/\\chapter\*?\s*\{/);
  if (chMatch && chMatch.index !== undefined) {
    const braceStart = cleanTex.indexOf('{', chMatch.index);
    const [rawChTitle] = readBalancedBraces(cleanTex, braceStart);
    chapterTitle = spansToPlainText(parseInlineSpans(rawChTitle, labelMap));
  }

  const outline: OutlineItem[] = [];
  const blocks = parseBlocksInternal(
    cleanTex,
    labelMap,
    { eq: 0, fig: 0, sec: 0, sub: 0, subsub: 0 },
    outline
  );

  return {
    chapterTitle,
    outline,
    blocks,
    macros: { ...BOOK_KATEX_MACROS, ...extraMacros },
  };
}
