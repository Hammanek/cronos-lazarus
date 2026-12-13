# Cronos Lazarus Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build three Michroma-based, animated static website variants for downloading the community Czech localization of Cronos: The New Dawn / Lazarus, with an honest downloadable PAK counter and a production GitHub Releases counter path.

**Architecture:** One React component tree and one design system serve three Framer Motion variants selected by a preview switcher and `?motion=quiet|portal|signal`. A small typed-by-contract JavaScript download service isolates local-demo storage from GitHub's public Releases API. Vite emits relative-path static output for GitHub Pages; no server or runtime secrets are required.

**Tech Stack:** JavaScript (ES modules), React, Vite, Framer Motion (`motion` package), Node's built-in test runner, Playwright with system Chrome, local WOFF2 assets, WebP.

**Spec:** `C:\Users\Jirka\AppData\Local\Temp\opencode\Cronos-github-visuals\final-build-design.md` (user-approved 2026-12-13).

Project root: `C:\Users\Jirka\AppData\Local\Temp\opencode\Cronos-Lazarus-Page`. This is a new project outside the game. No existing repository is assumed; initialize local Git inside this root during Task 1 if Git is available, but never initialize or commit the parent game directory. Use existing configured Git identity; do not create a GitHub remote or publish without separate user details and approval.

## Global Constraints

- Hero uses Michroma, `LAZARUS`, `Čeština pro rozšíření`, one main download action, and exactly the recorded facts `239`, `672`, `1 902`.
- Visible site text must not contain AI, Kimi, token-accounting copy or `LOKALIZACE / DLC`. Kubinx 1.2 may appear only in lower attribution, not hero.
- All three motion variants run once, use Framer Motion, respect `prefers-reduced-motion`, and leave controls readable at rest.
- Static GitHub Pages output uses relative asset URLs. No backend is built. The page must work without external CDNs.
- The source game, its PAKs, original mockups, source images and source fonts remain unmodified. Work only within the new project root and the approved companion directory.
- The demo's local count refers only to actual local PAK download starts in the current browser; never present it as a public/global count.
- Public mode reads only the configured PAK asset's `download_count` from `GET /repos/{owner}/{repo}/releases/latest` without an auth token. Unconfigured, offline, invalid or failed API responses show an unavailable state, not zero.
- No remote repository, release, deployment, publication, or GitHub identity is invented.

## Review Focus

- Malformed or malicious GitHub/config payloads: do not throw during render or attribute downloads to an incorrect asset. Task 2 tests malformed type, duplicate asset names, non-numeric/negative/oversized counts and exact asset-name matching.
- A stale or failed GitHub request after switching modes: must not overwrite the current state or increment downloads. Task 3 tests request cancellation and the unconfigured path.
- A malformed localStorage value or blocked storage: counter falls back safely and never yields `NaN` or an unavailable download action. Task 2 and Task 6 test this.
- Motion on small screens and with reduced motion: animation must not hide the title forever, clip the name, create horizontal overflow or steal scrolling. Tasks 4–6 test computed opacity, bounds, reset styles and reduced-motion screenshots.
- Incomplete production metadata: never fabricate a GitHub owner, release ID, public count or completed download. Tasks 2, 3, 6 and 7 verify the unconfigured and API-failure paths and the only-known-package boundary.
- Image/font availability and relative project-page hosting: verify every request locally and under a subpath, not only root `/`. Tasks 5–6 cover this with built output and relative URLs.

---

### Task 1: Tested project scaffold and canonical content

**Files:**
- Create: `package.json`, `package-lock.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/content.js`, `src/siteConfig.js`
- Create: `tests/config.test.js`
- Modify after `npm init` only if manually created first: nothing else

**Interfaces:**
- Produces: `CONTENT` with `title`, `subtitle`, three factual pairs, and three installation steps; `PREVIEW_MODES = ['quiet','portal','signal']`; `SITE_CONFIG` with `pakAssetName: 'Cronos-Windows_P.pak'`, `preview: true`, blank GitHub strings unless real values are supplied later.
- Vite config uses `base: './'`; development and preview bind `127.0.0.1`. Browser test default port is 4173.

- [ ] **Step 1: Write failing configuration/content tests.** Assert the three variants and exact facts, unsupported motion fallback to `quiet`, empty GitHub defaults, required PAK filename, no uppercase alternative modes, and a clear local-only label rather than a global claim. Run before implementation and observe module-not-found.

