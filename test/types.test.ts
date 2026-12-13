import type { Config as V4Config } from 'tailwindcss'
import type { Config as V3Config } from 'tailwindcss-v3/types/config'

import { describe, expectTypeOf, it } from 'vitest'

import hitslop from '../plugin'

describe('plugin types', () => {
    it('fits a typed Tailwind v3 config', () => {
        expectTypeOf(hitslop).toExtend<
            NonNullable<V3Config['plugins']>[number]
        >()
        const config: V3Config = { content: [], plugins: [hitslop] }

        expectTypeOf(config).toEqualTypeOf<V3Config>()
    })

    it('fits a typed Tailwind v4 config', () => {
        expectTypeOf(hitslop).toExtend<
            NonNullable<V4Config['plugins']>[number]
        >()
        const config: V4Config = { content: [], plugins: [hitslop] }

        expectTypeOf(config).toEqualTypeOf<V4Config>()
    })
})
