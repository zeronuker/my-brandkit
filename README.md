# claudeborne-brand-kit

Shared ClaudeBorne brand assets + generator tooling, consumed by each app as a git submodule.

## What's in here

- `component/BrandBanner.jsx` — pure presentational React component, imported via Vite `resolve.alias`.
- `component/TitleBarPill.jsx` / `component/useTitleBarHidden.js` — hide the app's title bar: `BrandBanner` takes an optional `onLogoTap` (logo becomes a button), the hook keeps the hidden flag on the device (`useTitleBarHidden(storageKey)`), and the pill (top centre) shows the bar again. Styles `.cb-banner-mark` / `.cb-titlebar-pill` in `brand.css`.
- `component/UpdatePrompt.jsx` — the standard "update available" modal (select current vs. latest build, update now or stay put). Pure presentational, themed via the `--cb-update-*` CSS var contract (see below) — pair with `useUpdate`.
- `component/ChamferFrame.jsx` — the standard window frame: a double line with cut corners, for modals, popups and cards. Pure presentational; its `.cf-*` styles live in `brand.css` (see "Adding the window frame" below).
- `component/useUpdate.js` — the hook backing `UpdatePrompt`: tracks the running build's own commit (via `__COMMIT_SHA__`), fetches the waiting build's commit from `build-info.json`, and persists "stay on current build" dismissals to localStorage.
- `component/SettingsWindow.jsx` — the standard Settings window, the same in every app: tabs down the left, the chosen tab's settings on the right; a centred `ChamferFrame` window on desktop and iPad, full screen with a slim icon column on a phone. Also exports the pieces a tab is built from (`SettingsSection`, `SettingsRow`, `SettingsNote`, `Seg`, `Switch`, `Reveal`, `TabIcon`). Styles: `.cbs-*` in `brand.css` — see "Adding the Settings window" below.
- `component/Changelog.jsx` — the standard changelog display (current version always expanded, past versions collapsed behind one toggle). Pure presentational, driven entirely by a `CHANGELOG` array prop — see "Adding the standard changelog" below.
- `component/Select.jsx` / `component/DatePicker.jsx` — the brand dropdown and date field + calendar, in place of the browser's `<select>` and `<input type="date">` (same value contracts). Styles `.cbsel-*` / `.cbdp-*` in `brand.css`.
- `component/AccentSwatches.jsx` / `component/FontPicker.jsx` / `component/SizeSlider.jsx` — the shared Settings controls for accent colour (5 choices, `ACCENTS`), UI font (5 choices, `FONTS`, `fontCss(id)`) and the fine text-size slider.
- `component/DrawnLoader.jsx` — the drawn loader (logbook `book`, `sync`, `docscan`, `copy`, map `route`) with step tags, in the style of Super App's own loaders.
- `component/motion.js` — `motionOff()`, `motionMs()` (the live `--cb-dur`, 0 when off) and `useExit(open)` (keeps something mounted for its 1x exit animation).
- `static/css/brand.css` — design tokens (CSS vars) + utility classes + the shared component styles, served via `vite-plugin-static-copy`.
- `static/css/motion.css` — the one speed (`--cb-dur`), eases, shared movements (`cb-pop-in`, `cb-drop-in`, `cb-sheet-up`, ...) and the animations-off switch. Link it right after `brand.css`.
- `static/logo/logo-mark.svg` / `logo-mark-light.svg` — logo mark, served via `vite-plugin-static-copy`.
- `static/icons-template/*.template` — wordmark-templated source SVGs for app icon generation (`{{LINE1}}` / `{{LINE2}}` placeholders).
- `changelog-template/changelog.js.template` — starter file for a new app's own `src/changelog.js` (see below).
- `scripts/download-fonts.mjs` — downloads Google Fonts to the *consuming app's* `public/fonts/` + writes that app's `public/brand/fonts.css`. Font lists differ per app, so this is a generator, not a shared static asset.
- `scripts/generate-brand-icons.mjs` — templates (on first run) and rasterizes a per-app icon set into that app's `public/brand/icons/<appName>/`.
- `scripts/commit-sha.mjs` / `scripts/write-build-info.mjs` — write that app's `public/build-info.json` before every build (dev and prod), so `useUpdate` can learn a waiting update's commit. Paths resolve against `process.cwd()`, so these run correctly from any consuming app's root.