- [ ] **Step 2: Initialize npm, Git if available, React/Vite and scripts.** Use `npm install react react-dom motion` and `npm install -D vite @vitejs/plugin-react @playwright/test`. Scripts: `dev`, `build`, `preview --host 127.0.0.1 --port 4173 --strictPort`, `test` = `node --test tests/*.test.js`, and `test:browser` = `playwright test`. Do not add a backend.

- [ ] **Step 3: Create canonical content and configuration modules.** Include basis `Kubinx 1.2` only in lower attribution. Provide `normalizeMotion(value)`; default `preview: true` when `VITE_PREVIEW_MODE` is not explicitly `false`; `SITE_CONFIG.github = { owner: '', repo: '' }` unless legitimate build-time values later exist. Blank credentials must never be treated as a repository.

- [ ] **Step 4: Verify scaffold and tests.**

Run: `npm test && npm run build`
Expected: configuration tests pass; Vite produces `dist/` with no unresolved source files and no build errors.

- [ ] **Step 5: Inspect and optionally commit local deliverable.** Show created file list and `git status` if initialized. Commit only this new project's scaffold, not game files.

### Task 2: Robust download-count and public-release services

**Files:**
- Create: `src/downloads.js`
- Test: `tests/downloads.test.js`

**Interfaces:**
- Consumes: `SITE_CONFIG` from Task 1.
- Produces: `releaseUrl({ owner, repo, assetName })`, `assetDownloads(payload, assetName)`, `fetchGithubDownloads(config, fetcher = fetch)`, `readLocalCount(storage, key)`, `incrementLocalCount(storage, key)`, plus documented result objects `{status: 'ready'|'loading'|'success'|'unconfigured'|'unavailable', count: number|null }`.

- [ ] **Step 1: Write failing service tests.** Include `assetDownloads({assets:[{name:pkg,download_count:137}]},pkg) === 137`; exact asset matching; successful `/repos/owner/repo/releases/latest`; return unobtrusive state with `137`; missing owner/repo; 404, 403, malformed JSON, duplicate PAK asset names, missing asset, strings instead of numeric counts, negatives, fractional counts and unsafe integers; storage junk, negative values, and throwing storage access.

- [ ] **Step 2: Run service tests.** Expected: FAIL because `src/downloads.js` and its exported functions do not yet exist.

- [ ] **Step 3: Implement the pure service.** `fetchGithubDownloads` skips the network for incomplete config and converts supported exceptions to `{status:'unavailable',count:null}`. `assetName` must match an asset exactly, one time, and have a finite non-negative safe integer. Do not loosen unknown payload handling. Local storage uses a separate versioned `cronos-cz-demo-downloads-v1` key, so migrating to real release values cannot accidentally relabel old demo clicks as global downloads.

- [ ] **Step 4: Verify robustness and use-after-free basics.**

Run: `npm test`
Expected: all service tests pass, including invalid inputs and storage exceptions. Inspect that no endpoint can accept arbitrary public owner/repo values from query parameters.

- [ ] **Step 5: Locally review and optionally commit the service.**

### Task 3: React download workflow and testable state handling

**Files:**
- Create: `src/hooks/useDownloadCount.js`, `src/components/DownloadCounter.jsx`, `src/components/DownloadLink.jsx`
- Test: `tests/download-state.test.js`

**Interfaces:**
- Consumes: service functions from Task 2.
- Produces: `useDownloadCount(config, {fetcher})` returning `{status,count,isDemo}`; counter `label` unequivocally names local-browser mode; `onDownload` updates only after the local PAK response succeeds, not anchor navigation to installation, missing files or unconfigured targets.

- [ ] **Step 1: Write failing state tests.** Test ready→loading→success, failure fallback, old Promise resolution after cleanup/mode change, unconfigured API never fetching, and local storage increments only on a normal unmodified primary-button download click. Modified-click/open-new-tab and unsupported targets do not count a completed browser download.

- [ ] **Step 2: Verify tests fail on missing state functionality.**

- [ ] **Step 3: Implement tiny explicit state machine and hooks.** Use one fetch per genuine production mount, `AbortController` on cleanup, and ignore stale outcomes. Do not poll the API continuously. `?demo=1` selects the explicitly labelled local preview; normal production rendering is unaffected by arbitrary repository input. For local download, prevent the default only for an ordinary primary click, fetch the local PAK with an injectable fetcher, inspect `response.ok`, and only then increment local storage and trigger the browser download from the received Blob. A 404, blocked fetch or other failure displays an unavailable state and leaves the counter unchanged.

