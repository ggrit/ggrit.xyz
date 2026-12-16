# ggrit.xyz

Source of **[ggrit.xyz](https://ggrit.xyz)**, the offensive security portfolio of Giovanni Gritti (ggrit): penetration testing notes, techniques and tools, with my OSCP notes built right into the site.

## Sections

| Path | What it is |
| --- | --- |
| [`/`](https://ggrit.xyz) | Home page with a short introduction |
| [`/oscp/`](https://ggrit.xyz/oscp/) | OSCP notes: network services, web methodology, pre- and post-exploitation, lateral movement, Active Directory |
| [`/contact/`](https://ggrit.xyz/contact/) | Email and PGP key |

## How it works

- **Astro** static site, built with **pnpm**.
- **OSCP notes** live in a separate Obsidian vault ([ggrit/OSCP](https://github.com/ggrit/OSCP)). It is checked out into `vendor/oscp` at build time and rendered under `/oscp/`. A push to the vault triggers a rebuild, with a daily scheduled build as a safety net.
- **Hosting**: GitHub Pages, deployed by GitHub Actions on every push to `main` (`.github/workflows/astro.yml`), served behind **Cloudflare**.
- **Analytics**: [GoatCounter](https://www.goatcounter.com), no cookies and no personal data.
- **SEO**: per-page metadata, schema.org structured data, generated Open Graph images, sitemap and `robots.txt`.
- **LLM-friendly**: [`/llms.txt`](https://ggrit.xyz/llms.txt) and [`/llms-full.txt`](https://ggrit.xyz/llms-full.txt), plus a Markdown version of each page (append `.md` to the URL, e.g. `/oscp.md`).

## Run locally

Requires Node.js and pnpm 10 (the version used in CI).

```sh
pnpm install
pnpm oscp:sync   # clone or update the OSCP vault into vendor/oscp
pnpm dev         # dev server at http://localhost:4321
```

```sh
pnpm build       # type-check and build into dist/
pnpm preview     # serve the production build
```

Site settings (title, links, contact, OSCP section order, GoatCounter code) are in `src/consts.ts`.

## Credits and license

Built on the [Duoism](https://github.com/Trevoewu/duoism) Astro theme by Trevor Wu, itself derived from [Twoism](https://github.com/esafev/twoism) by Vlad Esafev. Both are released under the MIT License, and the original copyright notices are kept in [LICENSE](./LICENSE). The bundled IBM Plex Mono font is under the SIL Open Font License 1.1 (`public/fonts/OFL.txt`).

The code is under the [MIT License](./LICENSE). The written content (notes and pages) is my own.
