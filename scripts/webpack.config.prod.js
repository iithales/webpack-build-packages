const createBaseConfig = require('./webpack.config.base')
module.exports = createBaseConfig({
  format: 'cjs',
  filename: 'lib/[name].cjs',
  library: { type: 'commonjs2' },
  outputSubdir: 'lib',
  preserveModules: true,
  injectCss: true,
})
