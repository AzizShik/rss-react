// GitHub Pages has no SPA fallback: unknown paths (e.g. /rss-react/cart on a
// direct visit or refresh) are answered with 404.html. Serving a copy of
// index.html there lets the client-side router take over from the URL.
import { copyFileSync } from 'node:fs';

copyFileSync('dist/index.html', 'dist/404.html');
console.log('Copied dist/index.html -> dist/404.html (SPA fallback for GitHub Pages)');