- [ ] **Step 4: Verify hook/state tests.** `npm test` must pass. `.test.js` code may use a simple fake hook harness; avoid adding a second UI framework solely for tests.

- [ ] **Step 5: Locally review and optionally commit the workflow.**

### Task 4: Shared responsive Michroma page and three Framer Motion compositions

**Files:**
- Create: `src/App.jsx`, `src/components/Hero.jsx`, `src/components/Installation.jsx`, `src/components/PreviewSwitcher.jsx`
- Create: `src/motion/variants.js`, `src/styles.css`
- Create: `tests/motion.test.js`

**Interfaces:**
- Consumes: canonical copy from Task 1 and React download components from Task 3.
- Produces: `MOTION_VARIANTS.quiet|portal|signal` with Framer Motion variant objects and named compositions `quietFade`, `portalApproach`, `signalReveal`; `MOTION_DURATIONS` under 1.5 seconds per entrance, with short stagger and transform/opacity-first animation.

- [ ] **Step 1: Write failing motion/data tests.** Assert exactly three names, no missing variants, no forever-repeated transition (`repeat === Infinity` or absent pause requirement), durations no longer than 1.5s for ordinary entrance effects, and every transition having an explicit reduced-motion path. Code must not contain `setInterval`.

- [ ] **Step 2: Implement Framer Motion compositions.** `quiet`: large title rises inside a line mask as image settles from 1.025 to 1; `portal`: title and image approach slightly using scale and opacity; `signal`: title reveal plus one-time line clip/scale sweep. Ensure no blocking preloader and `MotionConfig reducedMotion="user"` supplies an immediate final state. Background scenery remains whole and does not depend on WebGL.

- [ ] **Step 3: Implement global layout.** Keep the selected dark scene, absolute-style header, one H1 and one download action, factual row `239 / 672 / 1 902`, and three short install steps. Header and hero omit Kubinx and the banned eyebrow/AI phrases. Use component-scoped semantic elements and no arbitrary meta-controls-as-placeholders.

- [ ] **Step 4: Implement preview switching.** `PreviewSwitcher` sets a valid motion id and updates `?motion=` without reloading. Switching resets only animation presentation, not local counts. Direct invalid input silently gets `quiet`. Preview controls must remain usable on touch and keyboard.

- [ ] **Step 5: Verify motion unit coverage.**

Run: `npm test && npm run build`
Expected: all unit tests pass and build includes Framer Motion; no permanent infinite animation is registered.

- [ ] **Step 6: Locally review and optionally commit the common app and motion system.**

### Task 5: Verified local assets and mobile/desktop rendering

**Files:**
- Create: `public/media/lazarus-rift.webp`, `public/fonts/Michroma/*`, `public/downloads/Cronos-Windows_P.pak`, `public/downloads/manifest.json`
- Source read-only: `D:\Games\Cronos The New Dawn Lazarus\CZ-Lazarus-reconstruction\input\current-P-before-comparison.pak`
- Source read-only assets: `C:\Users\Jirka\AppData\Local\Temp\opencode\Cronos-github-visuals\.superpowers\brainstorm\824-1797172438\content\lazarus-return-clean-local.png`, `font-michroma-400.woff2`, `font-michroma-400-latin.woff2`, and matching upstream OFL license
- Test: `tests/assets.test.js`

**Interfaces:**
- Produces: relative `media/lazarus-rift.webp`, `fonts/Michroma/...`, `downloads/Cronos-Windows_P.pak` URLs used by the current UI, plus hashes and font license text.

- [ ] **Step 1: Write failing asset tests.** Assertions: local generated WebP exists and is substantially smaller than the 3.1MB source image; local font files exist with an OFL license; PAK SHA-256 is exactly `ea3f19cf8db035694a57f364d766da030a2149530fee1fbfea85d33cbfdca92c`; manifest lists that exact source hash/destination; every referenced local asset exists. No installed game file is modified.

- [ ] **Step 2: Copy and optimize legitimate assets.** Copy only the explicitly provided original generated scene and local font files. Font licensing: retrieve the matching upstream OFL file where reachable, never invent a font author. Convert original scene without stretching to WebP at a practical quality/resolution. Copy the preserved PAK, never rename its asset semantics or repack it; recompute the copied file's hash independently. Main game PAK must retain its own previously established hash.

