# The Rundown Live

Športová webová aplikácia v **Next.js + TypeScript**, ktorá v reálnom čase zobrazuje dáta z API **[The Rundown](https://therundown.io/api)**.  
Používateľ si vie pozrieť live a nadchádzajúce zápasy podľa športu/ligy, detail konkrétneho zápasu a tímu (vrátane súpisky tam, kde ju API poskytuje), označovať zápasy ako obľúbené a pracovať s vlastným účtom (registrácia / prihlásenie).

---

## Demo / nasadená verzia


**Nasadená verzia Vercel:** https://rundown-client.vercel.app/

---

## Hlavné funkcie

### Prehľad zápasov (home page)

- Načíta live / nadchádzajúce zápasy z The Rundown API pre zvolený šport.
- Základné info v tabuľke:
  - názvy tímov (home/away)
  - dátum a čas zápasu v lokálnej zóne **Europe/Bratislava**
  - liga / súťaž
  - status zápasu (napr. LIVE, FINAL, SCHEDULED)
  - skóre
- **Filtrovanie podľa športu**:
  - horné „quick tabs“ (6 najpoužívanejších športov/líg – napr. NFL, NBA, MLB, NHL,…),
  - select/dropdown s možnosťou výberu športu/ligy.
- **Automatická obnova dát**:
  - dáta sa každých **15 sekúnd** automaticky refrešujú cez `SWR` (bez reloadu stránky),
  - čas poslednej automatickej aktualizácie je zobrazený na stránke pri tabuľke zápasov.

### Detail zápasu `/match/[id]`

- Detailová stránka pre konkrétny zápas:
  - názvy tímov, liga
  - dátum a čas v Europe/Bratislava
  - status zápasu (raw aj „pekne“ naformátovaný)
  - skóre home/away (ak je dostupné)
- Odkazy na detail tímu:
  - z detailu zápasu vedú linky na `/team/[id]` oboch tímov.

### Detail tímu `/team/[id]`

- Základné informácie o tíme:
  - názov, skratka, ID, rola domáci/hosťujúci
  - informácia o športe/lige, v ktorej tím hrá.
- **Súpiska (roster)** – ak je dostupná v API:
  - meno hráča
  - číslo dresu
  - pozícia
- **Nadchádzajúce / posledné zápasy tímu**:
  - zoznam zápasov, v ktorých sa daný tím vyskytuje,
  - názvy súperov a dátumy.
- **Raw JSON bloky**:
  - pre tím aj pre zápasy sa zobrazuje aj surový JSON.

### Obľúbené zápasy

- Každý zápas môže používateľ označiť hviezdičkou ako obľúbený.
- Počet obľúbených je zobrazený v karte „Obľúbené“.
- Ukladá sa do **localStorage** (per-device, per-browser), takže ostáva zachovaný aj po reloade.

### Registrácia a prihlásenie

- Jednoduchá **credentials** autentifikácia (email + heslo) cez **NextAuth**.
- Registrácia:
  - meno
  - email
  - heslo + potvrdenie hesla
  - obľúbená liga
  - checkbox na súhlas s podmienkami
  - validácie na FE (dĺžka hesla, formát emailu, zhoda hesiel, povinné polia…)
- Po úspešnej registrácii je používateľ presmerovaný na prihlásenie.
- Prihlásenie:
  - formulár email + heslo,
  - používa `next-auth` credentials provider.
- V hlavičke je dvojica tlačidiel **„Prihlásiť sa“** / **„Registrovať sa“**, ktoré vedú na `/login` a `/register`.

> Implementácia autentifikácie je určená pre demo / testovanie zadania. Nie je to produkčný bezpečnostný setup.

---

## Použité technológie

- **Next.js** (App Router, v16)
- **React** + **TypeScript**
- **TailwindCSS** – styling a layout
- **SWR** – klientsky fetching & auto-refresh dát z API
- **NextAuth** (credentials provider) – login / logout / session
- **The Rundown API** – športové dáta (events, sports, teams, players)

---

## Projektová štruktúra (zjednodušene)

```txt
app/
  page.tsx                 # hlavná stránka (server component)
  layout.tsx               # Root layout + header + Providers
  match/[id]/page.tsx      # detail zápasu
  team/[id]/page.tsx       # detail tímu
  login/page.tsx           # stránka s prihlasovacím formulárom
  register/page.tsx        # stránka s registračným formulárom
  api/
    events/route.ts        # API route: proxy na The Rundown events
    register/route.ts      # API route: registrácia používateľa
    auth/[...nextauth]/... # NextAuth config (credentials provider)

components/
  HomeClient.tsx           # klientská časť homepage (SWR, filter, karty, tabuľka)
  MatchTable.tsx           # tabuľka zápasov
  favorites/
    FavoritesContext.tsx   # context + logika obľúbených zápasov
  auth/
    AuthForm.tsx           # prihlasovací formulár
    RegisterForm.tsx       # registračný formulár
    LoginButton.tsx        # tlačidlá v hlavičke
  Providers.tsx            # globálne providery (SessionProvider, FavoritesProvider, SWR atď.)
  sportLabel.ts            # pomocné formátovanie názvov športov/líg

lib/
  rundown.ts               # komunikácia s The Rundown API (getSports, getEventsForSport, getTeamById, ...)
  users.ts                 # práca s používateľom (prihlásenie, registrácia)

types/
  rundown.ts               # TS typy (Sport, Event, Team, Score, MatchSummary, ...)


## Lokálne spustenie
 
1. git clone https://github.com/JozefDao/rundown-client.git
   cd rundown-client

2. npm install

3. V koreňovom priečinku projektu vytvor súbor .env.local a doplň:
    THERUNDOWN_API_KEY=3c773284bamsh2c917b9e5d10d72p131906jsn023755037167
    THERUNDOWN_API_HOST=therundown-therundown-v1.p.rapidapi.com
    RUNDOWN_API_BASE=https://therundown-therundown-v1.p.rapidapi.com
    AUTH_SECRET=cfb167b20a4141acc16ece0d5ac7894f4296c869056f13aafe1271a0e999d8b1
    NEXTAUTH_URL=http://localhost:3000

4. npm run dev

5. Otvor aplikáciu v prehliadači -- http://localhost:3000  


