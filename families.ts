export interface Family {
    name: string
    prefix: string
    pseudo: string
}

export const SIDES: (readonly [string, string[]])[] = [
    ['', ['t', 'r', 'b', 'l']],
    ['t', ['t']],
    ['r', ['r']],
    ['b', ['b']],
    ['l', ['l']],
    ['x', ['l', 'r']],
    ['y', ['t', 'b']],
]

export const FAMILIES: Family[] = [
    { name: 'hit-slop', prefix: '', pseudo: '::before' },
    { name: 'hit-slop-after', prefix: '-after', pseudo: '::after' },
]

export const DEBUG_PAINT: Record<string, string> = {
    backgroundColor: 'rgb(59 130 246 / 0.15)',
    outline: '1.5px dashed rgb(59 130 246 / 0.6)',
    outlineOffset: '-1.5px',
}
