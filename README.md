# Varun Purushotham

The default page is Workspace. Run these commands from the repository root to preview the production site.

    node build.mjs
    node verify.mjs
    python -m http.server 4318 --bind 127.0.0.1 --directory build

Cloudflare Pages uses the build directory. The production build excludes local design comparisons and experimental illustrations.

For the design review only, serve public on port 4317 and open /ideas.html or /compare.html.

The warm palette draws from the Mistral reference in https://github.com/voltagent/awesome-design-md. Inter and IBM Plex Mono are self-hosted with their licenses in public/fonts.

## Deploy to production

Publishing is manual. Pushes and merges do not deploy.

1. Open [Actions → Deploy website](https://github.com/varunp2k/varun-purushotham-website/actions/workflows/deploy.yml).
2. Choose **Run workflow**, select **master**, and click **Run workflow**.
3. Check the run for the build, upload and live verification results.

The workflow checks the production files and internal links, uploads `build/` to the existing Cloudflare Pages project `varun-purushotham`, then compares the [live homepage](https://www.varunpurushotham.com/) with the build. If only live verification fails, check the public site before retrying because the upload may already have succeeded.

GitHub's `production` environment is restricted to the `master` branch. It holds the `CLOUDFLARE_ACCOUNT_ID` variable and the `CLOUDFLARE_API_TOKEN` secret. To rotate the secret, replace it with a token that has **Cloudflare Pages → Edit** on the hosting account and run the workflow to verify access.
