import type { IncomingMessage, ServerResponse } from 'node:http';
import { createBookApp } from '../book-api.ts';

const app = createBookApp();

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'https://ebookmlcb.invalid');
  const route = url.searchParams.get('ebookRoute');
  const asset = url.searchParams.get('ebookAsset');
  if (url.pathname === '/api/reader') {
    if (route) url.pathname = '/api/' + route;
    else if (asset) url.pathname = '/Chapters/' + asset;
  }
  url.searchParams.delete('ebookRoute');
  url.searchParams.delete('ebookAsset');
  req.url = url.pathname + url.search;
  app(req, res);
}
