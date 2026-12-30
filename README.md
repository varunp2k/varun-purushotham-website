# Varun Purushotham

The default page is Workspace. Run these commands from the repository root to preview the production site.

    node build.mjs
    node verify.mjs
    python -m http.server 4318 --bind 127.0.0.1 --directory build

Cloudflare Pages uses the build directory. The production build excludes local design comparisons and experimental illustrations.

For the design review only, serve public on port 4317 and open /ideas.html or /compare.html.

The warm palette draws from the Mistral reference in https://github.com/voltagent/awesome-design-md. Inter and IBM Plex Mono are self-hosted with their licenses in public/fonts.

## Deploy locally with Wrangler

Publishing is manual. GitHub pushes and merges do not deploy the site.

Use Node.js 24 and run these commands from the repository root. Check your local Cloudflare login with `npx wrangler@4.85.0 whoami`. If needed, sign in with `npx wrangler@4.85.0 login` and select the account that owns the Pages project. No deployment credentials are needed in GitHub.

From the version you want to publish, run the following in PowerShell 7 or Bash.

    node build.mjs && node verify.mjs && npx wrangler@4.85.0 pages deploy build --project-name varun-purushotham --branch master && node verify.mjs --live

This checks the production files and internal links, uploads `build/` to Cloudflare Pages, then checks both live addresses, the sitemap, the robots directive and the sharing image. The comparison accounts for Cloudflare’s email masking and analytics script. If only the last check fails, rerun `node verify.mjs --live` before uploading again.

## Search and sharing

The [www homepage](https://www.varunpurushotham.com/) is the canonical URL. Keep its public Google Search Console verification tag in `public/index.html` when updating the metadata. The sitemap lists only the homepage. Its sections use fragment links.

The 1200 × 630 preview in `public/share.png` uses the site's logo, fonts and desk illustration. Update it alongside any change to the name or job title. Cloudflare provides Web Analytics at the edge. No analytics credentials or tracking scripts are needed in this repository.
