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

Edit `index.html` to update page content and `src/styles.css` for visual changes.

The hero portrait is `public/photo.webp` (a square cut-out with a transparent background, shown in black and white) and the About photo is `public/about.webp`. If the portrait is missing, the circle shows initials.

The design is based on the [Personal website | Portfolio](https://www.figma.com/community/file/1351551318943737601/personal-website-portfolio) Figma community file by Mahmood Fazile, licensed CC BY 4.0. Keep the credit in the footer.
