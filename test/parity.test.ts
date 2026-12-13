import { compile } from '@tailwindcss/node'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { rule } from './css-rule'

const indexCss = readFileSync(new URL('../index.css', import.meta.url), 'utf8')
const pluginPath = fileURLToPath(new URL('../dist/plugin.js', import.meta.url))

async function compileWith(layer: string, candidates: string[]) {
    const { build } = await compile(`@import 'tailwindcss';\n${layer}`, {
        base: process.cwd(),
        onDependency: () => {},
    })

    return build(candidates)
}

const fromCss = (c: string[]) => compileWith(indexCss, c)
const fromPlugin = (c: string[]) => compileWith(`@plugin '${pluginPath}';`, c)

function escapeClass(cand: string) {
    return cand.replaceAll(/[.[\]]/g, ch => `\\${ch}`)
}

const SPACING_STEP_REM = 0.25

function resolveValue(raw: string) {
    const compact = raw.replaceAll(/\s+/g, '')
    const step = /^calc\(var\(--spacing\)\*(-?[\d.]+)\)$/.exec(compact)

    if (!step) {
        return compact
    }

    const rem = Number(step[1]) * SPACING_STEP_REM

    return rem === 0 ? '0px' : `${rem}rem`
}

function signature(css: string, cand: string) {
    const r = rule(css, `.${escapeClass(cand)}`)
    const sides = [...r.matchAll(/--tw-hit-slop(?:-after)?-([trbl]):/g)].map(
        m => m[1]
    )
    const pseudo = r.includes('::after')
        ? '::after'
        : r.includes('::before')
          ? '::before'
          : null
    const values = [
        ...r.matchAll(/--tw-hit-slop(?:-after)?-([trbl]):([^;]+);/g),
    ]
        .map(m => `${m[1]}=${resolveValue(m[2] ?? '')}`)
        .sort()

    return {
        generated: r !== '',
        pseudo,
        sides: [...new Set(sides)].sort(),
        values: [...new Set(values)],
    }
}

const CANDIDATES = [
    'hit-slop',
    'hit-slop-2',
    'hit-slop-0',
    'hit-slop-3.5',
    'hit-slop-x-[10px]',
    'hit-slop-[10px]',
    'hit-slop-t-2',
    'hit-slop-r-2',
    'hit-slop-b-2',
    'hit-slop-l-2',
    'hit-slop-x-2',
    'hit-slop-y-2',
    'hit-slop-after',
    'hit-slop-after-2',
    'hit-slop-after-3.5',
    'hit-slop-after-[10px]',
    'hit-slop-after-t-2',
    'hit-slop-after-r-2',
    'hit-slop-after-b-2',
    'hit-slop-after-l-2',
    'hit-slop-after-x-2',
    'hit-slop-after-y-2',
    'hit-slop-debug',
    'hit-slop-after-debug',
]

describe('index.css and plugin.ts stay in sync', () => {
    it('emit the same utilities with the same resolved values, sides and pseudo', async () => {
        const css = await fromCss(CANDIDATES)
        const plugin = await fromPlugin(CANDIDATES)

        for (const cand of CANDIDATES) {
            const a = signature(css, cand)
            const b = signature(plugin, cand)

            expect(a.generated, `${cand}: missing from index.css`).toBe(true)
            expect(b.generated, `${cand}: missing from plugin`).toBe(true)
            expect(b, `${cand}: diverges between index.css and plugin`).toEqual(
                a
            )
        }
    })
})
