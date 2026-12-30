const createBaseConfig = require('./webpack.config.base')
module.exports = createBaseConfig({
  format: 'umd',
  filename: 'umd/nova-plus.js',
  library: { name: 'NovaPlus', type: 'umd', umdNamedDefine: true },
  outputSubdir: 'umd',
  extractCssFilename: 'style/index.css',
})
