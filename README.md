# Varun Purushotham

The default page is Workspace. Run these commands from the repository root to preview the production site.

    node build.mjs
    python -m http.server 4318 --bind 127.0.0.1 --directory build

Cloudflare Pages uses the build directory. The production build excludes local design comparisons and experimental illustrations.

For the design review only, serve public on port 4317 and open /ideas.html or /compare.html.

The warm palette draws from the Mistral reference in https://github.com/voltagent/awesome-design-md. Inter and IBM Plex Mono are self-hosted with their licenses in public/fonts.

Live site: https://varun-purushotham.pages.dev/

Production uses direct upload. Rebuild before deploying.

    node build.mjs
    npx wrangler@4.85.0 pages deploy build --project-name varun-purushotham --branch master
