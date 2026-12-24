// Builds the blog from Markdown files in content/blog/.
//
// Each post is content/blog/<slug>.md and is served at /blog/<slug>/. It starts with:
//   ---
//   title: Post title
//   description: One sentence for Google and link previews
//   date: 2026-12-24
//   tags: ISO 27001, Audit
//   source: https://…  (optional: where it was first published, linked under the post)
//   video: https://www.linkedin.com/embed/feed/update/urn:li:activity:…  (optional: LinkedIn video above the text)
//   cover: /blog/name.jpg  (optional: 16:9 picture in public/blog/, 948x533)
//   coverAlt: What the picture shows
//   draft: true        (optional: only visible in `npm run dev` or with SHOW_DRAFTS=1)
//   ---
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { marked } from 'marked';
import type { Plugin } from 'vite';

export type Post = { slug: string; title: string; description: string; date: string; tags: string[]; draft: boolean; source: string; video: string; cover: string; coverAlt: string; html: string; minutes: number };

const ROOT = import.meta.dirname;
const CONTENT = resolve(ROOT, 'content/blog');
const SITE = 'https://abineshkarki.com.np';

export const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function parse(file: string): Post {
  const slug = file.replace(/\.md$/, '');
  const match = readFileSync(resolve(CONTENT, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`[blog] ${file} needs a --- block with title, description and date at the top`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const at = line.indexOf(':');
    if (at > 0) meta[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  for (const key of ['title', 'description', 'date']) if (!meta[key]) throw new Error(`[blog] ${file} is missing "${key}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`[blog] ${file}: date must look like 2026-12-24`);
  return {
    slug,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    tags: (meta.tags ?? '').split(',').map((tag) => tag.trim()).filter(Boolean),
    draft: meta.draft === 'true',
    source: /^https:\/\//.test(meta.source ?? '') ? meta.source : '',
    video: /^https:\/\/www\.linkedin\.com\/embed\//.test(meta.video ?? '') ? meta.video : '',
    cover: meta.cover ?? '',
    coverAlt: meta.coverAlt ?? '',
    html: marked.parse(match[2], { async: false }),
    minutes: Math.max(1, Math.round(match[2].split(/\s+/).length / 200)),
  };
}

export function loadPosts(showDrafts: boolean): Post[] {
  if (!existsSync(CONTENT)) return [];
  return readdirSync(CONTENT)
    .filter((file) => file.endsWith('.md'))
    .map(parse)
    .filter((post) => showDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
}

export const postFile = (post: Post): string => resolve(ROOT, `blog/${post.slug}/index.html`);

const longDate = (date: string): string =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const byline = (post: Post): string =>
  `${post.draft ? '<span class="post-draft">Draft</span> ' : ''}<time datetime="${post.date}">${longDate(post.date)}</time> · ${post.video ? 'Video' : `${post.minutes} min read`}`;

const cover = (post: Post, attributes: string): string =>
  post.cover ? `<img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.coverAlt)}" width="948" height="533" ${attributes}>` : '';

// LinkedIn's player sits on top of a picture that links to the post. Browsers
// that block LinkedIn embeds (Brave does) hide the player, which leaves the picture.
const video = (post: Post): string => `<div class="post-video">
            <a href="${escapeHtml(post.source || post.video)}" target="_blank" rel="noopener noreferrer" aria-label="Watch the video on LinkedIn">${cover({ ...post, coverAlt: '' }, '')}<span>Watch on LinkedIn</span></a>
            <iframe src="${escapeHtml(post.video)}" title="Video: ${escapeHtml(post.title)}" allowfullscreen></iframe>
          </div>`;

const postCard = (post: Post): string => `<article class="post-card">
              ${cover({ ...post, coverAlt: '' }, 'class="post-thumb" loading="lazy"')}
              <div>
              <p class="post-meta">${byline(post)}</p>
              <h2><a href="/blog/${post.slug}/">${escapeHtml(post.title)}</a></h2>
              <p>${escapeHtml(post.description)}</p>
              </div>
            </article>`;

function postPage(post: Post): string {
  const url = `${SITE}/blog/${post.slug}/`;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    ...(post.cover ? { image: SITE + post.cover } : {}),
    url,
    mainEntityOfPage: url,
    author: { '@type': 'Person', '@id': `${SITE}/#person`, name: 'Abinesh Karki', url: `${SITE}/` },
  };
  return `<!doctype html>
<html lang="en">
  <head>
    <title>${escapeHtml(post.title)} · Abinesh Karki</title>
    <meta name="description" content="${escapeHtml(post.description)}">
    <!-- include:head -->
    <meta property="article:published_time" content="${post.date}">
    <script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  </head>
  <body class="subpage">
    <a class="skip-link" href="#main">Skip to content</a>
    <!-- include:header -->
    <main id="main">
      <article class="section section-light post">
        <div class="container">
          <a class="post-back" href="/blog/">← All posts</a>
          <header>
            <p class="post-meta">${byline(post)}</p>
            <h1>${escapeHtml(post.title)}</h1>
            <p class="sec-sub">${escapeHtml(post.description)}</p>
            ${post.tags.length ? `<ul class="post-tags">${post.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('')}</ul>` : ''}
          </header>
          ${post.video ? '' : cover(post, 'class="post-cover"')}
          <div class="post-body">${post.video ? video(post) : ''}${post.html}</div>
          ${post.source ? `<p class="post-source">First published on <a href="${escapeHtml(post.source)}" target="_blank" rel="noopener noreferrer">${/^https:\/\/www\.linkedin\.com\//.test(post.source) ? 'LinkedIn' : escapeHtml(new URL(post.source).hostname)}</a>.</p>` : ''}
        </div>
      </article>
    </main>
    <!-- include:footer -->
  </body>
</html>`;
}

// Serves the post pages and fills the post lists on /blog/ and the home page.
export function blog(posts: Post[]): Plugin {
  const pages = new Map(posts.map((post) => [postFile(post).replace(/\\/g, '/'), post]));
  return {
    name: 'blog',
    resolveId(id) {
      const path = id.replace(/\\/g, '/');
      return pages.has(path) ? path : undefined;
    },
    load(id) {
      const post = pages.get(id);
      return post && postPage(post);
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = (request.url ?? '').split('?')[0];
        const post = posts.find(({ slug }) => path === `/blog/${slug}/`);
        if (!post) return next();
        server.transformIndexHtml(`/blog/${post.slug}/index.html`, postPage(post)).then((html) => {
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(html);
        }, next);
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const list = posts.length
          ? `<div class="post-list">${posts.map(postCard).join('\n            ')}</div>`
          : '<p class="lead">The first post is on its way.</p>';
        const latest = posts.length
          ? `<section class="section section-light" id="latest">
        <div class="container">
          <header class="sec-head"><h2>From the <em>blog</em></h2></header>
          <div class="post-list">${posts.slice(0, 2).map(postCard).join('\n            ').replace(/<(\/?)h2>/g, '<$1h3>')}</div>
          <a class="text-cta" href="/blog/">All posts</a>
        </div>
      </section>`
          : '';
        return html.replace('<!-- blog-posts -->', () => list).replace('<!-- latest-posts -->', () => latest);
      },
    },
  };
}
