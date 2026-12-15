# Abinesh Karki · Portfolio

My personal portfolio website, live at **[abineshkarki.com.np](https://abineshkarki.com.np)**.

It introduces who I am, the work I've done and the projects I've built, and gives an easy way to get in touch.

## Pages

| Page | URL | What's on it |
| --- | --- | --- |
| Home | [`/`](https://abineshkarki.com.np/) | Intro, social links and About me |
| Experience | [`/experience/`](https://abineshkarki.com.np/experience/) | Work experience |
| Skills | [`/skills/`](https://abineshkarki.com.np/skills/) | Languages, tools and technologies |
| Portfolio | [`/portfolio/`](https://abineshkarki.com.np/portfolio/) | Selected projects with links to their code |
| Contact | [`/contact/`](https://abineshkarki.com.np/contact/) | Ways to reach me |

## Tech stack

- **TypeScript** and plain HTML and CSS, no UI framework
- **Vite** for development and the multi-page build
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
index.html               Home page (hero and About me)
experience/index.html    Experience page
skills/index.html        Skills page
portfolio/index.html     Portfolio page
contact/index.html       Contact page
src/main.ts              Shared page script
src/styles.css           All styles
src/partials/            Shared header and footer, inserted at build time
public/                  Images, CNAME, sitemap.xml and robots.txt
vite.config.ts           Page list and the partials plugin
.github/workflows/       GitHub Pages deploy workflow
```

To add a page, create a folder with an `index.html`, then add it to `vite.config.ts` and `public/sitemap.xml`.

## Deployment

`.github/workflows/pages.yml` builds the site and publishes it to GitHub Pages whenever `main` changes. The custom domain is set by `public/CNAME`.

## Credits

The layout is based on [Portfolio - Tomasz Gajda](https://www.figma.com/community/file/897605510384968096/portfolio-tomasz-gajda) on Figma Community, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The design was adapted with new content, photos and extra pages. The same credit is kept as an HTML comment in the footer of every page (`src/partials/footer.html`); keep both.

