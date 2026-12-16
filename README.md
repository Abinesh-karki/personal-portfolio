# Abinesh Karki Portfolio

A responsive portfolio built with TypeScript and Vite.

## Host it on GitHub Pages

The workflow in `.github/workflows/pages.yml` builds the site with Vite and publishes it to GitHub Pages on every push to `main`.

One-time setup: on GitHub open this repository's **Settings → Pages** and set **Source** to **GitHub Actions**. The next push to `main` (or a manual run from the Actions tab) publishes the site.

## Connect the custom domain

The repository contains a `public/CNAME` file for `abineshkarki.com.np`. In **Settings → Pages**, set the custom domain to `abineshkarki.com.np` and save it.

GitHub Pages needs DNS records for the domain. If your current DNS provider lets you create records, add the four GitHub Pages `A` records for the apex domain (`@`):

- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

Optionally, add a `CNAME` record for `www` pointing to `Abinesh-karki.github.io`.

The .np portal's DNS setting is for nameservers. If it does not let you add `A` and `CNAME` records directly, use a DNS provider that does, then enter that provider's nameservers in the .np portal under **Active Domain → Edit DNS**. DNS updates may take time to propagate. When GitHub Pages finishes verifying the domain, enable **Enforce HTTPS** in Pages settings.

## Local development

Requirements: Node.js 22 or newer.

```powershell
npm install
npm run dev
```

Build the publishable files into `dist` with:

```powershell
npm run build
```

The whole site is one scrolling page in the root `index.html` (hero, About me, Experience, Skills, Working on, Projects, Contact); nav links scroll to each section. The old `experience/`, `skills/`, `portfolio/` and `contact/` folders are small redirect pages so old links land on the matching section. The shared header and footer live in `src/partials/` and are inserted at build time by `vite.config.ts`. Visual changes go in `src/styles.css`; skill logos are from [Simple Icons](https://simpleicons.org/) (CC0).

The hero portrait is `public/photo.webp` (the mountain photo) and the About photo is `public/about.webp`. The link preview image is `public/og-mountain.jpg` (1200×630).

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
