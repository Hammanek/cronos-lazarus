# Cronos: Lazarus — final static-page handoff

## Current selected presentation

The user's selected presentation is one **static** hero. The animation-preview panel, replay controls, Framer Motion runtime and all hero-motion components were removed at the user's explicit request. The selected composition keeps the original local Michroma fonts and `lazarus-rift.webp` artwork. It is not official game artwork, though the obsolete visible review note was removed as requested.

The old `148px var(--edge) 230px` hero padding and 880px maximum copy width no longer constrain the final hero. Its block fills the available width with a separate, smaller vertical padding and content-aware heading sizing. There are no image/title entrance animations to affect layout measurement. Mobile continues to place the description and recorded figures into natural document flow.

The only visible game name is **Cronos: Lazarus**. “The New Dawn” was removed from current UI and metadata. The browser title is `Cronos: Lazarus čeština | Ke stažení`; the readable subtitle, useful Czech description, social metadata and canonical/sitemap generation deliberately target real search intent without promising a Google position.

No separate hero runtime hides text for reduced-motion users. Chrome checks exercise normal and reduced-motion display at 1494, 1440, 447, 390, 320 and 223px, including actual inline glyph bounds (not only element bounds).

## Publication actually performed with explicit user authorization

- Repository: https://github.com/Hammanek/cronos-lazarus — public, with code on `main`. Remote commit matching was verified after the first push.
- Pages endpoint: https://hammanek.github.io/cronos-lazarus/ — HTTPS and generated absolute canonical, social image and sitemap URLs verified through public HTTP. `robots.txt` and `sitemap.xml` were also retrieved successfully.
- Release: https://github.com/Hammanek/cronos-lazarus/releases/tag/v1.0.0 — actual `Cronos-Windows_P.pak`, exactly 1,171,165 bytes.
- GitHub-provided asset digest: `sha256:ea3f19cf8db035694a57f364d766da030a2149530fee1fbfea85d33cbfdca92c`.
- The real public site's download link opened a real GitHub PAK download; the received file's SHA-256 was independently computed and matched the preserved package exactly.
- The first Pages workflow failed on a source-PNG path that existed only on the authoring workstation. It was diagnosed from the actual failed log and corrected without weakening validation of the deployed WebP. Run 49140585516 subsequently passed the CI build and Pages deployment: 39 Node tests at that revision, 38 passes plus one explicitly reported original-game-file skip, and 18 passing browser tests.
- The static revision passed local Node/browser gates and public workflow [49142880657](https://github.com/Hammanek/cronos-lazarus/actions/runs/49142880657): 36 Node tests in CI (35 passes, one explicit workstation-only game-file skip) and 11 passing browser tests.
- Final public Chrome acceptance passed at 2026-12-13T17:56:05.676Z: 1494px full content width (1366px details), no hero animations or preview controls, correct Czech title, no rejected image note, no glyph clipping, no mobile overflow, natural fact flow at 390px, and no browser/resource errors. The preview succeeded with the exact game names, without a PowerShell-literal encoding false-negative in the first ad-hoc comparator.
- Actual public UI and the public API both report **2** downloads of the exact PAK asset at final verification. This is a GitHub asset count, not unique people or installations. Real PAK download and SHA equality had been separately verified earlier.

## Download counting and measurement limits

Production displays the real `download_count` of the exact PAK asset from the public latest GitHub Release, using an anonymous `Accept: application/vnd.github+json` request and no embedded token. There is no locally invented “total” counter. An explicit `?demo=1` development-only mode is distinguished from public production and is never the default public statistic.

Immediately before the real browser download this public API returned 0. A bounded 30-second follow-up continued to return zero; a subsequent API read had `Cache-Control: public, max-age=60, s-maxage=60`. Do not interpret that single polling attempt as proof of live incrementing. GitHub documents asset-specific counts, not unique users, completed downloads or installed games. Independent empirical GitHub experiments also document that these statistics can be updated in a batch rather than instantly. A later positive API delta must be taken from the server, not asserted from local click state.

## Constraints retained

- No game file or original PAK has been modified. Local original-game hash checks run only when those source files exist; CI reports their absence explicitly rather than pretending to test them. The packaged artifact/manifest hash is always checked.
- `GAME_RUNTIME_NOT_RUN`: gameplay and DLC runtime behavior are outside this web verification.
- Source PNG comparisons run only when that authoring-only source exists; the WebP size and runtime dimensions are still verified in CI. Source game files were not added to the public repository.
- The local illustrative image and upstream font OFL are retained. No official-artwork ownership claim is made.
- Derivative translation licensing/permission is not declared solved; original attribution is kept without inventing a license.
- Actions request only `contents: read`, `pages: write`, `id-token: write`. No Personal Access Token is embedded in the site or build scripts. Existing GitHub action Node-runtime deprecation warnings do not negate the actual successful deployment but remain maintenance work.
- Google indexing/ranking, Search Console production metrics, cross-browser frame budgets, physical-device rendering and full WCAG/assistive-technology certification are not claimed.

## Outstanding minor maintenance notes

The exceptional DOM-trigger failure path in `triggerBlobDownload` could improve anchor/object-URL cleanup. This does not affect the proven count-before-trigger boundary. Any motion-specific coverage gaps from earlier designs are obsolete: the final hero has no animation runtime at all.
