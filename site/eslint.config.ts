import { react } from '@jubstaa/config/eslint/react'
import { defineConfig, globalIgnores } from 'eslint/config'
import { join } from 'node:path'

export default defineConfig([
    globalIgnores(['dist']),
    ...react({
        generated: ['src/components/ui/**'],
        tailwindEntry: join(import.meta.dirname, 'src/index.css'),
        tsconfigRootDir: import.meta.dirname,
    }),
    {
        rules: {
            'better-tailwindcss/no-unknown-classes': [
                'error',
                { ignore: ['^blueprint-(grid|glow)$', '^animate-rise$'] },
            ],
            'jsx-a11y/label-has-associated-control': [
                'error',
                { controlComponents: ['Switch'] },
            ],
        },
    },
])
