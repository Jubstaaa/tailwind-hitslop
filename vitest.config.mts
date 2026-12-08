import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        dir: 'test',
        forceRerunTriggers: [
            ...configDefaults.forceRerunTriggers,
            'dist/**',
            'index.css',
        ],
    },
})
