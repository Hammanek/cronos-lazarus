# LAZARUS — čeština pro rozšíření

Three distinct Michroma layouts for a static community translation download page for **Cronos: Lazarus**: left-aligned minimalist, centered cinematic portal and split-screen signal. Built with React, Vite and Framer Motion. No runtime backend is required.

## Local preview

Requirements: Node.js with npm and system Chrome for browser tests.

```sh
npm install
npm run verify
npm run preview
```

Open `http://127.0.0.1:4173/`.

- **Tichá anomálie:** `http://127.0.0.1:4173/?motion=quiet`
- **Průchod portálem:** `http://127.0.0.1:4173/?motion=portal`
- **Signál:** `http://127.0.0.1:4173/?motion=signal`

The switcher changes both the final composition and Framer Motion entrance without resetting downloads. **Přehrát animaci znovu** replays the current variant without reloading or incrementing the counter. Reduced-motion preferences show the readable final composition immediately. The default build targets the total public GitHub PAK count; until an actual repository is configured it shows an unavailable statistic rather than a local substitute. Explicit local preview uses `VITE_PREVIEW_MODE=true` or `?demo=1`. The local counter is explicitly labelled as downloads in the current browser. It is not a public popularity metric.

## Production build

```sh
npm run build
```

`dist/` is the complete deployable static output. `base: './'` supports a GitHub project page, not only a root domain. All fonts and scenery are local.

Production needs a real GitHub repository and a published Release containing **`Cronos-Windows_P.pak`**. Copy `.env.example` to `.env`, supply the **actual owner and repository**, keep `VITE_PREVIEW_MODE=false`, rebuild and deploy `dist/`:

```dotenv
VITE_PREVIEW_MODE=false
VITE_GITHUB_OWNER=actual-owner
VITE_GITHUB_REPO=actual-repo
VITE_SITE_URL=https://actual-domain.example/actual-project/
```

The visible H2 names **Čeština pro Cronos: Lazarus**; the document title, useful Czech description, accessible content and Robots metadata target real search intent without keyword stuffing. `VITE_SITE_URL` must be the **actual public absolute page address**, including a project subpath. Only then does the build emit the canonical/Open Graph image URLs and `sitemap.xml`; robots.txt also receives its actual absolute Sitemap reference. Do not publish the fictitious test domain. These are technical/search-content foundations, not a promise of a particular Google position; indexing and live search performance require Search Console and a deployed site.

Do not commit a real `.env` or any credentials. They keep no client secrets here. Browser reads use the public endpoint `GET /repos/{owner}/{repo}/releases/latest` and include **only** the exact PAK asset's `download_count`. No GitHub Personal Access Token is used or should be embedded. An unconfigured repository, failed request, and missing or invalid package count show an unavailable state rather than pretending zero downloads.

At the user's request, the empty public repository [Hammanek/cronos-lazarus](https://github.com/Hammanek/cronos-lazarus) was created on 2026-12-13 through the authenticated GitHub CLI. Its empty state and public visibility were verified. **No source code, PAK, Release or website publication has been uploaded yet.** Those publication steps require separate explicit approval.

For this configured repository, `npm run build:production` uses `Hammanek/cronos-lazarus` and `https://hammanek.github.io/cronos-lazarus/`, unless explicitly overridden by the public Vite environment variables. The repository's `.github/workflows/deploy-pages.yml` verifies the app before uploading this same `dist/` to GitHub Pages.

The live PAK statistic is read from the exact asset in this repository's latest public Release. The localized package is provided both as a public release asset and a local fallback in `public/downloads/`; it is not regenerated during deployment.

## Verification

```sh
npm run verify
npm run test:browser
npm run verify:all
```

- Node tests cover canonical content, motion configurations, exact asset matching, invalid payloads, request-state transitions, corrupted storage and original PAK hashes.
- Playwright uses system Chrome. It checks all three motions at 1440, 390 and 320 px, real entrance animations, final reduced-motion states, actual local PAK download, persisted local count, denied-storage getter/method handling, Blob-trigger ordering, a 404 download, distinct settled layouts, replay, GitHub fixture/failure handlers and project-subpath assets.
- `npm run test:browser` makes an isolated test build with `VITE_GITHUB_OWNER=cronos-test`, `VITE_GITHUB_REPO=cronos-test-lazarus` and `VITE_PREVIEW_MODE=false`. Those values are fictitious and no real repository with that name is called. Intercepted fixture/failure responses validate the production branch. Tests never add unrelated documentation assets to the PAK download count.

The accepted PAK from the preserved current translation is byte-identical to `public/downloads/Cronos-Windows_P.pak`:

`ea3f19cf8db035694a57f364d766da030a2149530fee1fbfea85d33cbfdca92c`.

The source game and installed PAKs are outside this project and are not modified by the build. The original-game hash check is marked skipped when those user-workstation files are absent (for example in CI); package/manifest hash validation always runs. Neither game runtime nor DLC runtime was used as verification. Generation of the mock scene does not constitute official game artwork; final publication may replace it with an approved real screenshot.

## Structure

- `src/content.js`: canonical facts and simple installation copy.
- `src/siteConfig.js`: preview modes and owner/repo configuration.
- `src/downloads.js`: release URLs, exact asset counts and guarded local storage.
- `src/hooks/`: request state and local download checks.
- `src/components/`: accessible header, animated hero, download and installation.
- `src/motion/variants.js`: `quietFade`, `portalApproach`, `signalReveal`.
- `public/`: local PAK, compressed WebP, local fonts and upstream font OFL.

The app has no visible AI/model/token commentary and no `LOKALIZACE / DLC` eyebrow. Kubinx attribution is only in the lower installation section, not in the hero.

## Publication boundary

After reviewing the three final choices, provide the real GitHub owner, repository and Release inputs separately. Any push, remote creation, release or public deployment requires a fresh explicit approval. Do not present these local tests as a live GitHub load test, a public launch or a tested in-game translation.
