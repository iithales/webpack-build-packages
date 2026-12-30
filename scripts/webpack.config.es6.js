const createBaseConfig = require('./webpack.config.base')
const config = createBaseConfig({ format: 'es', filename: 'es/index.mjs', library: { type: 'module' }, outputSubdir: 'es' })
config.experiments = { outputModule: true }
module.exports = config
