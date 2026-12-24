// Builds the Projects cards from Abinesh's GitHub repositories at build time.
// A repo added on GitHub shows up on the next build, and a deleted one disappears.
// Public repos are shown unless hidden. Private repos are shown only when they
// carry the topic "portfolio" and the build has a PORTFOLIO_TOKEN that can read them;
// their cards get no GitHub link (it would 404 for visitors), only the Website link.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

const OWNER = 'Abinesh-karki';
const MARKER = '<!-- github-projects -->';

// Repos that never get a card. Forks, archived repos and the profile README repo
// are skipped too. Adding the topic "hide-from-portfolio" to a repo on GitHub also hides it.
const HIDDEN = new Set(['abinesh-karki']);
const HIDE_TOPIC = 'hide-from-portfolio';
const SHOW_PRIVATE_TOPIC = 'portfolio';

// Nicer wording and icons for known repos. Anything not listed here uses the
// repo's own name, description, language and website from GitHub.
interface Override {
  title?: string;
  stack?: string;
  blurb?: string;
  live?: string;
  icon?: string;
  last?: boolean;
  /** Real screenshot in public/projects/, 1200x750 */
  image?: string;
  imageAlt?: string;
}

const icons = {
  code: '<svg class="line" viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
  cup: '<svg class="line" viewBox="0 0 24 24"><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3c0 1.5 1.5 1.5 1.5 3M12 3c0 1.5 1.5 1.5 1.5 3"/></svg>',
  bottle: '<svg class="line" viewBox="0 0 24 24"><path d="M10 2h4v4h-4z"/><path d="M9 6h6l1 3v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9z"/><path d="M8 13h8"/></svg>',
  dumbbell: '<svg class="line" viewBox="0 0 24 24"><path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/></svg>',
  browser: '<svg class="line" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01M8 14l-2 2 2 2M16 14l2 2-2 2"/></svg>',
};

const overrides: Record<string, Override> = {
  'break-room': {
    title: 'The Breakroom',
    stack: 'JavaScript · Node.js',
    blurb: 'QR ordering and billing for a cafe, with daily and monthly sales logged to Excel.',
    icon: icons.cup,
  },
  'skin-care-sales-management-system': {
    title: 'Skin Care Sales Management',
    stack: 'Python',
    blurb: 'Command-line sales, restock and invoicing system with VAT and a text-file inventory.',
    icon: icons.bottle,
    image: '/projects/skin-care-sales.webp',
    imageAlt: 'Terminal running the Skin Care Sales Management System, showing the inventory table',
  },
  'java-gym-management-system': {
    title: 'Gym Management System',
    stack: 'Java · Swing',
    blurb: 'Desktop app to register members on regular or premium plans and track payments.',
    icon: icons.dumbbell,
    image: '/projects/gym-management.webp',
    imageAlt: 'The Gym Management System window: the regular member form and its action buttons',
  },
  'personal-portfolio': {
    title: 'Portfolio',
    stack: 'TypeScript · Vite',
    blurb: 'This site: a static TypeScript and Vite build deployed with GitHub Pages.',
    live: 'https://abineshkarki.com.np/',
    icon: icons.browser,
    image: '/projects/portfolio.webp',
    imageAlt: 'The home page of abineshkarki.com.np',
    last: true,
  },
};

interface Repo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  homepage: string | null;
  fork: boolean;
  private?: boolean;
  archived: boolean;
  topics?: string[];
  pushed_at: string;
}

const githubIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>';

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const prettyName = (name: string): string =>
  name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()).trim();

const safeUrl = (url: string | null | undefined): string | undefined =>
  url && /^https?:\/\//i.test(url.trim()) ? url.trim() : undefined;

async function fetchRepos(): Promise<Repo[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-build',
  };
  // PORTFOLIO_TOKEN is a personal token that can read the owner's private repos.
  // Without it only public repos are listed.
  const personal = process.env.PORTFOLIO_TOKEN;
  const token = personal || process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  const list = personal
    ? 'https://api.github.com/user/repos?affiliation=owner&visibility=all'
    : `https://api.github.com/users/${OWNER}/repos?type=owner`;

  const repos: Repo[] = [];
  for (let page = 1; page <= 10; page++) {
    const response = await fetch(`${list}&per_page=100&page=${page}`, { headers });
    if (!response.ok) throw new Error(`GitHub API answered ${response.status} ${response.statusText}`);
    const batch = (await response.json()) as Repo[];
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos;
}

async function loadRepos(): Promise<Repo[]> {
  try {
    return await fetchRepos();
  } catch (error) {
    // In GitHub Actions a failed fetch stops the build, so the live site keeps
    // its last good list instead of showing an old snapshot.
    if (process.env.CI) throw error;
    console.warn(`[github-projects] Could not reach GitHub (${(error as Error).message}); using github-projects.fallback.json`);
    return JSON.parse(readFileSync(resolve(import.meta.dirname, 'github-projects.fallback.json'), 'utf8')) as Repo[];
  }
}

export function selectRepos(repos: Repo[]): Repo[] {
  return repos
    .filter((repo) => !repo.fork && !repo.archived)
    .filter((repo) => !HIDDEN.has(repo.name.toLowerCase()))
    .filter((repo) => !(repo.topics ?? []).includes(HIDE_TOPIC))
    .filter((repo) => !repo.private || (repo.topics ?? []).includes(SHOW_PRIVATE_TOPIC))
    .sort((a, b) => {
      const lastA = overrides[a.name.toLowerCase()]?.last ? 1 : 0;
      const lastB = overrides[b.name.toLowerCase()]?.last ? 1 : 0;
      return lastA - lastB || b.pushed_at.localeCompare(a.pushed_at);
    });
}

function card(repo: Repo): string {
  const extra = overrides[repo.name.toLowerCase()] ?? {};
  const title = extra.title ?? prettyName(repo.name);
  const stack = extra.stack ?? repo.language ?? '';
  const blurb = extra.blurb ?? repo.description ?? '';
  const live = safeUrl(extra.live ?? repo.homepage);
  const link = (href: string, inner: string): string =>
    `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;

  const shot = extra.image
    ? `<img class="project-shot" src="${escape(extra.image)}" alt="${escape(extra.imageAlt ?? `Screenshot of ${title}`)}" width="1200" height="750" loading="lazy">`
    : '';

  return `<article class="project-card${shot ? ' has-shot' : ''}">
              ${shot}
              <span class="project-icon" aria-hidden="true">${extra.icon ?? icons.code}</span>
              <div class="project-card-body">
                ${stack ? `<p class="mini-lang">${escape(stack)}</p>` : ''}
                <h3>${escape(title)}</h3>
                ${blurb ? `<p>${escape(blurb)}</p>` : ''}
                <div class="project-links">
                  ${repo.private ? '<span class="private-repo">Private repo</span>' : link(repo.html_url, `${githubIcon}GitHub Repo`)}
                  ${live ? link(live, '<span class="live-dot" aria-hidden="true"></span>Live') : ''}
                </div>
              </div>
            </article>`;
}

// Replaces <!-- github-projects --> in projects/index.html with one card per repo.
export function githubProjects(): Plugin {
  let cached: Promise<string> | undefined;
  return {
    name: 'github-projects',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        if (!html.includes(MARKER)) return html;
        cached ??= loadRepos().then((repos) => {
          const shown = selectRepos(repos);
          console.log(`[github-projects] ${shown.length} projects: ${shown.map((repo) => repo.name).join(', ')}`);
          return shown.map(card).join('\n            ');
        });
        return html.replace(MARKER, await cached);
      },
    },
  };
}
