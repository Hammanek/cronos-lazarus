# Tři odlišné varianty Lazarus stránky

## Záměr

Uživatel shlédl původní tři odkazy a označil je za stejné s neviditelnou animací. Prohlížečová sonda 2026-12-13 potvrdila, že přepnutí spustí Framer Motion, ale všechny varianty sdílely stejné rozložení a skončily ve stejném stavu. Původní předvedení proto nesloužilo výběru.

## Schválený přístup

Zachovat zvolený temný filmový motiv a písmo Michroma, ale vytvořit tři zjevně odlišné kompozice:

- **Tichá anomálie:** minimalistické asymetrické rozložení, velký titulek vlevo a dostatek prázdného prostoru.
- **Průchod portálem:** centrovaný velký titulek, scéna s výrazným středovým prostorovým nájezdem a koncentrovanou kompozicí.
- **Signál:** technická asymetrická kompozice, výrazné linky, oddělená typografie a postupné odhalování prvků.

Každá varianta musí být rozeznatelná ze snímku po skončení animace, nikoli jen z první sekundy. Přepínač zachová stávající obsah, stahování a počítadlo. Samostatné tlačítko **Přehrát animaci znovu** spustí kompozici i bez přepnutí varianty; opakování nepřepočítá stažení.

## Alternativy

- Pouze zvýraznit animace v nezměněném layoutu: menší práce, ale neřeší hlavní námitku identického vzhledu. Odmítnuto.
- Tři zcela nové vizuální styly včetně fontů a barev: silnější rozlišení, ale ruší dříve vybraný Michroma motiv. Odmítnuto.
- Zachovat motiv a změnit layout, scénu a kompozici: zvoleno uživatelem 2026-12-13.

## Podmínky

- PAK, jeho známý SHA-256, instalace a herní soubory se nemění.
- Viditelný obsah nepřidává zakázané zmínky, nové neověřené fakty ani Kubinx do hero.
- Animace jsou jednorázové, mají zřetelný začátek i konec a netrémování; systémové omezení pohybu zobrazí okamžitě konečný stav.
- Mobil 320/390 px nemá horizontální přetékání, přepínač i replay je ovladatelný dotykem a nezakrývá obsah.
- Bez JavaScriptových nekonečných smyček a animačního posunu layoutu. Použít transform/opacity/clip.
- GitHub statistika zůstane oddělená od lokálních demo spuštění.

## Související opravy

Nezávislá recenze `b02b567` našla dvě důležité lokální hranice: přístup k property `localStorage` musí být uvnitř ošetřeného kódu a počet se smí zapsat až po úspěšném spuštění Blob downloadu. Odepřená persistence nesmí po úspěšném stažení tvrdit nulu. Opravit je spolu s přepracovanou ukázkou a doplnit browser regrese.

## Ověření a hranice

Pro každou variantu pořídit desktop a mobilní snímky v konečném stavu, ověřit vizuálně rozdílné layouty, spuštění animace přepnutím i replay a reduced-motion konečný stav. Zopakovat všechny testy a PAK hashe. Nepublikovat. `GITHUB_PUBLICATION_NOT_RUN` a `GAME_RUNTIME_NOT_RUN` zůstávají platné.
