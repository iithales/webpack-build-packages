module.exports = {
  homepage: 'https://github.com/iithales/webpack-build-packages#readme',
  private: false,
  bugs: {
    url: 'https://github.com/iithales/webpack-build-packages/issues',
  },
  license: 'MIT',
  repository: {
    type: 'git',
    url: 'git+https://github.com/iithales/webpack-build-packages.git',
  },
  publishConfig: {
    access: 'public',
  },
  sideEffects: ['**/*.css', '**/*.scss'],
  main: 'lib/index.cjs',
  module: 'es/index.mjs',
  types: 'index.d.ts',
  style: 'style/index.css',
  exports: {
    '.': {
      require: './lib/index.cjs',
      import: './es/index.mjs',
      types: './index.d.ts',
    },
    './style.css': './style/index.css',
    './es': './es/index.mjs',
    './es/*': './es/*.mjs',
    './es/*.mjs': './es/*.mjs',
    './lib': './lib/index.cjs',
    './lib/*': './lib/*.cjs',
    './lib/*.cjs': './lib/*.cjs',
    './umd': './umd/nova-plus.js',
  },
}
