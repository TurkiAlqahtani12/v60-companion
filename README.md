# V60 Companion · رفيق المقطّرة

A calm, bilingual (English / العربية) companion for brewing pour-over coffee with a Hario V60. It runs in the browser on a phone or a laptop, installs as an app, works offline and keeps everything on your device. There is no account and no server.

## What it does

- **Brew setup.** Pick a recipe, then set the coffee, ratio and water: change any one and the others follow. Set cups, roast level, grind (a visual scale from *extra fine* to *coarse sea salt*), water temperature, the bean and the water you are using. A "recommended starting point" card suggests temperature, ratio and grind for the recipe and roast, and explains why.
- **Recipes.** James Hoffmann’s *Ultimate V60* and *Better 1-Cup V60*, Tetsu Kasuya’s *4:6 method* (with its sweetness and strength choices), Scott Rao’s V60 method, Hario’s official recipe as the simple everyday one, and two from Saudi Arabia’s Qava Academy: a 1:15 hot V60 and a Japanese-style **iced V60** brewed onto ice. Each recipe is credited to its author and linked to the original source (see [SOURCES.md](SOURCES.md)). You can copy any recipe and edit it, or write your own.
- **Guided brew mode.** Full screen, large numbers and large buttons for one-handed use. It covers the prep checklist (rinse, tare), then the bloom, pours with **cumulative scale targets**, stir and swirl cues, and drawdown against a target time. A countdown shows the next step, with a soft tick 3 s before each change and a chime plus vibration on it (both can be turned off). The screen stays awake. You can pause, resume, skip and restart. Keyboard: <kbd>Space</kbd> pauses, arrow keys move between steps, <kbd>Esc</kbd> leaves.
- **Taste & tuning.** A troubleshooter for *sour, bitter, weak, strong, astringent, flat, fast drawdown, slow drawdown*: what is going on and what to change, one thing at a time. A cause-and-effect explorer moves your cup on a brewing control chart as you change grind, temperature, ratio and agitation. After each brew, your rating and taste tags lead straight to the right advice.
- **Library.** Origins (including Saudi Jazan / Khawlani coffee), processing methods and roast levels, each with brewing notes and starting parameters you can apply in one tap. Your own beans record roaster, origin, process, roast date, price in SAR and notes. Each bean shows days since roast and a *resting / peak / fading* hint. Roaster names autocomplete from the roasters you have already entered.
- **Roaster recipes.** In Library → Roasters: 123 V60 recipes (hot and iced) for 97 beans from 20 Saudi roasters, as printed on their product pages at [Modern Supply](https://modernsupply.com.sa/) and [Roasting House](https://roastinghouse.sa/). Search, brew one directly, or add the bean to your own list with its recipe attached. Any bean of yours can have a recipe, and *Brew now* uses it.
- **Water.** TDS, hardness and bicarbonate explained simply; published label values for Saudi bottled waters with sources; a "check your bottle" calculator against the SCA water standard.
- **Journal.** Every brew is saved with recipe, dose, ratio, grind, temperature, water, total time, rating, taste tags and notes. You can filter by bean, sort by best rated and use one-tap **Brew again**. Stats cover your favourite recipe, most-brewed bean, average rating over time and average cost per cup in SAR. Hijri dates are optional. Charts show brews per week, rating over time, what you brew most, and coffee spend per month in SAR. Tap or hover for exact values, or open any chart as a table; the bean filter above them narrows every number and chart.

## Use it

Open the live site on your phone, then:

- **iPhone (Safari):** Share → *Add to Home Screen*.
- **Android (Chrome):** menu → *Install app*, or use the *Install* button in Settings.

After the first visit it works without a connection.

## Back up and move your data

Everything is stored in your browser's local storage on that device. To keep it safe or move it to another device:

1. **Settings → Export data** downloads a `v60-companion-YYYY-MM-DD.json` file.
2. On the other device, **Settings → Import data** and pick the file. Choose **Merge** to add it to what is already there (imported items win on clashes), or **Replace** to start from the file.

Clearing your browser's site data erases the app's data, so export first.

## Run it locally

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build to dist/
npm run preview    # serve the built app
npm run contrast   # check the colour palette against WCAG AA
npm test           # unit tests
npm run test:e2e   # browser tests
```

**Tests.** The unit tests (`tests/unit`, Vitest) check the maths: water, ice and scaled pour targets for every built-in recipe at many doses, the Kasuya 4:6 pours, recommendations, freshness, and every one of the 123 roaster recipes (numbers kept as printed, a timer that runs in order, pours that end on the water). They also check saving, backup and import. The browser tests (`tests/e2e`, Playwright) use the built app on a phone and a laptop screen: a full guided brew with a fake clock, the iced amounts, finding and brewing a roaster recipe, every screen in English and Arabic, light and dark, with no sideways scrolling or console errors, export, erase and import, and working offline. An accessibility audit (`tests/e2e/a11y.spec.ts`, axe-core) checks every screen, pop-up and brew-mode state against WCAG 2.2 AA in both languages and themes, plus the app's own bars: controls at least 44 × 44 px on a phone, no text under 12 px, a visible focus ring, keyboard use of every control, and reduced motion. Chart text counts too, at its on-screen size. `tests/e2e/journal.spec.ts` checks the journal charts, their tables and the bean filter. `npm run contrast` checks every colour pair in `src/styles.css`, pills included. Locally they use your installed Chrome. GitHub runs both before every deploy and stops the deploy if one fails.

## Tech

Vite + React + TypeScript, chosen because it builds a small, fast, static single-page app that GitHub Pages can host with no backend. `vite-plugin-pwa` handles the offline service worker and the install manifest. The fonts are self-hosted: Fraunces and Inter for English, IBM Plex Sans Arabic for Arabic. The app uses hash routing so deep links work on GitHub Pages. There are no other runtime dependencies.

- `src/data/`: recipes, origins, processes, roasts, tuning advice and water data, all bilingual and sourced.
- `scripts/roasters/`: the collector that builds `src/data/roasterBeans.ts` (see SOURCES.md, section 7).
- `src/lib/`: the store (localStorage), i18n, brew maths, audio and vibration cues, formatting.
- `src/pages/`: one file per screen; `BrewMode.tsx` is the guided timer.
- `DESIGN.md`: design direction, palette, type, spacing and motion.
- `SOURCES.md`: every recipe, fact and water value, with links.

Deployment: every push to `main` builds and publishes to GitHub Pages through `.github/workflows/deploy.yml`.
