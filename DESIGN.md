# ClaudeBorne design language

The one written source for how eDoc, eLogbook and Super App look and move. Every new screen, feature or fix
in those apps follows it. It ships into each app as `brand-kit/DESIGN.md`. How to wire the pieces is in
`README.md`; this file says what the result must be.

Other apps that use this kit (Eledger `my-ledger`, MXD Agent `my-mxdagent`) get these looks only when their
`brand-kit` pointer is moved past commit `8cc6ae1`: check them in a browser when you do.

## 1. Rules that always apply

1. **Never rename or remove** a class name, id, `data-*` or `aria-*` attribute. Code and CSS rely on them
   (ripple targets, `.modal-dialog:not(.is-closing)`, `[aria-selected]` for gliding highlights, CSS that matches
   inline style text such as `[style*="var(--cp-key)"]`). If you change inline style text that CSS matches, keep
   the matched part exactly.
2. **Tokens first.** Colours, shadows, corners, fonts and speeds come from the `--cb-*` tokens (or the app's own
   aliases of them, section 2). No new hard-coded hex values outside the allowed list in section 2.
3. **Look and feel only.** A design change must not change what the app does, what it saves, or its layout
   (sizes, gaps, positions, breakpoints) unless that is the point of the change.
4. **Every close is exactly 1x speed.** Unmount timers are 1x (`usePresence`, `useExit`, `useExitAnim`,
   `motionMs()`); a longer exit gets cut off. Only exception: eLogbook's row delete (1.8x, matched in
   `LogbookTab.jsx`).
5. **No browser-native controls.** Use `@brand/Select`, `@brand/DatePicker`, the `.cbchk` tick box, the brand
   slider. Out of reach (fine): file chooser, share sheet, on-screen keyboard, permission prompts.
6. **Exports never change** with the theme: eDoc annotated copies, eLogbook `logbookPdf.js`, `routeMap*`,
   `MapExportModal` THEME, `mapBase.js`, Super App `briefingPdfRender.js`, `mapPicture.js`, wind / satellite /
   storm snapshots.
7. **Everything that appears also animates** in and out (section 7), and stops when its setting is off.
8. **Works on every device** in section 9: phone, iPad and desktop, portrait and landscape.
9. **Saved settings are never lost.** A new setting gets a default; a changed one migrates old values to the
   same look.

## 2. Colour

Set by `brand.css`. Light mode (`<html data-theme="light">`) swaps every value; the apps set the attribute.

| Token | Use |
|---|---|
| `--cb-surface-0` / `-1` / `-2` / `-3` | page, card, raised (buttons, inputs, menus), hover |
| `--cb-ink` / `--cb-ink-2` / `--cb-ink-dim` | text, secondary text, hints and labels |
| `--cb-line` / `--cb-line-2` | hairlines, control borders |
| `--cb-accent`, `--cb-accent-rgb` | the user's accent (`<html data-accent="gradient\|emerald\|gold\|rose\|violet">`); use `rgba(var(--cb-accent-rgb), a)` for glows and tints |
| `--cb-grad`, `--cb-pri`, `--cb-pri-edge`, `--cb-on-acc` | gradient, primary button face and its edge, text on an accent fill |
| `--cb-ok` / `--cb-warn` / `--cb-danger` | status |
| `--cb-scrim` | behind dialogs |

Light mode uses the deeper accent shades (emerald `#007d48`, gold `#8c6a00`, rose `#e10027`, violet `#7e22ce`,
gradient `#0A7D68 → #1F76E8 → #4554DA`; the banner, splash and logo keep `#1CC2A3`).

App aliases point at these and stay in use inside each app: eDoc `--ed-*`, eLogbook `--elb-*` (and its
`--fs` text size), Super App `--cp-*` (`--cp-acc`, `--cp-acc-rgb`, `--cp-bg*`, `--cp-border*`, …).

Allowed fixed colours (they carry meaning): Super App weather / severity / role colours (`metarSeverity.js`,
`getRoleStyle`, flight category, SIGMET hazards), its two Roster duty colours that no token covers (simulator
`--cp-duty-sim`, ground duty `--cp-duty-ground`), map colours, the CVR bookmark panel (always dark, it runs on
another site), eLogbook's Year in Review story (always dark), the camera view of the QR scanner, exports. The
banner and splash always keep the fixed brand gradient whatever the accent.

## 3. Type

