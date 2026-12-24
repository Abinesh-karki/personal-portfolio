// Turns a "Publish a blog post" issue into content/blog/<slug>.md and its
// pictures. Run by .github/workflows/blog-post.yml.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CONTENT = resolve(ROOT, 'content/blog');
const PICTURES = resolve(ROOT, 'public/blog');
const TEXT_HEADING = '### Article text';
const ATTACHMENT = /https:\/\/github\.com\/user-attachments\/assets\/[\w-]+/g;

const output = (name: string, value: string): void => {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value.replace(/\s+/g, ' ')}\n`);
};

const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim();

// The form writes "### Label", a blank line, then the answer.
function field(form: string, label: string): string {
  const answer = form.split(`### ${label}\n`)[1]?.split('\n### ')[0].trim() ?? '';
  return answer === '_No response_' ? '' : answer;
}

const slugify = (title: string): string => {
  const words = title.normalize('NFKD').replace(/['’\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) ?? [];
  let slug = '';
  for (const word of words) {
    if (slug && slug.length + word.length + 1 > 60) break;
    slug += (slug && '-') + word;
  }
  return slug.slice(0, 60);
};

function tidy(text: string): string {
  // Pasted text sometimes has single line breaks between paragraphs.
  const spaced = /\n\s*\n/.test(text) ? text : text.replace(/\n(?!\s*(?:[-*•>|]|\d+\.))/g, '\n\n');
  let code = false;
  return spaced
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) code = !code;
      // The page title is the only first-level heading.
      return code ? line : line.replace(/^# /, '## ').replace(/^(\s*)•\s*/, '$1- ');
    })
    .join('\n')
    .trim();
}

function summary(text: string): string {
  const paragraph = text.split(/\n\s*\n/).find((part) => /^[\p{L}\p{N}"'“‘*_[]/u.test(part.trim())) ?? '';
  const plain = oneLine(paragraph.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, ''));
  return plain.length <= 160 ? plain : `${plain.slice(0, 157).replace(/\s+\S*$/, '')}...`;
}

async function savePicture(url: string, name: string, cover: boolean): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`A picture could not be downloaded (${response.status}).`);
  const type = response.headers.get('content-type')?.split(';')[0] ?? '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) throw new Error('Pictures must be JPG, PNG or WebP.');
  mkdirSync(PICTURES, { recursive: true });
  const size = cover ? ['-resize', '948x533^', '-gravity', 'center', '-extent', '948x533'] : ['-resize', '1400x1400>'];
  execFileSync('convert', [`${type.slice(6)}:-`, '-auto-orient', '-background', 'white', '-alpha', 'remove', ...size, '-strip', '-quality', '85', `jpeg:${resolve(PICTURES, `${name}.jpg`)}`], {
    input: Buffer.from(await response.arrayBuffer()),
  });
  return `/blog/${name}.jpg`;
}

async function publish(): Promise<string> {
  const { issue } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH!, 'utf8')) as { issue: { number: number; title: string; body: string } };
  const body = issue.body.replace(/\r\n/g, '\n');
  const at = body.indexOf(`${TEXT_HEADING}\n`);
  const form = body.slice(0, at);
  let text = tidy(body.slice(at + TEXT_HEADING.length).trim());
  const title = oneLine(issue.title);
  if (at < 0 || !text || text === '_No response_') throw new Error('The article text is empty.');

  // An edited issue keeps the address and date of its post.
  mkdirSync(CONTENT, { recursive: true });
  const old = readdirSync(CONTENT)
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ slug: file.slice(0, -3), head: readFileSync(resolve(CONTENT, file), 'utf8').split('\n---')[0] }))
    .find(({ head }) => new RegExp(`^issue: ${issue.number}$`, 'm').test(head));
  const slug = old?.slug ?? slugify(title);
  if (!slug) throw new Error('The title needs some English letters or numbers for the web address.');
  if (!old && existsSync(resolve(CONTENT, `${slug}.md`))) throw new Error('A post with this title already exists. Change the title.');
  const date = old?.head.match(/^date: (\S+)$/m)?.[1] ?? new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kathmandu' });

  const linkedin = field(form, 'LinkedIn link');
  if (linkedin && !/^https:\/\/([a-z]+\.)?linkedin\.com\/\S+$/.test(linkedin)) throw new Error('The LinkedIn link must start with https://www.linkedin.com/.');

  const description = oneLine(field(form, 'Short description')) || summary(text) || title;
  const coverUrl = field(form, 'Cover picture').match(ATTACHMENT)?.[0];
  const cover = coverUrl ? await savePicture(coverUrl, slug, true) : '';
  let count = 0;
  for (const url of new Set(text.match(ATTACHMENT) ?? [])) text = text.replaceAll(url, await savePicture(url, `${slug}-${++count}`, false));

  const head = [
    `title: ${title}`,
    `description: ${description}`,
    `date: ${date}`,
    `tags: ${oneLine(field(form, 'Tags'))}`,
    ...(cover ? [`cover: ${cover}`, `coverAlt: ${oneLine(field(form, 'What the cover shows'))}`] : []),
    ...(linkedin ? [`source: ${linkedin}`] : []),
    `issue: ${issue.number}`,
  ];
  writeFileSync(resolve(CONTENT, `${slug}.md`), `---\n${head.join('\n')}\n---\n\n${text}\n`);
  return slug;
}

try {
  output('slug', await publish());
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  output('error', message);
  console.error(message);
  process.exitCode = 1;
}
