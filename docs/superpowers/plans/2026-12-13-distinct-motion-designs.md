# Odlišné varianty Lazarus stránky — implementační plán

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native was already selected). Steps use checkbox tracking.

**Goal:** Předvést tři zjevně odlišné statické kompozice Michroma motivu se zřetelnými jednorázovými Framer Motion animacemi a ručním replay, bez změny stažení PAKu a herních souborů.

**Architecture:** Zachovat React komponenty a konfiguraci obsahu. `Hero` poskytne variantě společné rozhraní pro replay klíč, zatímco variantní CSS určí finální layout a `variants.js` identitu animace. Opravy storage oddělí získání prohlížečového úložiště, spuštění Blob downloadu a následnou persistenci.

**Tech Stack:** React, Vite, Framer Motion, existing CSS, Node test runner, Playwright/system Chrome.

**Spec:** `docs/superpowers/specs/2026-12-13-distinct-motion-designs-design.md`

## Globální omezení

- `quiet`, `portal`, `signal` zůstanou jedinými veřejnými varianty; všechny musí být vizuálně rozdílné i ve finálním stavu.
- PAK zůstane bajtově stejný, SHA-256 `ea3f19cf8db035694a57f364d766da030a2149530fee1fbfea85d33cbfdca92c`.
- Skutečné veřejné počítadlo pouze z PAK `download_count`; lokální demo explicitně pouze aktuální prohlížeč.
- Bez nekonečných animací, horizontálního přetékání, nových neověřených tvrzení a publikace.
- Omezení pohybu má bezpodmínečně čitelný konečný stav.

## Review Focus

- Odepřený getter/setter `localStorage`: stránka ani hlavní download nesmí spadnout, nesmí vzniknout falešná nula. Task 1, getter/setter, Blob trigger a klikací regrese.
- Stejná varianta a rychlé opakované klikání replay: musí se vytvořit nová animace a nesmí nabízet nekonečnou smyčku. Task 2 plus Task 3 browser měření.
- Rozdílné varianty po skončení: přepínač musí změnit konkrétní rozložení a scénu, ne jen pojmenování. Task 3 kontrola computed layout a vizuální snímky.
- Omezení pohybu: replay ani přepnutí nesmí spustit pohyb. Task 3 reduced-motion test replay.
- Stahování a veřejná konfigurace při změně UI: žádná změna URL, počtu ani PAKu. Task 3 existující i nové testy a hash gate.

---

### Task 1: Opravit lokální download a nedostupné úložiště

**Files:**
- Modify: `src/downloads.js`, `src/hooks/localDownload.js`, `src/hooks/useDownloadCount.js`, `src/components/DownloadLink.jsx`, `src/components/DownloadCounter.jsx`.
- Test: `tests/downloads.test.js`, `tests/download-state.test.js`, `tests/browser/site.spec.js`.

**Interfaces:**
- Produces: bezpečný default storage uvnitř guarded funkcí; `startLocalDownload` spustí Blob před persistencí. Lokální counter umí konečný nedostupný stav místo `0`.
- Consumes: existující `startLocalDownload({ event, url, storage, documentObject })` a `readLocalCount`/`writeLocalCount` zachovat tam, kde nevyžaduje bezpečnostní změnu.

- [ ] **Step 1:** Přidat padající testy pro házející `globalThis.localStorage`/`window.localStorage` getter při renderu i kliknutí, výjimku triggeru Blob bez navýšení, odepřený setter po úspěšném stažení bez nulového nebo `NaN` stavu.
- [ ] **Step 2:** Spustit cílené Node testy: musí reprodukovat recenzní nálezy před změnou produkčního kódu.
- [ ] **Step 3:** Přesunout získání storage do `try`, zůstat při pádu v lokálním dostupném režimu s označením, že počet nelze uložit. Blob trigger volat před zápisem a click handler ukončit pomocí `catch/finally`; `unconfigured` statistiku neutrálně odlišit od dočasného API výpadku.
- [ ] **Step 4:** Spustit cílené testy a celý `npm test`; očekávat všechny PASS. Nespouštět hru.

