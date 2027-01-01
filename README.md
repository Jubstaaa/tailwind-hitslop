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

This installs the dependencies inside the containers, rebuilds `dist/` and reruns the tests on every save, and serves the docs site at http://localhost:5173. The first run also installs the lefthook hooks of [`@jubstaa/config`](https://github.com/Jubstaaa/configs), which run in the container: ESLint and Prettier on the staged package files before each commit, and `typecheck` before each push. If they are missing, install them with `docker compose run --rm dev bunx lefthook install`. CI runs the full checks; run them by hand before a large change with:

```bash
docker compose run --rm dev bun run verify
docker compose run --rm site bun run verify
```

Edit `families.ts`, never `index.css` by hand; `docker compose run --rm dev bun run generate` rewrites it.

## Deployment

Once CI has passed for a commit on main, release-please opens or updates the release pull request; merging it publishes the package to npm with provenance. Commits that only touch `site/`, `config/`, `.kamal/`, `.github/` or `.devcontainer/` never reach the package, so `release-please-config.json` leaves them out of releases; its `exclude-paths` matches folders only, so changes to root files such as `Dockerfile` or `nginx.conf` still count.

The docs site ships as an image: the `Dockerfile` builds `site/` with Bun and copies only `site/dist` into an unprivileged nginx (`nginx.conf`: hashed `/assets/` cached for a year, HTML revalidated, the security headers on every response, `/up` for health checks). It is deployed with [Kamal 2](https://kamal-deploy.org) (`config/deploy.yml`) through the reusable `kamal-deploy` workflow of [deploy-actions](https://github.com/Jubstaaa/deploy-actions), after CI passed for the same commit. A pull request builds, scans, pushes and attests the image under its git tree hash. After the squash merge, main finds that image, verifies its provenance, tags it with the main commit SHA and deploys it; a commit that changes nothing the image is built from deploys nothing. Pull requests that change the site also run a Playwright smoke test of the local build in Chromium, Firefox and WebKit at desktop and mobile sizes; after a release the same smoke test runs against https://hitslop.ilkerbalcilar.com. Kamal starts the new container next to the old one and moves kamal-proxy, which the Cloudflare Tunnel reaches, once `/up` answers; a container that never becomes healthy leaves the old one serving. Cloudflare caches the HTML at the edge until the next release: after a healthy deploy the `kamal` action purges `hitslop.ilkerbalcilar.com` (token `CLOUDFLARE_PURGE_TOKEN` in the Production environment), so the new pages are public at once. `/up` is never cached. Lighthouse audits the live site every Monday with the shared score assertions and opens an issue when it fails (`lighthouse.yml`).

To roll back, run the Deploy workflow with an older commit SHA on main as `version`; its image must carry a provenance attestation from that commit, so only releases deployed by Kamal can be rolled back to.

## Sponsorship

If this saved you from hand-rolling pseudo-element tap targets again, you can support the work
on [GitHub Sponsors](https://github.com/sponsors/Jubstaaa) or
[Buy Me a Coffee](https://buymeacoffee.com/jubstaa).

## License

[MIT](LICENSE)
