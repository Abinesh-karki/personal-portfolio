import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const pages = ['about', 'experience', 'skills', 'portfolio', 'contact'];
const partial = (name: string): string => readFileSync(resolve(import.meta.dirname, `src/partials/${name}.html`), 'utf8');

// Inserts the shared header and footer into every page and marks the current nav link.
function sharedLayout(): Plugin {
  return {
    name: 'shared-layout',
    transformIndexHtml(html, ctx) {
      const slug = ctx.path.replace(/^\//, '').replace(/\/?index\.html$/, '');
      let header = partial('header');
      if (slug) {
        header = header.replace(`href="/${slug}/"`, `href="/${slug}/" aria-current="page"`);
      }
      return html.replace('<!-- include:header -->', header.trim()).replace('<!-- include:footer -->', partial('footer').trim());
    },
  };
}

export default defineConfig({
  plugins: [sharedLayout()],
  build: {
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        ...Object.fromEntries(pages.map((page) => [page, resolve(import.meta.dirname, `${page}/index.html`)])),
      },
    },
  },
});
