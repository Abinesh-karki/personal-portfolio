import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { githubProjects } from './github-projects.ts';
import { buildProgress } from './build-progress.ts';

// The old separate pages now only redirect to sections of the one-page site.
const pages = ['experience', 'skills', 'portfolio', 'contact'];
const partial = (name: string): string => readFileSync(resolve(import.meta.dirname, `src/partials/${name}.html`), 'utf8');

// Inserts the shared header and footer into the page.
function sharedLayout(): Plugin {
  return {
    name: 'shared-layout',
    transformIndexHtml(html) {
      const header = partial('header');
      return html.replace('<!-- include:header -->', header.trim()).replace('<!-- include:footer -->', partial('footer').trim());
    },
  };
}

export default defineConfig({
  plugins: [githubProjects(), buildProgress(), sharedLayout()],
  build: {
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        ...Object.fromEntries(pages.map((page) => [page, resolve(import.meta.dirname, `${page}/index.html`)])),
      },
    },
  },
});
