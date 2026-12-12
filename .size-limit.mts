import { sizeLimit } from '@jubstaa/config/size-limit'

export default sizeLimit({
    css: { limit: '700 B', path: 'dist/index.css' },
    plugin: { limit: '850 B', path: 'dist/plugin.js' },
})
