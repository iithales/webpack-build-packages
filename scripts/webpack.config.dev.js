const path = require('path')
const webpack = require('webpack')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const ESLintPlugin = require('eslint-webpack-plugin')
const MonacoWebpackPlugin = require('monaco-editor-webpack-plugin')
const AutoImport = require('unplugin-auto-import/webpack')
const Components = require('unplugin-vue-components/webpack')
const { ElementPlusResolver } = require('unplugin-vue-components/resolvers')
const Icons = require('unplugin-icons/webpack')
const IconsResolver = require('unplugin-icons/resolver')
const createBaseConfig = require('./webpack.config.base')
const { loadAppEnv } = require('./env')

const appEnv = loadAppEnv('development')
const config = createBaseConfig({
  format: 'dev',
  filename: '[name].js',
  library: undefined,
})

config.mode = 'development'
config.entry = { app: './examples/main.ts' }
config.externals = {}
config.output.path = path.resolve(appEnv.root, '.tmp/dev')
config.output.publicPath = '/'
config.output.library = undefined
config.output.module = false
config.output.environment = undefined

config.plugins.push(
  new HtmlWebpackPlugin({
    template: path.resolve(appEnv.root, 'public/index.html'),
    title: appEnv.title,
  }),
  new ESLintPlugin({
    extensions: ['js', 'ts', 'tsx', 'vue'],
    files: ['packages', 'examples'],
    failOnError: false,
  }),
  new webpack.DefinePlugin({
    __VUE_OPTIONS_API__: JSON.stringify(true),
    __VUE_PROD_DEVTOOLS__: JSON.stringify(false),
  }),
  new MonacoWebpackPlugin({
    languages: ['javascript', 'typescript', 'json', 'css', 'html', 'sql'],
  }),
  AutoImport({
    imports: ['vue'],
    resolvers: [
      ElementPlusResolver(),
      IconsResolver({ prefix: 'Icon' }),
    ],
    dts: path.resolve(appEnv.root, 'auto-imports.d.ts'),
  }),
  Components({
    resolvers: [
      IconsResolver({ enabledCollections: ['ep'] }),
      ElementPlusResolver(),
    ],
    dts: path.resolve(appEnv.root, 'components.d.ts'),
  }),
  Icons({
    autoInstall: false,
  }),
)

config.devServer = {
  port: appEnv.server.port,
  hot: true,
  host: appEnv.server.host,
  open: appEnv.server.open,
  historyApiFallback: true,
  static: [
    {
      directory: path.resolve(appEnv.root, 'examples/assets'),
      publicPath: '/assets',
    },
  ],
}

module.exports = config