Fonts and rasterized icons are NOT shared static files — each app's font list and wordmark differ, so only the generator tooling is shared.

## Consuming this in an app

1. Add as a submodule at the app's repo root:
   ```
   git submodule add <path-or-url> brand-kit
   ```
2. Install the static-copy plugin: `npm install vite-plugin-static-copy@3.4.0 --save-dev`
3. Add a `brand.config.mjs` at the app root:
   ```js
   export default {
     appName: 'myapp',
     wordmark: { line1: 'My', line2: 'App' },
     fonts: [
       { family: 'Tourney', slug: 'tourney', weights: [500, 700, 900] },
       // ...
     ],
   }
   ```
4. Wire `vite.config.js`:
   ```js
   import { viteStaticCopy } from 'vite-plugin-static-copy'
   import { resolve } from 'path'

   resolve: {
     alias: { '@brand/BrandBanner': resolve(__dirname, 'brand-kit/component/BrandBanner.jsx') },
   },
   plugins: [
     viteStaticCopy({
       targets: [
         { src: 'brand-kit/static/css/brand.css', dest: 'brand' },
         { src: 'brand-kit/static/css/motion.css', dest: 'brand' },
         { src: 'brand-kit/static/logo/logo-mark.svg', dest: 'brand' },
         { src: 'brand-kit/static/logo/logo-mark-light.svg', dest: 'brand' },
       ],
     }),
   ],
   ```
5. Link both stylesheets in `index.html`, motion after brand:
   ```html
   <link rel="stylesheet" href="/brand/brand.css" />
   <link rel="stylesheet" href="/brand/motion.css" />
   ```
   `import BrandBanner from '@brand/BrandBanner'`
6. Add npm scripts:
   ```json
   "brand:fonts": "node brand-kit/scripts/download-fonts.mjs",
   "brand:icons": "node brand-kit/scripts/generate-brand-icons.mjs"
   ```
7. Run `npm run brand:fonts && npm run brand:icons` once to generate that app's local `public/brand/fonts.css`, `public/fonts/**`, and `public/brand/icons/<appName>/**`.

## Adding the standard update modal

