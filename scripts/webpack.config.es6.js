const createBaseConfig = require('./webpack.config.base')
const config = createBaseConfig({
  format: 'es',
  filename: 'es/[name].mjs',
  library: { type: 'module' },
  outputSubdir: 'es',
  preserveModules: true,
  injectCss: true,
})
config.experiments = { outputModule: true }
module.exports = config
