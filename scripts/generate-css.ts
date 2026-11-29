import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { DEBUG_PAINT, FAMILIES, type Family, SIDES } from '../families'

const HEADER = `/*
 * tailwind-hitslop — hit-slop utilities for Tailwind CSS v4
 * Invisible expanded touch targets; visual size stays unchanged.
 *
 * Usage:
 *   @import 'tailwindcss';
 *   @import 'tailwind-hitslop';
 *
 * Gotchas (full list in README):
 *   - An ancestor with overflow:hidden silently clips the slop. Verify with hit-slop-debug.
 *   - The main family renders via ::before. If ::before is taken, use hit-slop-after-*.
 *   - WCAG 2.5.8 audits measure the rendered box; hit-slop improves tap ergonomics,
 *     not audit results. Combine with min-h-* / min-w-* when compliance matters.
 */`

const BANNERS: Record<string, string> = {
    'debug':
        '/* ──────────────── debug — visualize the expanded hit areas ──────────────── */',
    'hit-slop':
        '/* ────────────────────────── main family (::before) ────────────────────────── */',
    'hit-slop-after':
        '/* ──────────────── fallback family (::after) — for elements whose ::before is taken ──────────────── */',
}

const SPACING_VALUE = '--spacing(--value(number))'
const LENGTH_VALUE = '--value(--hit-slop-*, [length])'
const INDENT = '    '

const dashify = (property: string) =>
    property.replaceAll(/[A-Z]/g, c => `-${c.toLowerCase()}`)

export function buildCss(): string {
    const blocks = [HEADER, ...FAMILIES.flatMap(familyBlocks), ...debugBlocks()]
    return `${blocks.join('\n\n')}\n`
}

function area({ prefix, pseudo }: Family) {
    const edge = (side: string, property: string) =>
        `${INDENT}${INDENT}${property}: calc(var(--tw-hit-slop${prefix}-${side}, 0px) * -1);`
    return [
        `${INDENT}&${pseudo} {`,
        `${INDENT}${INDENT}content: '';`,
        `${INDENT}${INDENT}position: absolute;`,
        edge('t', 'top'),
        edge('r', 'right'),
        edge('b', 'bottom'),
        edge('l', 'left'),
        `${INDENT}${INDENT}border-radius: inherit;`,
        `${INDENT}${INDENT}pointer-events: inherit;`,
        `${INDENT}}`,
    ]
}

function debugBlocks() {
    const paint = Object.entries(DEBUG_PAINT).map(
        ([property, value]) =>
            `${INDENT}${INDENT}${dashify(property)}: ${value};`
    )
    return [
        BANNERS.debug,
        ...FAMILIES.map(({ name, pseudo }) =>
            [
                `@utility ${name}-debug {`,
                `${INDENT}&${pseudo} {`,
                ...paint,
                `${INDENT}}`,
                '}',
            ].join('\n')
        ),
    ]
}

function declarations(prefix: string, sides: string[], value: string) {
    return sides.map(
        side => `${INDENT}--tw-hit-slop${prefix}-${side}: ${value};`
    )
}

function familyBlocks(family: Family) {
    const { name, prefix } = family
    const blocks = [BANNERS[name]]
    for (const [suffix, sides] of SIDES) {
        if (suffix === '') {
            blocks.push(
                utility(
                    name,
                    family,
                    declarations(prefix, sides, '--spacing(2)')
                )
            )
        }
        const utilityName = suffix ? `${name}-${suffix}-*` : `${name}-*`
        blocks.push(
            utility(utilityName, family, withFallbackValueForm(prefix, sides))
        )
    }
    return blocks
}

function utility(name: string, family: Family, decls: string[]) {
    return [
        `@utility ${name} {`,
        `${INDENT}position: relative;`,
        ...decls,
        ...area(family),
        '}',
    ].join('\n')
}

function withFallbackValueForm(prefix: string, sides: string[]) {
    return [
        ...declarations(prefix, sides, SPACING_VALUE),
        ...declarations(prefix, sides, LENGTH_VALUE),
    ]
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    writeFileSync(new URL('../index.css', import.meta.url), buildCss())
}