- Titles and wordmarks: **Tourney** (`--cb-font-display`).
- Labels, buttons, numbers, data: the user's UI font, `--cb-font-mono` (default JetBrains Mono; the Font picker
  offers IBM Plex Mono, Roboto Mono, Space Mono, Courier). Never write a font name in code; use the token.
  Labels are uppercase and letter-spaced.
- Paragraphs and hints: **Inter** (`--cb-font-body`).
- Text size follows the app's Text size slider (eDoc `--ed-fs`, eLogbook `--fs`, Super App `zoom`). Check the
  widest font (Space Mono) and the largest size when a layout is tight.

## 4. Shape and depth

- Corners: **4px** (`--cb-radius-sm`) for buttons, inputs, chips, cards, menus; **999px** for pills (toasts,
  page pill); **50%** only for round dots and avatars. Tiny bars and markers may use 1–2px. Dialogs and windows
  use `ChamferFrame` (cut corners), not a radius.
- Shadows, three steps: `--cb-sh1` Raised (cards, buttons), `--cb-sh2` Floating (menus, tooltips, toasts),
  `--cb-sh3` Window (dialogs). Softer in light mode. Super App's "Flat" card style removes them.

## 5. Building blocks

- **Buttons are keycaps**: solid face `--cb-surface-2` (hover `-3`), 1px `--cb-line-2` border, a 2px bottom edge
  `0 2px 0 var(--cb-edge)` plus `--cb-sh1`. Pressed: moves down 2px and the edge collapses. Primary: `--cb-pri`
  face, `--cb-on-acc` text, edge `--cb-pri-edge`, placed last in a row. Active / chosen: accent border, accent
  14% face. Danger: `--cb-danger` border and text, danger 10% face. Disabled: no edge.
  - Kit: `.cb-btn` (`--primary`, `--danger`, `.active`), and `.cbs-btn` inside Settings.
  - eDoc: the keycap rules in `src/oxygen.css` on its button classes.
  - eLogbook: `box-shadow: var(--elb-key)` (CSS) or `boxShadow: "var(--elb-key)"` (inline); press rule in
    `src/oxygen.css`.
  - Super App: `.cp-btn` / `.cp-fetch-btn` get it automatically; an inline-styled button adds
    `boxShadow: 'var(--cp-key)'` (and a `var(--cb-surface-2)` face if it was transparent). `CalcButton` sinks its
    label instead of moving.
  - Not keycaps: tabs, segmented choices, switches, list rows, chips, plain × and text links.
- **Inputs**: surface-2 face, 1px line-2 border, 4px, accent border on focus.
- **Dropdown**: `@brand/Select` `{ value, onChange, options: [{ value, label }] }`. Values match with `===`
  (keep numbers numbers). No disabled options: leave unavailable ones out, and force the value to one that is
  shown. `{ heading: 'Text' }` adds a bold group title with a rule after it; the
  rows under it are indented (give a row outside the group `style: { paddingLeft: 10 }`).
- **Date**: `@brand/DatePicker`, value and onChange use `"YYYY-MM-DD"` (or `""`); typing is dd/mm/yyyy.
- **Tick box**: `<input type="checkbox" className="cbchk">`, colour via `--cbchk`.
- **Switch / segmented / rows in Settings**: `Switch`, `Seg`, `SettingsRow`, `SettingsSection`, `Reveal` from
  `@brand/SettingsWindow`. A row with three or more choices is `wide`.
- **Tabs**: a highlight that glides to the active tab (Super App `useGlide`, eLogbook `MainTabs`, the Settings
  rail).
- **Open / close arrow**: a section that unfolds shows ▶ closed, turning to ▼ open (1x, instant with animations
  off). Menus and pick-lists keep ▾; reorder buttons keep ▲▼.
- **Menus / popovers**: surface-2, 1px line-2, 4px, `--cb-sh2`, mono items, accent hover.
- **Toasts**: the LiveAlert pill. **Banners**: tinted bar with a 2px status edge.
- **Loaders**: eLogbook `DrawnLoader art="book"` (loading), `"sync"` (moving data only) and `"route"` (the map
  loading before take-off); eDoc `"docscan"` (opening a PDF) and `"copy"` (copy / move / upload); Super App keeps
  its own drawn loaders (`SatLoader`, `RadarSweepLoader`, `ScanViewfinderLoader`, `OfpRouteArt`, `TabLoading`),
  all in the accent colour. Small busy icons spin with `cb-spin` at the app's speed, like the status chip.
