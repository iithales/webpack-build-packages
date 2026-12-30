const createBaseConfig = require('./webpack.config.base')
const { loadAppEnv } = require('./env')

const appEnv = loadAppEnv('development')
const config = createBaseConfig({ format: 'dev', filename: 'dev/[name].js', library: undefined })
config.entry = { app: './examples/main.ts' }
config.output.path = undefined
config.devServer = {
  port: appEnv.server.port,
  hot: true,
  host: appEnv.server.host,
  open: appEnv.server.open,
}
module.exports = config
