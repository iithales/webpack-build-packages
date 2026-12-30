const path = require('path')
const webpack = require('webpack')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const { VueLoaderPlugin } = require('vue-loader')
const { loadAppEnv } = require('./env')

const appEnv = loadAppEnv()
const root = appEnv.root
const isProduction = process.env.NODE_ENV === 'production'
const styleLoaders = (preProcessor) => [
  isProduction ? MiniCssExtractPlugin.loader : 'vue-style-loader',
  { loader: 'css-loader', options: { importLoaders: preProcessor ? 2 : 1 } },
  { loader: 'postcss-loader', options: { postcssOptions: { plugins: ['postcss-preset-env'] } } },
  preProcessor,
].filter(Boolean)

// Keep framework and runtime dependencies external, as the Vite library build does.
const externalGlobals = { vue: 'Vue', 'vxe-table': 'VXETable', 'monaco-editor': 'monaco', sortablejs: 'Sortable', uuid: 'uuid' }
const externals = Object.fromEntries(
  Object.entries(externalGlobals).map(([request, rootName]) => [
    request,
    { commonjs: request, commonjs2: request, amd: request, root: rootName },
  ]),
)

module.exports = function createBaseConfig({ format, filename, library, outputSubdir }) {
  const clean = outputSubdir
    ? {
        keep(asset) {
          const normalized = asset.replace(/\\/g, '/')
          const isOwnedBundle = normalized.startsWith(`${outputSubdir}/`)
          const isOwnedStyle = normalized.startsWith(`style/${format}.css`)
          return !isOwnedBundle && !isOwnedStyle
        },
      }
    : false

  return {
    mode: isProduction ? 'production' : 'development',
    context: root,
    entry: { index: './packages/index.ts' },
    devtool: isProduction ? 'source-map' : 'cheap-module-source-map',
    externals: format === 'es' ? Object.keys(externalGlobals) : externals,
    externalsType: format === 'es' ? 'module' : 'umd',
    resolve: {
      extensions: ['.ts', '.tsx', '.js', '.vue'],
      alias: {
        '@': path.resolve(root, 'packages'),
        '@packages': path.resolve(root, 'packages/index.ts'),
        '@examples': path.resolve(root, 'examples'),
      },
    },
    module: {
      rules: [
        { test: /\.vue$/, loader: 'vue-loader' },
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: [
            { loader: 'babel-loader' },
            { loader: 'ts-loader', options: { appendTsSuffixTo: [/\.vue$/], transpileOnly: true } },
          ],
        },
        { test: /\.css$/i, use: styleLoaders() },
        { test: /\.s[ac]ss$/i, use: styleLoaders('sass-loader') },
        {
          test: /\.(png|jpe?g|gif|webp|svg|woff2?|ttf)$/i,
          type: 'asset/resource',
          generator: { filename: 'assets/[name][ext]' },
        },
      ],
    },
    output: {
      path: appEnv.build.outputDir,
      filename,
      chunkFilename: 'chunks/[name].[contenthash:8].js',
      clean,
      library,
      module: format === 'es',
      environment: { module: format === 'es' },
      globalObject: 'globalThis',
    },
    plugins: [
      new VueLoaderPlugin(),
      new MiniCssExtractPlugin({ filename: `style/${format}.css` }),
      new webpack.DefinePlugin(appEnv.clientEnv),
    ],
    optimization: { splitChunks: false, runtimeChunk: false },
    performance: { hints: false },
  }
}