- **Empty state**: gradient-stroke icon, Tourney gradient headline, one Inter hint line.

## 6. Windows, dialogs, sheets, menus, toasts, overlays

| Kind | Look | Motion |
|---|---|---|
| Window (large, tabbed or scrolling) | `SettingsWindow` look: ChamferFrame, Tourney title + mono subtitle, close button top right, full screen on a phone | pop 2x in, 1x out; phone: sheet up 1.15x, down 1x |
| Dialog (confirm, prompt, form, error) | ChamferFrame (danger line for destructive), mono title, Inter body, buttons right with primary or danger last | pop 2x in, 1x out; scrim fades |
| Sheet (phone pickers) | full width, top edge line | up 1.15x, down 1x |
| Menu / popover | section 5 | drop 8px, 1x in and out |
| Toast / banner | LiveAlert pill / tinted bar | pill grows, fades 1x |
| Full-screen overlay (splash, loading, onboarding, story) | brand grid background, banner, drawn loader | fade 1x |

A new window or dialog uses one of these six; nothing gets a look of its own.

## 7. Motion

All in `static/css/motion.css` (linked right after `brand.css`).

- Speed: `--cb-dur` on `<html>`, set from the app's Animations setting: 260ms normal, 600ms slow, 1100ms
  slower, 0ms off. Each app also keeps its own speed var in step (eDoc `--ed-dur`, eLogbook `--elb-dur`,
  Super App `--cp-dur`).
- Eases: `--cb-ease` (entrances, moves), `--cb-spring` (pops, presses, glides), `--cb-ease-in` (exits).
- Movements: `cb-fade-in/out`, `cb-pop-in/out`, `cb-sheet-up/down`, `cb-drop-in/out`, `cb-slide` (uses `--dir`),
  `cb-rise`, `cb-ripple`; loops `cb-spin`, `cb-shimmer`, `cb-sweep`, `cb-blink`. They use the `translate` /
  `scale` properties, so they also work on elements already placed with `transform`.
- Rules: dialog / window open = `cb-pop-in`, spring, **2x**; every close **1x**. Phone sheet up 1.15x, down 1x.
  Menus drop 1x in and out. Content and tab swaps follow section 7.1. Press = spring; hover lift 1px on mouse
  devices only. Gliding highlights = spring, 2.2x. Expand / collapse = 1x. Toast width 3.2x (its settle timer is
  derived from the same speed).
