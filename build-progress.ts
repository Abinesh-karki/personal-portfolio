// Works out a progress bar's percentage at build time from a checklist file in
// a GitHub repo, so the number follows the real work without editing this site.
//
// In kagajapatra/index.html a bar opts in with:
//   <div class="progress" data-progress-repo="owner/repo" data-progress-path="PROGRESS.md" style="--value: 60%">
// The file's Markdown checkboxes are counted: "- [x]" is done, "- [ ]" is open.
// The bar shows done / total. If the file can't be read (no token, no repo set,
// no checkboxes), the bar keeps the value written in the page.
// Private repos need a PROGRESS_TOKEN (or PORTFOLIO_TOKEN) secret with Contents: Read-only.
import type { Plugin } from 'vite';

const BAR = /<div class="progress" data-progress-repo="([^"]*)" data-progress-path="([^"]*)" style="--value: \d+%">([\s\S]*?<\/p>\s*<\/div>)/g;

export function countChecklist(text: string): { done: number; total: number } {
  const boxes = text.match(/^\s*[-*+] \[[ xX]\]/gm) ?? [];
  const done = boxes.filter((box) => /\[[xX]\]/.test(box)).length;
  return { done, total: boxes.length };
}

async function readFile(repo: string, path: string): Promise<string> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github.raw', 'User-Agent': 'portfolio-build' };
  const token = process.env.PROGRESS_TOKEN || process.env.PORTFOLIO_TOKEN || process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`https://api.github.com/repos/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`, { headers });
  if (!response.ok) throw new Error(`GitHub API answered ${response.status} for ${repo}/${path}`);
  return response.text();
}

async function fill(repo: string, path: string, inner: string): Promise<string | undefined> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !path) return undefined;
  try {
    const { done, total } = countChecklist(await readFile(repo, path));
    if (!total) throw new Error(`no checkboxes in ${repo}/${path}`);
    const value = Math.round((done / total) * 100);
    console.log(`[build-progress] ${repo}/${path}: ${done}/${total} done, ${value}%`);
    return `<div class="progress" style="--value: ${value}%">${inner
      .replace(/aria-valuenow="\d+"/, `aria-valuenow="${value}"`)
      .replace(/(<p class="progress-label">)[^<]*/, `$1Progress: ${value}% complete (${done} of ${total} tasks)`)}`;
  } catch (error) {
    console.warn(`[build-progress] Keeping the value written in the page: ${(error as Error).message}`);
    return undefined;
  }
}

export function buildProgress(): Plugin {
  return {
    name: 'build-progress',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const found = [...html.matchAll(BAR)];
        for (const [whole, repo, path, inner] of found) {
          const filled = await fill(repo, path, inner);
          if (filled) html = html.replace(whole, filled);
        }
        return html;
      },
    },
  };
}
