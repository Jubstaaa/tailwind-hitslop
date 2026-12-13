import { DEBUG_PAINT, EDGES, FAMILIES, SIDES, slopVar } from './families'

interface PluginAPI {
    addBase: (base: Record<string, RuleObject>) => void
    addUtilities: (utilities: Record<string, RuleObject>) => void
    matchUtilities: (
        utilities: Record<string, (value: string) => RuleObject>,
        options?: { type?: 'length'[]; values?: Record<string, string> }
    ) => void
    theme: {
        (path: 'spacing'): Record<string, string>
        (path: string, defaultValue?: string): string
    }
}

interface RuleObject {
    [key: string]: RuleObject | string
}

function area(prefix: string): RuleObject {
    return {
        ...Object.fromEntries(
            EDGES.map(side => [slopVar(prefix, side), 'inherit'])
        ),
        borderRadius: 'inherit',
        bottom: `calc(var(${slopVar(prefix, 'b')}, 0px) * -1)`,
        content: '""',
        left: `calc(var(${slopVar(prefix, 'l')}, 0px) * -1)`,
        pointerEvents: 'inherit',
        position: 'absolute',
        right: `calc(var(${slopVar(prefix, 'r')}, 0px) * -1)`,
        top: `calc(var(${slopVar(prefix, 't')}, 0px) * -1)`,
    }
}

function hitSlop({
    addBase,
    addUtilities,
    matchUtilities,
    theme,
}: PluginAPI): void {
    addBase(
        Object.fromEntries(
            FAMILIES.flatMap(({ prefix }) =>
                EDGES.map(side => [
                    `@property ${slopVar(prefix, side)}`,
                    {
                        inherits: 'false',
                        initialValue: '0px',
                        syntax: "'<length>'",
                    },
                ])
            )
        )
    )
    const spacing = theme('spacing')

    for (const { name, prefix, pseudo } of FAMILIES) {
        for (const [suffix, sides] of SIDES) {
            const utility = suffix ? `${name}-${suffix}` : name
            const values = suffix
                ? { ...spacing }
                : { ...spacing, DEFAULT: theme('spacing.2', '0.5rem') }

            matchUtilities(
                { [utility]: value => sided(prefix, pseudo, sides, value) },
                { type: ['length'], values }
            )
        }
    }

    addUtilities({
        '.hit-slop-after-debug': { '&::after': DEBUG_PAINT },
        '.hit-slop-debug': { '&::before': DEBUG_PAINT },
    })
}

function sided(
    prefix: string,
    pseudo: string,
    sides: string[],
    value: string
): RuleObject {
    const vars: RuleObject = {}

    for (const s of sides) {
        vars[slopVar(prefix, s)] = value
    }

    return {
        ':where(&)': { position: 'relative' },
        ...vars,
        [`&${pseudo}`]: area(prefix),
    }
}

export = hitSlop
