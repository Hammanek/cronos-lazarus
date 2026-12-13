# Lazarus Pages — finální technický a vizuální záznam

**Nebylo publikováno. `GITHUB_PUBLICATION_NOT_RUN`. `GAME_RUNTIME_NOT_RUN`.**

## User-requested visual revision

The first preview used one final layout with only subtle motion differences. The user correctly rejected that comparison; a real browser probe confirmed the switches executed animations while their settled composition stayed visually the same. The approved 2026-12-13 revision is documented in `docs/superpowers/specs/2026-12-13-distinct-motion-designs-design.md`.

All three current choices retain the approved Michroma/dark Lazarus direction but have different final compositions:

1. **Tichá anomálie:** left-aligned title, restrained image and compact subtitle block. The title rises out of its mask.
2. **Průchod portálem:** much larger centered title and content, brighter central scene and a noticeable 1.26-to-1 spatial approach.
3. **Signál:** split-screen layout, contained landscape panel on the left, text on the right, technical borders and counters. The title reveals while entering from the right.

The preview switcher's **Přehrát animaci znovu** replays even the already-selected composition. Each title/image/line uses a motion-and-replay-specific key; the download hook is not remounted, and switching or replaying does not add a local download. The maximum motion configuration is 1.4 seconds; all are one-time transitions. Reduced-motion mode uses the readable final layout without animation. Mobile layouts stack and reflow rather than copy desktop positions.

Screenshot review at 1440/390/320 covers all three choices. Browser geometry checks explicitly distinguish centered portal and right-aligned signal and check the contained scene; test screenshots use the clearly documented **fictional API fixture count 137**, not a real repository measurement.

## Review fixes

Independent review of `b02b567` found two Important local-storage/download findings. They have been corrected, with failing-then-passing Node and browser tests:

- Reading the `window.localStorage` property itself is now protected. Missing, denied, malformed or throwing storage no longer crashes the page or click action. A successful real download with unavailable persistence displays **Lokální počet stažení nelze v tomto prohlížeči uložit**, not a fabricated zero/NaN. Corrupted but readable data still safely resets to zero.
- The Blob anchor must execute before a local download is persisted. A throwing trigger no longer leaves a phantom count. The click handler has error cleanup, and repeated busy clicks cannot launch unintended duplicate transfers.
- `unconfigured` now says the counter is unavailable, while temporary API failures retain the temporary wording.

No backend stores or invents unique visitors. Public production still reads only the exact PAK asset's `download_count` from the latest configured public GitHub Release without embedding a token.

## Evidence

The independent revision review confirmed the original fixes and visually distinct designs, but found one Important replay/remount boundary. `DownloadLink` now stays mounted: only the title, scenery and line have replay keys. A deferred browser request validates that replay retains busy/error state and cannot create a duplicate PAK transfer. The supplied-site image was downloaded by explicit request, then removed when the user reversed that decision; the original illustrative `lazarus-rift.webp` remains in use. The user's selected quiet mobile layout now uses natural document flow for `.hero__copy`/`.hero__facts`, rather than 316px bottom padding plus overlapping absolute facts, and permits further heading shrink at narrow/zoomed viewports.

Final requested SEO update: document title `Cronos: Lazarus čeština | Ke stažení`,, visible `Čeština pro Cronos: Lazarus`, plain Czech game description, index/follow, local image alt and Open/Twitter basics. Canonical, absolute social image and sitemap URLs are emitted only when a genuine `VITE_SITE_URL` is configured; a default build does not invent a domain. Public ranking/indexing remains untested and is not promised.

Follow-up at the user's reported desktop width (1494px, DPR 1.25) measured 109.765625px of inline heading glyphs beyond the title mask. Quiet's heading now sizes against its content box (container query) rather than viewport width; the failing-then-passing browser assertion includes actual inline bounds, not only the h1 box. The corrected title uses only **Cronos: Lazarus** (no “The New Dawn” in current UI/metadata). Default statistics now target total public GitHub PAK downloads and honestly show unavailable without real owner/repository, rather than implying a local browser count is global. A live total remains blocked on user-supplied repository information and a real Release.

Fresh complete gate after all changes: **37 Node tests + 18 Playwright tests PASS** via `npm run verify:all`. The selected default preview was rebuilt without a fabricated GitHub repository or site URL and served HTTP 200. The busy-link test forces a click on the explicitly busy control to distinguish application locking from Playwright actionability. Minor deferred items are limited to exceptional Blob resource cleanup and additional reduced-motion/rapid-replay coverage; no further Critical/Important issue was found in the independent revision review. Coverage includes three screenshot/layout families, actual Framer Motion starts/completions, replay identity, reduced motion before/after switching, exact asset count, API errors, unchanged counters on replay, actual PAK download/persistence, denied browser storage, original PAK hashes and project-subpath assets. Latest uncommitted-artifact review status is separate in `docs/test-report.json`; final independent review is requested on committed sources.

Vite deliberately reports that the relative `./fonts.css` public link resolves at runtime. Built output and browser requests verify the file, fonts, image, and local PAK both at root and under a project subpath.

The local illustrative scene remains 73,674 bytes with upstream/local font license material. The retained PAK is byte-identical to its preserved source: SHA-256 `ea3f19cf8db035694a57f364d766da030a2149530fee1fbfea85d33cbfdca92c`.

## Repository handoff after user authorization

The authenticated account is `Hammanek`. The user explicitly requested repository creation. Empty public `https://github.com/Hammanek/cronos-lazarus` was created through GitHub CLI and read back (`visibility: PUBLIC`, `isEmpty: true`). This is not source publication: no code, PAK or site was pushed, no Release exists and the total asset count remains unavailable until a separately approved Release/deployment is completed.

## Limits and handoff

- The public repository now exists and is explicitly empty, as documented above. No real Release exists yet. The test repository in browser fixtures remains fictitious and intercepted, so a genuine PAK download count is not proven.
- Permission/license questions about the original derived translation are not declared solved; attribution is retained without inventing an upstream license.
- The illustrative landscape is not official game artwork. Game and DLC runtime has not been launched.
- Browser acceptance targets system Chrome; other browser engines have not been tested.
- Final user choice remains open between the three demonstrably different options; no publication is performed.

Production configuration and deployment steps are in `README.md`. Real publication requires fresh user approval and actual release inputs.
