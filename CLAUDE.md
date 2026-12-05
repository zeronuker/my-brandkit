# ClaudeBorne brand kit

Shared look for the ClaudeBorne apps (eDoc, eLogbook, Super App; also Eledger and MXD Agent). Apps include this
repo as the `brand-kit` git submodule.

- **Design language: read `DESIGN.md` first.** Any change to tokens, components or motion here must keep it true,
  and update it in the same commit when a rule changes.
- How each piece is wired into an app: `README.md`.
- Changes here reach an app only when its `brand-kit` pointer moves (DESIGN.md section 11). Push this repo before
  any app that points at a new commit.
- Look-only kit: never change what an app saves or does from here; keep existing class names (`.cb-*`, `.cbs-*`,
  `.cbsel-*`, `.cbup-*`) because apps style and query them.
