import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { blog, escapeHtml, loadPosts, postFile, type Post } from './blog.ts';
import { githubProjects } from './github-projects.ts';
import { buildProgress } from './build-progress.ts';

const SITE = 'https://abineshkarki.com.np';

// Every page has its own folder with an index.html, in menu order. A new page
// goes here and in src/partials/header.html; the sitemap follows by itself.
const pages = [
  { path: 'experience', name: 'Experience' },
  { path: 'kagajapatra', name: 'Kagajapatra' },
  { path: 'security-work', name: 'Security work' },
  { path: 'projects', name: 'Projects' },
  { path: 'skills', name: 'Skills' },
  { path: 'blog', name: 'Blog' },
  { path: 'contact', name: 'Contact' },
];
// Old addresses that only redirect.
const redirects = ['portfolio'];

const partial = (name: string): string => readFileSync(resolve(import.meta.dirname, `src/partials/${name}.html`), 'utf8').trim();

// Inserts the shared head tags, header and footer, marks the current page in
// the menu and links to the next page.
function sharedLayout(posts: Post[]): Plugin {
  return {
    name: 'shared-layout',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const path = context.path.replace(/index\.html$/, '');
        const section = path.split('/')[1];
        const isPost = section === 'blog' && path !== '/blog/';
        const post = posts.find(({ slug }) => path === `/blog/${slug}/`);
        const values: Record<string, string> = {
          url: SITE + path,
          type: path === '/' ? 'profile' : isPost ? 'article' : 'website',
          title: html.match(/<title>(.*?)<\/title>/)?.[1] ?? '',
          description: html.match(/<meta name="description" content="(.*?)">/)?.[1] ?? '',
          image: `${SITE}${post?.cover || '/og-mountain.jpg'}`,
          imageWidth: post?.cover ? '948' : '1200',
          imageHeight: post?.cover ? '533' : '630',
          imageAlt: post?.cover ? escapeHtml(post.coverAlt) : 'Abinesh Karki on a mountain trail in the Himalaya',
        };
        const head = partial('head').replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key]);
        let header = partial('header');
        if (section) {
          header = header
            .replace('class="site-header"', 'class="site-header scrolled"')
            .replace(`href="/${section}/"`, `href="/${section}/" aria-current="${isPost ? 'true' : 'page'}"`);
        }
        const next = pages[pages.findIndex((page) => page.path === section) + 1];
        const nextLink = section && next ? `<nav class="page-next" aria-label="Next page"><a class="container" href="/${next.path}/"><span>Next</span><b>${next.name}</b><i aria-hidden="true">→</i></a></nav>` : '';
        return html
          .replace('<!-- include:head -->', () => head)
          .replace('<!-- include:header -->', () => header)
          .replace('<!-- include:footer -->', () => partial('footer'))
          .replace('<!-- include:security-cards -->', () => partial('security-cards'))
          .replace('<!-- next-page -->', () => nextLink);
      },
    },
  };
}

// Writes sitemap.xml with every page and published post.
function sitemap(posts: Post[]): Plugin {
  const url = (path: string, extra = ''): string => `  <url><loc>${SITE}${path}</loc>${extra}</url>`;
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const entries = [
        url('/', `<image:image><image:loc>${SITE}/abinesh-karki-mountain.webp</image:loc></image:image>`),
        ...pages.map((page) => url(`/${page.path}/`)),
        ...posts.filter((post) => !post.draft).map((post) => url(`/blog/${post.slug}/`, `<lastmod>${post.date}</lastmod>`)),
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.join('\n')}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig(({ command }) => {
  const posts = loadPosts(command === 'serve' || process.env.SHOW_DRAFTS === '1');
  return {
    appType: 'mpa',
    plugins: [sharedLayout(posts), blog(posts), githubProjects(), buildProgress(), sitemap(posts)],
    build: {
      rolldownOptions: {
        input: {
          home: resolve(import.meta.dirname, 'index.html'),
          ...Object.fromEntries([...pages.map((page) => page.path), ...redirects].map((path) => [path, resolve(import.meta.dirname, `${path}/index.html`)])),
          ...Object.fromEntries(posts.map((post) => [`post-${post.slug}`, postFile(post)])),
        },
      },
    },
  };
});
