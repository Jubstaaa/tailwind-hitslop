import postcss from 'postcss'

export function own(css: string, selector: string): string {
    const found: string[] = []

    postcss.parse(css).walkRules(r => {
        if (r.selector !== selector) {
            return
        }

        r.each(node => {
            if (node.type === 'decl') {
                found.push(node.toString())
            }
        })
    })

    return found.join(';\n')
}

export function registrations(css: string): Map<string, string> {
    const found = new Map<string, string>()

    postcss.parse(css).walkAtRules('property', r => {
        const decls: string[] = []

        r.walkDecls(d => {
            decls.push(`${d.prop}: ${d.value}`)
        })
        found.set(r.params, decls.sort().join('; '))
    })

    return found
}

export function rule(css: string, selector: string): string {
    const found: string[] = []

    postcss.parse(css).walkRules(r => {
        if (r.parent?.type === 'rule') {
            return
        }

        if (
            r.selectors.some(
                s => s === selector || s.startsWith(`${selector}:`)
            )
        ) {
            found.push(r.toString())
        }
    })

    return found.join('\n')
}

export const SLOP_VARS = ['', '-after'].flatMap(prefix =>
    ['t', 'r', 'b', 'l'].map(side => `--tw-hit-slop${prefix}-${side}`)
)

export const NON_INHERITED_LENGTH =
    "inherits: false; initial-value: 0px; syntax: '<length>'"
