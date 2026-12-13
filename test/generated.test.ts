import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { buildCss } from '../scripts/generate-css'

it('keeps index.css identical to the generated output (run `bun run generate`)', () => {
    const committed = readFileSync(
        new URL('../index.css', import.meta.url),
        'utf8'
    )

    expect(committed).toBe(buildCss())
})
