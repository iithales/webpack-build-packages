const path = require('path')
const webpack = require('webpack')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')
const TerserPlugin = require('terser-webpack-plugin')
const CompressionPlugin = require('compression-webpack-plugin')
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer')
const { VueLoaderPlugin } = require('vue-loader')
const pkg = require('../package.json')
const { loadAppEnv } = require('./env')
const { walkPackageFiles, createPerModuleExternals } = require('./entries')

const appEnv = loadAppEnv()
const root = appEnv.root
const packagesDir = path.resolve(root, 'packages')
const isProduction = process.env.NODE_ENV === 'production'
const currentYear = new Date().getFullYear()
const licenseBanner = [
  '/*!',
  ` * ${pkg.name} v${pkg.version}`,
  ` * (c) ${currentYear - 1}-${currentYear} ${pkg.author}`,
  ` * Released under the ${pkg.license} License.`,
  ' */',
].join('\n')

// Keep framework and runtime dependencies external, as the Vite library build does.
const externalGlobals = {
  vue: 'Vue',
  'vxe-table': 'VXETable',
  'monaco-editor': 'monaco',
  sortablejs: 'Sortable',
  uuid: 'uuid',
}
const externalPackages = Object.keys(externalGlobals)
const umdExternals = Object.fromEntries(
  Object.entries(externalGlobals).map(([request, rootName]) => [
    request,
    { commonjs: request, commonjs2: request, amd: request, root: rootName },
  ]),
)

module.exports = function createBaseConfig({
  format,
  filename,
  library,
  outputSubdir,
  preserveModules = false,
  injectCss = false,
  extractCssFilename = null,
}) {
  const shouldExtractCss = isProduction && !injectCss && Boolean(extractCssFilename)

  const styleLoaders = (preProcessor) => {
    if (shouldExtractCss) {
      return [
        { loader: MiniCssExtractPlugin.loader, options: { publicPath: '../' } },
        { loader: 'css-loader', options: { importLoaders: preProcessor ? 2 : 1 } },
        { loader: 'postcss-loader', options: { postcssOptions: { plugins: ['postcss-preset-env'] } } },
        preProcessor,
      ].filter(Boolean)
    }

    if (isProduction && injectCss) {
      return [
        require.resolve('./inject-css-loader.js'),
        {
          loader: 'css-loader',
          options: {
            exportType: 'string',
            esModule: false,
            importLoaders: preProcessor ? 2 : 1,
          },
        },
        { loader: 'postcss-loader', options: { postcssOptions: { plugins: ['postcss-preset-env'] } } },
        preProcessor,
      ].filter(Boolean)
    }

    return [
      'vue-style-loader',
      { loader: 'css-loader', options: { importLoaders: preProcessor ? 2 : 1 } },
      { loader: 'postcss-loader', options: { postcssOptions: { plugins: ['postcss-preset-env'] } } },
      preProcessor,
    ].filter(Boolean)
  }

  const clean = outputSubdir
    ? {
        keep(asset) {
          const normalized = asset.replace(/\\/g, '/')
          const isOwnedBundle = normalized.startsWith(`${outputSubdir}/`)
          const isOwnedStyle = extractCssFilename ? normalized.startsWith(extractCssFilename) : false
          return !isOwnedBundle && !isOwnedStyle
        },
      }
    : false

  const entry = preserveModules
    ? walkPackageFiles(packagesDir, packagesDir)
    : { index: './packages/index.ts' }

  const externals = preserveModules
    ? [createPerModuleExternals({ packagesDir, externalPackages, format })]
    : format === 'es'
      ? externalPackages
      : umdExternals

  const plugins = [
    new VueLoaderPlugin(),
    new webpack.DefinePlugin(appEnv.clientEnv),
  ]

  if (shouldExtractCss) {
    plugins.push(new MiniCssExtractPlugin({ filename: extractCssFilename }))
  }

  if (isProduction) {
    plugins.push(
      new webpack.BannerPlugin({
        banner: licenseBanner,
        raw: true,
        entryOnly: false,
      }),
      new CompressionPlugin({
        algorithm: 'brotliCompress',
        filename: '[path][base].br',
        test: /\.(js|mjs|cjs|css)$/i,
        threshold: 0,
        minRatio: 0.99,
        deleteOriginalAssets: false,
      }),
    )
  }

  if (isProduction && process.env.ANALYZE === 'true') {
    plugins.push(
      new BundleAnalyzerPlugin({
        analyzerMode: 'static',
        openAnalyzer: false,
        reportFilename: path.resolve(root, 'examples/assets/visualizer.html'),
      }),
    )
  }

  const minimizer = isProduction
    ? [
        new TerserPlugin({
          extractComments: false,
          terserOptions: {
            compress: {
              keep_infinity: true,
              drop_console: true,
              drop_debugger: true,
            },
            format: {
              comments: /^\**!|@preserve|@license|@cc_on/i,
            },
          },
        }),
        ...(shouldExtractCss ? [new CssMinimizerPlugin()] : []),
      ]
    : undefined

  return {
    mode: isProduction ? 'production' : 'development',
    context: root,
    entry,
    devtool: isProduction ? 'source-map' : 'cheap-module-source-map',
    externals,
    externalsType: format === 'es' ? 'module' : 'umd',
    resolve: {
      extensions: ['.ts', '.tsx', '.js', '.vue'],
      alias: {
        '@': packagesDir,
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
          type: isProduction && injectCss ? 'asset/inline' : 'asset/resource',
          ...(isProduction && injectCss ? {} : { generator: { filename: 'assets/[name][ext]' } }),
        },
      ],
    },
    output: {
      path: appEnv.build.outputDir,
      publicPath: isProduction && injectCss ? '' : 'auto',
      filename,
      chunkFilename: 'chunks/[name].[contenthash:8].js',
      clean,
      library,
      module: format === 'es',
      environment: { module: format === 'es' },
      globalObject: 'globalThis',
    },
    plugins,
    optimization: {
      splitChunks: false,
      runtimeChunk: false,
      ...(minimizer ? { minimizer } : {}),
    },
    performance: { hints: false },
  }
}
