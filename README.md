# Abinesh Karki Portfolio

A responsive portfolio written in Rust with Yew and compiled to WebAssembly for the browser.

## Host it on GitHub Pages

The workflow in `.github/workflows/pages.yml` builds the Rust app with Trunk and publishes it to GitHub Pages on every push to `main`.

One-time setup: on GitHub open this repository's **Settings → Pages** and set **Source** to **GitHub Actions**. The next push to `main` (or a manual run from the Actions tab) publishes the site.

## Connect the custom domain

The repository contains a `CNAME` file for `abineshkarki.com.np`. In **Settings → Pages**, set the custom domain to `abineshkarki.com.np` and save it.

GitHub Pages needs DNS records for the domain. If your current DNS provider lets you create records, add the four GitHub Pages `A` records for the apex domain (`@`):

- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

Optionally, add a `CNAME` record for `www` pointing to `Abinesh-karki.github.io`.

The .np portal's DNS setting is for nameservers. If it does not let you add `A` and `CNAME` records directly, use a DNS provider that does, then enter that provider's nameservers in the .np portal under **Active Domain → Edit DNS**. DNS updates may take time to propagate. When GitHub Pages finishes verifying the domain, enable **Enforce HTTPS** in Pages settings.

## Local development

Requirements: Rust 1.84 or newer, the `wasm32-unknown-unknown` target, and Trunk.

```powershell
rustup target add wasm32-unknown-unknown
cargo install --locked trunk
trunk serve
```

Build the publishable files into `dist` with:

```powershell
trunk build --release
```

Edit `src/main.rs` to update page content and `styles.css` for visual changes. The design rules (one accent colour, text no smaller than 12px, spacing on a 4px grid, no glows or decorative blobs) follow [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky, CC BY 4.0. Kagajapatra is labeled in development and described from the project proposal.
