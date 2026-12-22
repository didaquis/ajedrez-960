# ajedrez-960

## Definition of done

A code change is done when every check in `.github/workflows/ci.yml` passes locally. `main` deploys to production without waiting for CI.

## Languages

- Spanish: interface.
- English: identifiers, commits, branches, pull requests, this file and `docs/agents/`.

## Before you change

- **Features or interface texts**: read `PRODUCT.md` for scope and principles. All texts live in `src/texts.ts`.
- **Anything visual**: read `DESIGN.md`. Then check the "Diseño", "Piezas" and "Vista previa de los enlaces" sections of `README.md`: some colors, the icons and the preview image are copies that must be updated by hand.

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `didaquis/ajedrez-960`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels, unchanged. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