- Off switch: `<html data-reduce-motion="true">` (the app's Animations off) or the device's Reduce motion. Every
  duration becomes 0s (not `none`), so code waiting for `animationend` still hears it, and loops stop. Drawings
  must not move when off; JS-driven motion checks `motionOff()` / the app's duration helper.

### 7.1 Page moves and in-page motion

Motion is split into two settings. **eLogbook adopts this first.** eDoc and Super App adopt it later, each as its
own piece of work. Until an app adopts it, it has one Animations setting, and its content and tab swaps are in the
user's style (Slide, Rise or Cascade, 45ms a step), enter only, 1x.

| | **Page transitions** | **Animations** |
|---|---|---|
| Covers | Moving from one page to another | Things inside a page: opening a row, unfolding a section, and the like |
| Has | Its own on/off and speed | Its own on/off and speed |
| Styles | Slide (default), Rise, Fade. No Cascade. | Slide (default), Rise, Cascade |
| Motion | The old page leaves, then the new one enters, 1x each | Closes in 1x. A block that grows opens first, then its contents arrive (about 1.5x) |

- **A page move** is: main tabs, sub-tabs and views, changing month or period, splash to the first screen, and the
  sign-in screens. Opening a window is not a page move, and neither is changing tab inside one.
- **Tabs inside a window** follow Animations (style and speed): the old tab's contents leave, then the new ones
  arrive. In Cascade they go part by part; mark a wrapper `data-steps` so its children are the parts. A month step
  in the date picker only brings the new days in, so clicking through months stays quick.
- **Sign-in screens** show before the user's settings are known: they always use the default (Slide, Normal).
- **Page transition styles:** Slide moves the page a full page width (forward: the old one leaves to the left, the
  new one comes from the right; back is the mirror). Rise sinks the old page and lifts the new one, 60px. Fade
  dissolves. All three fade with the movement, leave with `--cb-ease-in` and enter with `--cb-ease`.
- **Animations styles:** the panel grows and shrinks in height, and its contents slide in from the side (120px),
  lift into place (60px), or appear one after another (Cascade, 24px, 90ms a step, at most 24). The panel opens
  in half a step and only then do the contents arrive (mark it `data-grows`), or the movement is out of sight.
  Closing, the contents leave first. A Cascade close runs bottom-up and fits
  inside one speed step. An app opts in with `<html data-inner="slide|rise|cascade">` and uses `playInner` /
  `showInner` / `hideInner` from `component/motion.js`; `Reveal` follows by itself.
- **Windows and dialogs always pop up and out** (section 6). They take the Animations speed, never its style.
- **The two settings are independent:** turning one off leaves the other running. The device's Reduce motion stops
  both. `data-reduce-motion` above zeroes every duration, so an adopting app must keep page transitions out of it.
- **Saved choices carry over** (rule 9): on/off and speed start both settings. Slide or Rise starts both styles.
  Cascade becomes Rise for Page transitions and stays Cascade for Animations.

## 8. Settings shared by all three apps

Same options, each app keeps its own saved names and storage:

| Option | eDoc | eLogbook | Super App |
|---|---|---|---|
| Theme Auto / Dark / Light | `theme` (system/light/dark) | `theme` (auto/dark/light) | `themeMode` |
| Accent (5, `AccentSwatches`) | `accent` | `accentPreset` | `accentColor` (old `teal` → gradient) |
| Text size (`SizeSlider`) | `textSize` 0.85–1.3 | `fontSize` 12–18 px | `fontScale` 0.85–1.3 (old compact/normal/large/cockpit → 0.88/1/1.13/1.26) |
| Font (`FontPicker`) | `fontType` | `fontType` (one-time move to JetBrains, `fontMigrated` + device flag `elb_font_migrated`) | `fontType` |
| Animations on/off, style (slide/rise/cascade), speed | yes | yes (`stagger` = cascade) | yes |
| Page transitions on/off, style (slide/rise/fade), speed (section 7.1) | later | yes | later |

App extras stay: Super App card style and high contrast; eLogbook brightness and table spacing; eDoc reading
tint.

## 9. Devices

| Device | Portrait | Landscape |
|---|---|---|
| Phone | 375×812, smallest 320×568 | 812×375 |
| iPad | 768×1024, 1024×1366 | 1024×768, 1366×1024 |
| Desktop | — | 1280×800, 1920×1080 |

Pass = no sideways page scroll; no text cut off unless it is a deliberate ellipsis; nothing outside the screen
or its frame; no broken wrapping (one word per line, a button label split); dialogs, menus, tooltips and toasts
fully on screen; notch and home-bar insets respected; the on-screen keyboard does not hide the focused field.
Phone checks: `npm run check:fit` (eLogbook, Super App). The browser only imitates sizes: real iPhone / iPad
checks before going live.

## 10. Checklist for any UI change

1. Built from section 5 blocks and section 6 kinds; tokens only; 4px corners; the font token.
2. Opens and closes with the section 7 motion; close is 1x; still works with animations off.
3. Checked in dark and light, two accents, the widest font and the largest text size.
4. Checked at the section 9 sizes; `check:fit` where the app has it.
5. No class, id, `data-*` or `aria-*` renamed; exports untouched; saved settings still load.
6. If the change needs something the kit doesn't have, add it to the kit (below) rather than one app.
7. `npm run check:brand` passes (hand-typed colours and fonts, native dropdowns and date fields, in new or
   changed lines). A colour that is meant to be fixed gets `brand-ok` on its line.

**Build to lines 1, 2, 5 and 6 every time. Run the full test only when the user asks** ("run the full test"):
browser checks, screenshots, device sizes, dark and light, `check:fit`, and the report. Without being asked, run
only `npm run check:brand` (it takes a second), then say in one line that the full test was not run.

The full test report is a short table, pass / fail / not tested, for each line above, and for animations each
thing that appears or closes, with how it enters, exits and behaves with animations off.

## 11. Changing the kit

Edit in `C:\Users\Amir Rashid\my-brandkit`, commit there, then in each app:
`git -C brand-kit fetch "C:/Users/Amir Rashid/my-brandkit" main` and `git -C brand-kit checkout FETCH_HEAD`, and
commit the pointer. Push `my-brandkit` before any app that points at the new commit (Vercel builds need it).
Don't run `npm run brand:sync` while the kit has local commits that aren't pushed; it pulls GitHub's copy and
would undo them.
