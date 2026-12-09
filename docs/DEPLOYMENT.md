# Deployment (GitHub Pages)

The site is fully static. `vite.config.ts` uses `base: './'` and the app uses `HashRouter`, so it works on `https://<user>.github.io/<repo>/` and on a custom domain, and refreshing a deep link never 404s.

## One-time setup

1. Create a GitHub repository and push this project to the `main` branch.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. The workflow `.github/workflows/deploy.yml` runs `npm ci`, `npm run typecheck`, `npm test`, `npm run build` and publishes `dist/`.

The workflow can also be started manually (`workflow_dispatch`).

## Manual build

```bash
npm ci
npm run build
npm run preview     # serves dist/ locally
```

`npm run build` first runs `scripts/copy-runtimes.mjs`, copying Pyodide (about 10 MB of WebAssembly + standard library) and the sql.js wasm into `public/`, which Vite copies into `dist/`. GitHub Pages serves `.wasm` files as `application/wasm`; if you host elsewhere, make sure `.wasm` has that MIME type.

## Notes

- Pyodide loads the first time a student runs Python, then the browser caches it.
- No environment variables or secrets are needed.
- Custom domain: add a `CNAME` file to `public/` and configure DNS as described by GitHub.