Requires `vite-plugin-pwa` already configured with `registerType: 'prompt'` (`manifest: false` if you're supplying your own, same as the brand setup above).

1. Add the two aliases to `vite.config.js`'s existing `resolve.alias` block:
   ```js
   '@brand/UpdatePrompt': resolve(__dirname, 'brand-kit/component/UpdatePrompt.jsx'),
   '@brand/useUpdate':    resolve(__dirname, 'brand-kit/component/useUpdate.js'),
   ```
2. Add the commit-sha define, next to your other `defineConfig` options:
   ```js
   define: {
     __COMMIT_SHA__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA || 'dev'),
   },
   ```
3. If your workbox `globPatterns` includes the `json` extension, exclude the generated build-info file so it's never served stale from the precache:
   ```js
   workbox: { globIgnores: ['build-info.json'] }
   ```
4. Add npm scripts (build-info must be written before both dev and build):
   ```json
   "dev":   "node brand-kit/scripts/write-build-info.mjs && vite",
   "build": "node brand-kit/scripts/write-build-info.mjs && vite build",
   ```
5. Add `public/build-info.json` to `.gitignore` — it's regenerated every run.
6. In your top-level App component:
   ```js
   import UpdatePrompt from '@brand/UpdatePrompt'
   import { useUpdate } from '@brand/useUpdate'

   const update = useUpdate('myapp') // short app id — namespaces the dismissal localStorage key

   // ...
   <UpdatePrompt ready={!showSplash} update={update} appLabel="MY APP FULL NAME" />
   ```
7. If your app has a runtime-customizable accent color (a user-selectable theme), alias the contract var so the modal matches it instead of the static brand mint — add one line to your own theme CSS:
   ```css
   :root { --cb-update-accent: var(--your-app-accent-var); }
   ```
   Apps without customizable theming need no override — `--cb-update-accent` defaults to `--cb-accent` from `brand.css`.
8. For a Settings screen "App Update" section (recommended, but not part of the shared component since every app's Settings UI is structured differently), read `update.current.version`, `update.needRefresh`, `update.checkingUpdate`, `update.updateChecked`, `update.checkForUpdate`, and `update.updateServiceWorker` to build a CHECK FOR UPDATES / UPDATE NOW control and a persistent dot badge on the settings icon while `update.needRefresh` is true.

## Adding the window frame

Every ClaudeBorne modal, popup and card uses the same frame: two thin lines with cut corners. It is drawn by four stacked, clipped layers, so it works on any background and in light or dark.

1. Add the alias next to the others in `vite.config.js`: `'@brand/ChamferFrame': resolve(__dirname, 'brand-kit/component/ChamferFrame.jsx')`. The `.cf-*` styles arrive with `brand.css`, which the app already loads.
2. Wrap the window's content in the component. Put the window's own position, size, animation class, `role` and `onClick` on it, and drop the old border, radius and box-shadow:
   ```jsx
   import ChamferFrame from '@brand/ChamferFrame'
   <ChamferFrame className="my-modal" role="dialog" aria-modal="true" pad="20px 22px">…</ChamferFrame>
   ```
3. Props: `color` (line colour; use a warning colour for error or warning dialogs), `face` (fill), `pad` (padding inside the lines). Anything else goes on the outer box.
4. The line follows `--cf-line`, which defaults to the brand gradient. An app with a user-selectable accent sets it once: `:root { --cf-line: var(--your-accent-gradient-or-colour); }`. The fill defaults to `--cb-surface-1`; the cut is `--cf-c` (16px, 12px under 520px).
5. A frame clips its corners, so keep anything that must poke past the edge (menus, tooltips) outside the frame.

## Adding the standard changelog

Every ClaudeBorne app keeps its own release notes, but presents them the same way: current version always expanded with a "you are here" marker, past versions collapsed behind one "Show previous versions" toggle, notes tagged `NEW:` / `IMP:` / `FIX:` / `DEP:` as colored badges.

1. Copy the starter file into the app itself (the changelog is app-specific content, so it lives in the app's own repo, not in brand-kit):
   ```
   cp brand-kit/changelog-template/changelog.js.template src/changelog.js
   ```
   Fill in the first entry, then add one new entry per commit as the app evolves — `v1.0`, then `+0.1` per commit, capping at `x.10` before rolling to `(x+1).0` (`...v1.9, v1.10, v2.0, v2.1...`). Only the current (newest) entry carries `current: true`; every other entry omits the key entirely.
2. Alias the component in `vite.config.js`'s existing `resolve.alias` block:
   ```js
   '@brand/Changelog': resolve(__dirname, 'brand-kit/component/Changelog.jsx'),
   ```
3. In your Settings/About screen:
   ```js
   import Changelog, { currentVersion } from '@brand/Changelog'
   import { CHANGELOG } from './changelog'

   const APP_VERSION = currentVersion(CHANGELOG) // single source of truth — never hardcode this elsewhere

   // ...
   <Changelog changelog={CHANGELOG} />
   ```
   `<Changelog>` is pure presentational and self-contained (inline-styled, no CSS classes required) — drop it into whatever tab/section structure your Settings screen already uses. It themes its current-entry highlight off `--cb-update-accent` (the same var `UpdatePrompt` uses), so if you've already overridden that for a runtime-customizable accent, the changelog matches it automatically with no extra setup.
4. Use `APP_VERSION` everywhere the app displays its version (landing screen, footer, feedback records, etc.) instead of a hardcoded string — that's what keeps every version display in sync with the changelog automatically as new entries are added.

## Adding the Settings window

1. Add the alias: `'@brand/SettingsWindow': resolve(__dirname, 'brand-kit/component/SettingsWindow.jsx')`.
2. Render it while Settings is open; the app keeps the state (which tab, the settings) and unmounts it after the exit animation:
   ```jsx
   import SettingsWindow, { SettingsSection, SettingsRow, Seg, Switch, Reveal } from '@brand/SettingsWindow'

   const TABS = [
     { id: 'general', label: 'General', hint: 'theme · motion', icon: 'general' },
     { id: 'about',   label: 'About',   hint: 'update · changelog', icon: 'about' },
   ]

   <SettingsWindow appName="eDoc" version="v4.2" tabs={TABS} active={tab} onTab={setTab}
     onClose={close} closing={closing} anim={{ style: 'slide', ms: 260 }}>
     {tab === 'general' && (
       <SettingsSection title="Animation">
         <SettingsRow label="Animations" hint="Off when the device asks for reduced motion">
           <Switch label="Animations" on={on} onChange={setOn} />
         </SettingsRow>
         <Reveal open={on}>
           <SettingsRow label="Speed" wide><Seg label="Speed" options={SPEEDS} value={speed} onChange={setSpeed} /></SettingsRow>
         </Reveal>
       </SettingsSection>
     )}
   </SettingsWindow>
   ```
3. `anim` follows the app's own Animation setting: `style` is `slide`, `rise` or `cascade`, `ms` its speed (0 = off). `footer` replaces "Changes save as you go" at the bottom right (e.g. a RESTORE DEFAULTS button). Tab icons: `general`, `palette`, `views`, `nav`, `tools`, `about`, `user`, `logbook`.
4. Rows: `wide` lets the control drop under the name when the pane is narrow; `full` always puts it under (tables, the changelog, a row of buttons). Text boxes and lists take the `cbs-input` / `cbs-select` classes, buttons `cbs-btn` (`primary`, `danger`), a read-only value `cbs-value`.
5. Re-theme through the `--cbs-*` variables on `.cbs, .cbs-scrim` (e.g. `--cbs-acc` for a user-picked accent; `--cbs-top` for extra room above the phone header).

## Design language: tokens, buttons, motion

The full rules (what every screen must look like and how it moves, devices to check, checklist) are in
[`DESIGN.md`](DESIGN.md). This section covers the wiring.

- **Accent.** Set `<html data-accent="gradient|emerald|gold|rose|violet">`; `brand.css` then gives `--cb-accent`, `--cb-accent-rgb` (for `rgba()`), `--cb-pri` (primary button face) and `--cb-pri-edge`, with deeper shades in light mode. The banner and splash (`.cb-banner`, `.cb-splash`) always keep the brand colours.
- **Status and surfaces.** `--cb-ok`, `--cb-warn`, `--cb-danger`, `--cb-on-acc` (text on an accent fill), `--cb-scrim` (behind dialogs).
- **Shadows.** `--cb-sh1` Raised (cards, buttons), `--cb-sh2` Floating (menus, tooltips, toasts), `--cb-sh3` Window (dialogs; `ChamferFrame` uses it).
- **Buttons are keycaps.** `.cb-btn` (+ `--primary`, `--danger`, `.active` / `aria-pressed`), and inside Settings `.cbs-btn` (+ `primary`, `danger`): a solid face on a 2px edge (`--cb-edge`) that sinks when pressed. Not for tabs, switches or choice strips.
- **Tick box.** `<input type="checkbox" className="cbchk">` (colour via `--cbchk`). Number boxes lose the browser's arrows; with a mouse, scroll bars are thin brand bars (phones and iPads keep the system's fading line).
- **Motion** (`motion.css`). The app sets `--cb-dur` on `<html>` from its Animations setting (260ms normal, 600ms slow, 1100ms slower, 0ms off) and `<html data-reduce-motion="true">` when off — set it as early as possible, before the splash screen mounts. Open a dialog or window with `cb-pop-in` at 2x speed and the `--cb-spring` ease; every close is `cb-pop-out` / `cb-fade-out` / `cb-sheet-down` / `cb-drop-out` at exactly 1x (the unmount timer is 1x: `motionMs()`). Phone sheets come up with `cb-sheet-up` at 1.15x; menus `cb-drop-in` at 1x; content swaps `cb-slide` / `cb-rise` (cascade: 45ms a step, at most 24). With animations off, or the device's reduce-motion on, everything jumps to its end and loops stop.

## Editing the brand

Edit `component/BrandBanner.jsx`, `component/UpdatePrompt.jsx`, `component/useUpdate.js`, `component/Changelog.jsx`, `static/css/brand.css`, or the logo SVGs in this repo, commit, then in each consuming app run `git submodule update --remote brand-kit` (or `cd brand-kit && git pull`) to pick up the change everywhere.

Note: `component/Changelog.jsx` only renders whatever `CHANGELOG` array an app passes in — an app's own `src/changelog.js` is that app's content, not brand-kit's, and isn't touched by a submodule update.
