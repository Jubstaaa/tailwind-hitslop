# tailwind-hitslop

Hit-slop utilities for Tailwind CSS v4 (and v3 via plugin) — invisibly expand an
element's touch area while its visual size stays exactly the same. The web
equivalent of React Native's [`hitSlop`](https://reactnative.dev/docs/pressable#hitslop).

Pure CSS. Zero JavaScript. Zero config.

**[Live demo →](https://hitslop.ilkerbalcilar.com)**

```html
<button class="pointer-coarse:hit-slop-2">
    <x-icon class="size-4" />
</button>
```

Small visual targets (16px icons, dense toolbars) are miserable to tap. Making
them visually bigger isn't always an option. Hit-slop expands the _interactive_
area without touching layout — the [Fitts' Law](https://en.wikipedia.org/wiki/Fitts%27s_law)
fix designers actually approve.

## Architecture

```mermaid
flowchart LR
    families[families.ts] -->|bun run generate| css[index.css, Tailwind v4 @utility rules]
    families --> plugin[plugin.ts, Tailwind v3 plugin]
    css & plugin --> pkg[Package export map]
    pkg -->|"@import"| v4[Tailwind v4 projects]
    pkg -->|require| v3[Tailwind v3 projects]
    site[site/] --> demo[Live demo]
```

One table of utility families in `families.ts` generates both the pure-CSS entry for Tailwind v4 and the JavaScript plugin for v3, and the export map hands each version the right one. A parity test compiles both through Tailwind and compares the output, so the two can never drift. Each utility draws an invisible `::before` (or `::after`) that extends past the element's box.

## Getting started

```bash
npm install tailwind-hitslop
# or
bun add tailwind-hitslop
```

**Tailwind v4** — import the CSS (pure CSS, zero JavaScript):

```css
@import 'tailwindcss';
@import 'tailwind-hitslop';
```

**Tailwind v3** — register the plugin:

```js
// tailwind.config.js
module.exports = {
    plugins: [require('tailwind-hitslop')],
}
```

Same package name on both — the export map resolves the CSS for `@import` and the
plugin for `require`. Every utility in the table below works identically on
either version; the two small differences are noted where they apply.

## Usage

### API

| Class                                    | Effect                                                             |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `hit-slop`                               | 8px on all sides (`--spacing(2)`)                                  |
| `hit-slop-<n>`                           | Spacing scale: `hit-slop-2` = 8px, `hit-slop-3.5` = 14px           |
| `hit-slop-[10px]`                        | Arbitrary length                                                   |
| `hit-slop-t-*` `-r-*` `-b-*` `-l-*`      | Single side                                                        |
| `hit-slop-x-*` `hit-slop-y-*`            | Axis — stack freely: `hit-slop-x-1 hit-slop-y-3`                   |
| `hit-slop-after`, `hit-slop-after-*` ... | Full mirror rendered via `::after` (when your `::before` is taken) |
| `hit-slop-debug`, `hit-slop-after-debug` | Visualize the expanded areas                                       |

All utilities compose with every core variant:

```html
<button class="pointer-coarse:hit-slop-2">touch devices only</button>
<button class="any-pointer-coarse:hit-slop-2">incl. touch laptops</button>
<button class="md:hit-slop-0 hit-slop-3">smaller on desktop</button>
```

#### Theme tokens

Define tokens in the `--hit-slop-*` namespace and matching classes appear:

```css
@theme {
    --hit-slop-row: 6px;
}
```

```html
<button class="hit-slop-row">…</button>
```

No tokens defined → no named classes generated. Numbers and arbitrary values
always work.

Theme tokens are read by the CSS import (`@import 'tailwind-hitslop'`) only. The
plugin path (Tailwind v3, or `@plugin` on v4) takes its values from your
`theme.spacing` instead, which also gives it `hit-slop-px`.

#### Touch-first setup

Utilities apply on every pointer by default — a mouse user benefits from a
forgiving click area too. If you want slop only on touch devices across your
project without repeating `pointer-coarse:` everywhere, define a short custom
variant once:

```css
@custom-variant touch {
    @media (any-pointer: coarse) {
        @slot;
    }
}
```

```html
<button class="touch:hit-slop-2">only when a coarse pointer exists</button>
```

`any-pointer: coarse` also covers touchscreen laptops; use `pointer: coarse`
instead if you only care about touch-primary devices.

### How much slop, when?

- **`hit-slop-1` (4px)** — dense, adjacent targets (toolbars, list rows with
  multiple actions). Keep slops from overlapping neighbors.
- **`hit-slop-2` (8px)** — the default. Isolated buttons, icon buttons, chips.
- **`hit-slop-3` (12px)** — a lone action in a row (a single ✕ in a card
  corner, a standalone toggle).

Wrap in `pointer-coarse:` unless you want it on mouse users too.

### Gotchas

1. **Ancestor `overflow: hidden` clips the slop silently.** Cards, modals and
   scroll containers are the usual suspects. Toggle `hit-slop-debug` and look.
2. **The main family uses `::before`.** If your element already uses
   `::before` (icon fonts, rings, gradients), switch to the `hit-slop-after-*`
   family. Both families coexist on one element.
3. **Adjacent slops overlap.** DOM order decides who wins the overlap zone.
   In dense layouts use `hit-slop-1` and keep real spacing between targets.
4. **This does not make WCAG audits pass — but it won't break them either.**
   Target-size checks (2.5.8 AA = 24px, 2.5.5 AAA = 44px) measure the _rendered_
   box; hit-slop only adds an invisible pointer area, so it's purely additive —
   it won't make a too-small target pass, nor a compliant one fail. Size the
   visible target for compliance (`min-h-6 min-w-6` for AA, `min-h-11 min-w-11`
   for AAA), then layer hit-slop on top for tap comfort. They compose cleanly.
5. **`pointer-events-none` on the host disables the slop too** — by design,
   so disabled buttons don't keep ghost tap areas.

### Prior art

- React Native's [`hitSlop`](https://reactnative.dev/docs/pressable#hitslop) — the namesake
- Ahmad Shadeed, [Enhancing the Clickable Area Size](https://ishadeed.com/article/clickable-area/)
- Tailwind core feature request [#18091](https://github.com/tailwindlabs/tailwindcss/issues/18091) — if the core team ever wants this upstream, the CSS is right here
- Kian Bazza's [hit-area](https://bazza.dev/craft/2026/hit-area) — a parallel take on the same technique

## Development

Requires Docker only.

```bash
docker compose up --watch
```

This installs the dependencies inside the containers, rebuilds `dist/` and reruns the tests on every save, and serves the docs site at http://localhost:5173. The first run also installs the lefthook `pre-push` hook, which runs `bun run verify` (format, lint, typecheck, test, build and the package checks) and the site's lint, test and build in the container before every push; if the hook is missing, write it with `docker compose run --rm dev bunx lefthook install`. Run the same checks by hand with:

```bash
docker compose run --rm dev bun run verify
docker compose run --rm site bun run verify
```

Edit `families.ts`, never `index.css` by hand; `docker compose run --rm dev bun run generate` rewrites it.

## Deployment

release-please opens the release pull request; merging it publishes the package to npm with provenance. Every push to `main` deploys the demo site through the `static` action of [deploy-actions](https://github.com/Jubstaaa/deploy-actions).

## Sponsorship

If this saved you from hand-rolling pseudo-element tap targets again, you can support the work
on [GitHub Sponsors](https://github.com/sponsors/Jubstaaa) or
[Buy Me a Coffee](https://buymeacoffee.com/jubstaa).

## License

[MIT](LICENSE)