- [ ] **Step 3: Inspect rendering in browser at 1440×900 and 390×844.** All three motion variants, without font substitutions, clipped text or horizontal scrolling. Adjust image `object-position` and typography before adding more visible copy. Ensure image darkening never makes controls/facts unreadable.

- [ ] **Step 4: Run asset tests and build.** `npm test && npm run build`; inspect that `dist` contains the actual PAK, WOFF2, WebP and relative references.

- [ ] **Step 5: Locally review and optionally commit assets and layout.**

### Task 6: Browser acceptance tests for animation, downloads and GitHub failures

**Files:**
- Create: `playwright.config.js`, `tests/browser/site.spec.js`
- Create: `tests/browser/fixtures/github-latest.json`

**Interfaces:**
- Uses the running static Vite preview on `127.0.0.1:4173`; system Chrome via channel, not an additional downloaded browser.

- [ ] **Step 1: Add browser tests before calling any feature finished.** Use `webServer` to launch preview after the existing `dist` build. Set `VITE_GITHUB_OWNER` and `VITE_GITHUB_REPO` only as clearly fictitious `cronos-test` fixtures for this test build and intercept `https://api.github.com/repos/cronos-test/cronos-test-lazarus/releases/latest` with the fixture. Never send tests to arbitrary real repositories.

- [ ] **Step 2: Test all variants.** Each displays LAZARUS and all three facts, no forbidden text, valid installation anchors, correct font family and local assets, no horizontal overflow at 1440 and 390. Save desktop/mobile screenshots. Verify 320px as well for controls and long PAK paths.

- [ ] **Step 3: Verify reduced motion and entrance states.** Emulate reduced motion and compare visible stable state for each variant; title/facts/button remain opaque and in bounds. In normal motion, inspect the visible motion change with a short recording if helpful, but never infer functionality from screenshots alone.

- [ ] **Step 4: Verify counters.** Public fixture returns actual PAK `137` (other assets must not be added); UI shows 137 only after intercepted success. Bad 404 and malformed JSON produce unavailable, not zero. `?demo=1` successfully downloads the available local PAK and increments only the explicitly local counter once per real primary click; a blocked or 404 local download does not claim success. Fresh test contexts prevent cross-test storage leakage.

- [ ] **Step 5: Verify project-subpath behavior.** Serve `dist` beneath a representative project subpath or inspect browser-requested relative URLs through that path; fonts, image and PAK must not route to nonexistent host-root paths.

- [ ] **Step 6: Run the full gate and inspect output.**

Run: `npm test && npm run build && npm run test:browser`
Expected: unit tests pass, production build succeeds, all browser tests pass at desktop/mobile, screenshot/artefact list verified. Add screenshots to the new project's review artefacts only.

- [ ] **Step 7: Fix and rerun until evidence passes.** Any wrong fact, accidental public/global demo count, missing asset, stale API response or inaccessible reduced-motion state is a blocker, not a warning.

### Task 7: Final design comparison and handoff, without publication

**Files:**
- Create: `README.md`, `docs/final-review.md`, `docs/test-report.json`
- Preserve: selected desktop/mobile screenshots and browser traces if needed
- Keep unmodified: both game PAKs and the companion directories

- [ ] **Step 1: Inspect all three final variants in the actual browser.** Independently compare layout, hierarchy, readability, image, animation purpose and mobile behavior. Record differences and select one recommendation; do not silently select on user’s behalf.

- [ ] **Step 2: Document exact handoff and production configuration.** Explain preview switching, static `dist` output, actual package sha, tests, no runtime backend, how real GitHub PAK count uses latest Release, and the need for user-supplied owner/repo/release. Describe download file boundaries and report any limitations (no live GitHub repo tested, no runtime game/DLC test). Do not put forbidden visible text in the user-facing app while writing docs.

- [ ] **Step 3: Rerun fresh final verification.** Read actual return codes and final console results. Revalidate the actual local PAK against the preserved backup, the unchanged current installed PAK hash, build output and all counts. Any previously passing snapshot must be rerun after final changes. Include `GITHUB_PUBLICATION_NOT_RUN` and `GAME_RUNTIME_NOT_RUN` in the test report.

- [ ] **Step 4: Present the three final low-friction comparison links.** State proof and remaining GitHub inputs plainly. No publish/release/deploy or subsequent style scope expansion without the user's next decision.

- [ ] **Step 5: If local Git was initialized, inspect status and review the new project as a whole before optional local commit.**
