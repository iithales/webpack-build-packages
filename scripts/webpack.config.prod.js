const createBaseConfig = require('./webpack.config.base')
module.exports = createBaseConfig({ format: 'cjs', filename: 'lib/index.cjs', library: { type: 'commonjs2' }, outputSubdir: 'lib' })
