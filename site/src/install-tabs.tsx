import { Check, Copy, Terminal } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard'

import SectionHeading from './section-heading'

const TABS = [
    {
        id: 'bun',
        label: 'bun',
        code: "bun add tailwind-hitslop\n\n/* app.css */\n@import 'tailwindcss';\n@import 'tailwind-hitslop';",
    },
    {
        id: 'npm',
        label: 'npm',
        code: "npm install tailwind-hitslop\n\n/* app.css */\n@import 'tailwindcss';\n@import 'tailwind-hitslop';",
    },
] as const

export default function InstallTabs() {
    const [active, setActive] = useState<(typeof TABS)[number]['id']>('bun')
    const { copied, copy } = useCopyToClipboard()

    return (
        <section className="mx-auto max-w-4xl px-6 py-20">
            <SectionHeading
                icon={Terminal}
                index="01 / install"
                title="Install"
            />
            <Tabs
                value={active}
                onValueChange={value => {
                    setActive(value as (typeof TABS)[number]['id'])
                }}>
                <TabsList className="bg-zinc-900">
                    {TABS.map(tab => (
                        <TabsTrigger
                            key={tab.id}
                            className="hit-slop-y-1 font-mono active:scale-95"
                            value={tab.id}>
                            {tab.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
                {TABS.map(tab => (
                    <TabsContent key={tab.id} value={tab.id}>
                        <div className="relative mt-4 overflow-hidden rounded-xl border border-dashed border-zinc-800 bg-zinc-900/60">
                            <Button
                                aria-label={
                                    copied
                                        ? 'Copied'
                                        : `Copy the ${tab.label} install snippet`
                                }
                                className="hit-slop-2 absolute top-3 right-3 text-zinc-400 transition-all hover:text-zinc-100 active:scale-90"
                                size="icon-sm"
                                variant="ghost"
                                onClick={() => void copy(tab.code)}>
                                {copied ? (
                                    <Check className="text-blue-400" />
                                ) : (
                                    <Copy />
                                )}
                            </Button>
                            <pre className="overflow-x-auto p-5 pr-14 font-mono text-sm leading-relaxed text-zinc-300">
                                {tab.code}
                            </pre>
                        </div>
                    </TabsContent>
                ))}
            </Tabs>
            <div className="mt-6">
                <p className="mb-2 text-sm text-zinc-400">
                    On Tailwind v3? Skip the CSS import and register the plugin
                    instead — same package:
                </p>
                <div className="overflow-hidden rounded-xl border border-dashed border-zinc-800 bg-zinc-900/60">
                    <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed text-zinc-300">
                        {
                            "// tailwind.config.js\nmodule.exports = {\n    plugins: [require('tailwind-hitslop')],\n}"
                        }
                    </pre>
                </div>
            </div>
        </section>
    )
}
