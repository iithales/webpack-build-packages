const createBaseConfig = require('./webpack.config.base')
const config = createBaseConfig({ format: 'dev', filename: 'dev/[name].js', library: undefined })
config.entry = { app: './examples/main.ts' }
config.output.path = undefined
config.devServer = { port: 3000, hot: true, host: 'localhost', open: true }
module.exports = config
