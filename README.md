# Abinesh Karki · Portfolio

My personal portfolio website, live at **[abineshkarki.com.np](https://abineshkarki.com.np)**.

It introduces who I am, the work I've done and the projects I've built, and gives an easy way to get in touch.

## Pages

Each page has its own address, title and description:

- **Home** (`/`): intro, about me, links to every page and the latest blog posts
- **Experience** (`/experience/`)
- **Kagajapatra** (`/kagajapatra/`): my main project
- **Security work** (`/security-work/`)
- **Projects** (`/projects/`): projects with links to their code
- **Skills** (`/skills/`): skills and certifications
- **Blog** (`/blog/`)
- **Contact** (`/contact/`)

Old links such as `/#skills` and `/portfolio/` forward to the matching page.

## Write a blog post

The easy way is the [Publish a blog post](https://github.com/Abinesh-karki/personal-portfolio/issues/new?template=blog-post.yml) form. Paste in an article from LinkedIn (or a new one), press **Create**, and `.github/workflows/blog-post.yml` adds the post and its pictures and publishes the site. A comment on the issue gives the address, or says what went wrong. Editing the issue updates the post. Only issues opened by the repository owner are published.

To take a post down, delete its file from `content/blog/`.

### Write the file yourself

Add a Markdown file to `content/blog/`. The file name becomes the address, so `my-post.md` is served at `/blog/my-post/`. Start it with:

```text
---
title: Post title
description: One sentence for Google and link previews
date: 2026-12-24
tags: ISO 27001, Audit
cover: /blog/my-post.jpg
coverAlt: What the picture shows
source: https://www.linkedin.com/pulse/...
draft: true
---
```

`cover` is an optional 948x533 picture in `public/blog/`. `source` is optional and adds a "First published on" link. For a LinkedIn video, add `video:` with the address from LinkedIn's "Embed this post" option.

A post with `draft: true` shows only in `npm run dev`. Remove that line to publish it. The blog page, home page and sitemap update by themselves.

## Tech stack

- **TypeScript** and plain HTML and CSS, no UI framework
- **Vite** for development and the build
- **GitHub Pages** for hosting, deployed by GitHub Actions on every push to `main`
- **Cloudflare DNS** for the custom domain, with HTTPS enforced
- SEO basics: meta and Open Graph tags, JSON-LD, a generated `sitemap.xml` and `robots.txt`

## Run it locally

Requirements: Node.js 22 or newer.

```bash
git clone https://github.com/Abinesh-karki/personal-portfolio.git
cd personal-portfolio
npm install
npm run dev
```

Build the production files into `dist/` with `npm run build`, and preview that build with `npm run preview`.

## Project structure

```text
index.html               Home page
experience/, kagajapatra/, security-work/, projects/,
skills/, blog/, contact/ One index.html per page
portfolio/               Redirect from an old address
content/blog/            Blog posts in Markdown
src/main.ts              Page script
src/styles.css           All styles
src/partials/            Shared head tags, header, footer and security work cards
public/                  Images, CNAME and robots.txt
blog.ts                  Turns the Markdown posts into pages
vite.config.ts           Page list, shared layout and sitemap.xml
scripts/publish-post.ts  Turns a blog form issue into a post
.github/                 Blog form, and the publish and deploy workflows
```

The hero photo is `public/abinesh-karki-mountain.webp`, the About photo is `public/about.webp`, and the link preview image is `public/og-mountain.jpg` (1200×630). Skill logos are from [Simple Icons](https://simpleicons.org/) (CC0).

## Deployment

`.github/workflows/pages.yml` builds the site and publishes it to GitHub Pages whenever `main` changes. The custom domain is set by `public/CNAME`.

## Projects come from GitHub

The Projects cards are built from the public repositories on github.com/Abinesh-karki each time the site builds (`github-projects.ts`). Forks, archived repos and the profile README repo are left out. The site rebuilds on every push, every 6 hours, and when you press **Run workflow** under Actions > Build and deploy portfolio, so a new or deleted repo shows up within about 6 hours, or a minute or two after a manual run.

- To hide a repo, add the topic `hide-from-portfolio` to it on GitHub.
- A repo's description, main language and Website field fill its card, and the Website adds a Live link.
- To give a repo a nicer title, blurb or icon, add it to `overrides` in `github-projects.ts`.
- Offline local builds use `github-projects.fallback.json`.

### Private repos

Private repos can get a card too, without making the code public:

1. Create a fine-grained personal access token on GitHub (Settings > Developer settings > Fine-grained tokens) with **Repository access: All repositories** and only **Metadata: Read-only** permission.
2. In this repo open **Settings > Secrets and variables > Actions** and add it as a secret named `PORTFOLIO_TOKEN`.
3. On each private repo you want shown, add the topic `portfolio` and a description (and a Website if it has one).

A private repo's card shows its description, language and Live link, plus a "Private repo" label instead of a GitHub link. Private repos without the `portfolio` topic stay off the site. Without the secret, only public repos are listed.

## Automatic progress bars

A progress bar can follow a checklist in another repo (`build-progress.ts`). In `kagajapatra/index.html` the bar sets `data-progress-repo="owner/repo"` and `data-progress-path="PROGRESS.md"`. At each build the file's Markdown checkboxes are counted (`- [x]` done, `- [ ]` open) and the bar shows the share that is done. If the file can't be read, the bar keeps the percentage written in that page (the app card starts at 60%).

For a private repo, add a secret `PROGRESS_TOKEN`: a fine-grained token with access to only that repo and **Contents: Read-only**.

## Credits

The layout is based on [Portfolio - Tomasz Gajda](https://www.figma.com/community/file/897605510384968096/portfolio-tomasz-gajda) on Figma Community, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The design was adapted with new content, photos and extra sections. The same credit is kept as an HTML comment in the footer of every page (`src/partials/footer.html`); keep both.

