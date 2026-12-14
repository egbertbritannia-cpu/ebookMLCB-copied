import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = path.join(root, 'Chapters');
const output = path.join(root, 'vercel-reader');
const stagedChapters = path.join(output, 'Chapters');
const revision = process.env.VERCEL_GIT_COMMIT_SHA ||
  execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();

if (!/^[a-f0-9]{40}$/i.test(revision)) throw new Error('Expected the full Git commit SHA.');
if (!statSync(source).isDirectory()) throw new Error('Missing Chapters directory.');
if (existsSync(output)) {
  if (!lstatSync(output).isDirectory()) throw new Error('Unexpected Vercel staging path.');
  rmSync(output, { recursive: true });
}
mkdirSync(stagedChapters, { recursive: true });

const readable = new Set(['.tex', '.py', '.ipynb']);
const illustrations = new Set(['.png', '.gif', '.jpg', '.jpeg', '.svg', '.pdf']);
const sizes = {};
let textFiles = 0;

function stageDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      stageDirectory(file);
      continue;
    }
    if (!entry.isFile()) continue;

    const extension = path.extname(entry.name).toLowerCase();
    if (!readable.has(extension) && !illustrations.has(extension)) continue;
    const relative = path.relative(source, file);
    const staged = path.join(stagedChapters, relative);
    mkdirSync(path.dirname(staged), { recursive: true });
    if (readable.has(extension)) {
      copyFileSync(file, staged);
      textFiles++;
    } else {
      // Preserve path lookup while keeping the image bytes on the source host.
      writeFileSync(staged, '');
      sizes['Chapters/' + relative.split(path.sep).join('/')] = statSync(file).size;
    }
  }
}

stageDirectory(source);
if (textFiles === 0) throw new Error('No chapter text was staged.');
const publicDirectory = path.join(root, 'public');
mkdirSync(publicDirectory, { recursive: true });
copyFileSync(path.join(root, 'LICENSE.md'), path.join(publicDirectory, 'LICENSE.md'));
writeFileSync(path.join(stagedChapters, 'vercel-asset-index.json'), JSON.stringify({
  base: `https://raw.githubusercontent.com/egbertbritannia-cpu/ebookMLCB-copied/${revision}`,
  sizes,
}));
console.log(`Staged ${textFiles} chapter/code files and indexed ${Object.keys(sizes).length} illustrations.`);
