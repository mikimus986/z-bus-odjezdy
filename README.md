# Z-BUS – Odjezdy

Statický web pro GitHub Pages s odjezdovou tabulí a jízdními řády linek 34, 37, 47 a 73.

## Nasazení na GitHub
1. Vytvořte nový repozitář, například `z-bus-odjezdy`.
2. Nahrajte `index.html`, `style.css`, `script.js` a `departures.json` do kořenové složky.
3. V repozitáři otevřete **Settings → Pages**.
4. V části **Build and deployment** vyberte **Deploy from a branch**, větev `main` a složku `/ (root)`.
5. Uložte. Po zveřejnění se web otevře na adrese GitHub Pages daného repozitáře.

## Úprava jízdních řádů
Všechny linky, barvy, intervaly, první odjezdy a jízdní doby jsou v `departures.json`.
Interval se počítá od prvního odjezdu každého směru. Provozní okno 08:00–19:00 určuje poslední odjezd z výchozí konečné; spoje, které už vyjely, se zobrazí i při pozdějším průjezdu mezilehlou zastávkou.

Web počítá časy v mezilehlých zastávkách jako součet jízdních dob. Pobyt na zastávkách není zadán, proto se nepřičítá.

Na každé zastávce se zobrazí nejvýše 10 nejbližších budoucích odjezdů. Spoje, které na dané zastávce končí, se nezobrazují.
