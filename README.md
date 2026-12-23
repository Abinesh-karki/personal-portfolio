# Abinesh Karki · Portfolio

My personal portfolio website, live at **[abineshkarki.com.np](https://abineshkarki.com.np)**.

It introduces who I am, the work I've done and the projects I've built, and gives an easy way to get in touch.

## Sections

The site is one scrolling page. The menu jumps to each section:

- **Home**: intro and social links
- **About me**
- **Experience**: work experience
- **Skills**: languages, tools and technologies
- **Working on**: what I'm building right now
- **Projects**: selected projects with links to their code
- **Contact**: ways to reach me

## Tech stack

- **TypeScript** and plain HTML and CSS, no UI framework
- **Vite** for development and the build
- **GitHub Pages** for hosting, deployed by GitHub Actions on every push to `main`
- **Cloudflare DNS** for the custom domain, with HTTPS enforced
- SEO basics: meta and Open Graph tags, JSON-LD, `sitemap.xml` and `robots.txt`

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
index.html               The whole site (all sections)
src/main.ts              Page script
src/styles.css           All styles
src/partials/            Shared header and footer, inserted at build time
experience/, skills/,    Small redirect pages so old links land on
portfolio/, contact/     the matching section
public/                  Images, CNAME, sitemap.xml and robots.txt
vite.config.ts           Build inputs and the partials plugin
.github/workflows/       GitHub Pages deploy workflow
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

A progress bar can follow a checklist in another repo (`build-progress.ts`). In `index.html` the bar sets `data-progress-repo="owner/repo"` and `data-progress-path="PROGRESS.md"`. At each build the file's Markdown checkboxes are counted (`- [x]` done, `- [ ]` open) and the bar shows the share that is done. If the file can't be read, the bar keeps the percentage written in `index.html` (the app card starts at 60%).

For a private repo, add a secret `PROGRESS_TOKEN`: a fine-grained token with access to only that repo and **Contents: Read-only**.

## Credits

The layout is based on [Portfolio - Tomasz Gajda](https://www.figma.com/community/file/897605510384968096/portfolio-tomasz-gajda) on Figma Community, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The design was adapted with new content, photos and extra sections. The same credit is kept as an HTML comment in the footer of every page (`src/partials/footer.html`); keep both.