### Task 2: Tři konečné vizuální kompozice a replay

**Files:**
- Modify: `src/components/Hero.jsx`, `src/components/PreviewSwitcher.jsx`, `src/motion/variants.js`, `src/styles.css`.
- Modify: `src/content.js` pouze pro přesné přepínačové/replay texty.
- Test: `tests/content.test.js`, `tests/motion.test.js`.

**Interfaces:**
- Produces: `PreviewSwitcher({ selected, onSelect, onReplay })`; `Hero({ motionMode, replayKey })`; `MOTION_VARIANTS` zachovává klíče `quietFade`, `portalApproach`, `signalReveal`.
- Consumes: beze změny `SITE_CONFIG`, stažení a počítadlo.
- [ ] **Step 1:** Přidat padající Node test, že replay má přesný český label a všechny tři kompozice mají evidované odlišné koncové layout kontexty; akceptace nebude používat pouze různé barevné třídy nebo test samotných zdrojových textů.
- [ ] **Step 2:** Spustit cílené testy a zaznamenat RED.
- [ ] **Step 3:** Vytvořit `quiet`: titulek vlevo/standardní blok, `portal`: centrovaný nadpis s výrazně dominantní scénou a centrovanými informacemi, `signal`: stranový technický layout s oddělenými obrazovými/linkovými vrstvami. Každá dokumentovatelná vlastnost má skutečný CSS rozdíl. Zvýšit čitelnost prvotní animace, zachovat maximální sekvenci 1,5 sekundy.
- [ ] **Step 4:** Přidat `replayKey` spojený s motion key a samostatné replay tlačítko. Stejné tlačítko nesmí resetovat počet, scrolovat ani přepisovat URL kromě zvoleného motion. U active varianta znovu spustit animaci stejného režimu.
- [ ] **Step 5:** Spustit `npm test` a projít všechny layouty proti specifikaci, včetně 320/390 a footer/content flow.

### Task 3: Prohlížečová akceptace, nezávislá recenze a předání

**Files:**
- Modify: `tests/browser/site.spec.js`, `docs/final-review.md`, `docs/test-report.json`, `README.md`, `.superpowers/sdd/2026-12-13-cronos-lazarus-page/progress.md`.
- Preserve: selected screenshots and the PAK/fonts.

- [ ] **Step 1:** Rozšířit původní tři variant/responzivní testy o computed rozdíly finálního layoutu, replay na stejné variantě, reduced-motion po replay a minimálně jedno výslovné odepření storage v skutečném prohlížeči.
- [ ] **Step 2:** Spustit nové testy před prod úpravou tam, kde trajektorie chybí, poté ověřit GREEN v pořadí implementace.
- [ ] **Step 3:** Spustit `npm run verify:all`, pořídit nové snímky všech tří motivů v normal/reduced a desktop/320/390 režimu. Uložit pouze skutečně naměřené výsledky a konečný počet testů do reportu.
- [ ] **Step 4:** Nezávislý fresh-context reviewer zkontroluje rozsah base `b02b567` a nový HEAD, včetně předchozích dvou Important nálezů a skutečné viditelné odlišnosti. Vyřešit Critical/Important před předáním.
- [ ] **Step 5:** Dočasně sestavit čitelný default preview (`VITE_PREVIEW_MODE` podle dosavadní configurace), spustit `npm run preview -- --host 127.0.0.1` a ověřit HTTP 200 tří skutečných odkazů bez testovacího fiktivního repozitáře. Předat tři odkazy a doporučení varianty bez automatického výběru za uživatele. Uvést `GITHUB_PUBLICATION_NOT_RUN`, `GAME_RUNTIME_NOT_RUN`.
