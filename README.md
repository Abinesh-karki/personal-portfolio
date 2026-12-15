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

The hero photo is `public/photo.webp`, the About photo is `public/about.webp`, and the link preview image is `public/og-mountain.jpg` (1200×630). Skill logos are from [Simple Icons](https://simpleicons.org/) (CC0).

## Deployment

`.github/workflows/pages.yml` builds the site and publishes it to GitHub Pages whenever `main` changes. The custom domain is set by `public/CNAME`.

## Credits

The layout is based on [Portfolio - Tomasz Gajda](https://www.figma.com/community/file/897605510384968096/portfolio-tomasz-gajda) on Figma Community, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The design was adapted with new content, photos and extra sections. The same credit is kept as an HTML comment in the footer of every page (`src/partials/footer.html`); keep both.

