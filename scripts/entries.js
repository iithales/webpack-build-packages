const fs = require('fs')
const path = require('path')

const PACKAGE_EXTENSIONS = ['.ts', '.tsx']
const STYLE_OR_ASSET_RE = /\.(css|s[ac]ss|less|png|jpe?g|gif|webp|svg|woff2?|ttf)$/i

function walkPackageFiles(dir, rootDir) {
  const entries = {}
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, item.name)
    if (item.isDirectory()) {
      if (item.name === 'assets' || item.name === 'style') continue
      Object.assign(entries, walkPackageFiles(fullPath, rootDir))
    } else if (
      item.isFile() &&
      PACKAGE_EXTENSIONS.some((ext) => item.name.endsWith(ext)) &&
      !item.name.endsWith('.d.ts') &&
      !item.name.endsWith('.spec.ts') &&
      !item.name.endsWith('.test.ts')
    ) {
      const rel = path.relative(rootDir, fullPath).replace(/\\/g, '/')
      const entryName = rel.replace(/\.(ts|tsx)$/, '')
      entries[entryName] = `./${path.posix.join('packages', rel)}`
    }
  }
  return entries
}

function resolveInternalModule(context, request, packagesDir) {
  if (!request || STYLE_OR_ASSET_RE.test(request)) return null

  let candidateBase = null
  if (request.startsWith('@/')) {
    candidateBase = path.resolve(packagesDir, request.slice(2))
  } else if (request === '@packages') {
    candidateBase = path.resolve(packagesDir, 'index')
  } else if (request.startsWith('.')) {
    candidateBase = path.resolve(context, request)
  } else {
    return null
  }

  const normalizedPackages = path.resolve(packagesDir)
  if (!candidateBase.startsWith(normalizedPackages)) return null

  const candidates = [
    candidateBase,
    ...PACKAGE_EXTENSIONS.map((ext) => `${candidateBase}${ext}`),
    ...PACKAGE_EXTENSIONS.map((ext) => path.join(candidateBase, `index${ext}`)),
  ]

  for (const filePath of candidates) {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath)
      if (PACKAGE_EXTENSIONS.includes(ext)) {
        return filePath
      }
    }
  }
  return null
}

function createPerModuleExternals({ packagesDir, externalPackages, format }) {
  const ext = format === 'es' ? '.mjs' : '.cjs'
  const externalType = format === 'es' ? 'module' : 'commonjs2'

  return function perModuleExternal({ context, request }, callback) {
    if (!request) return callback()

    // Never externalize CSS/SCSS/assets so Webpack loaders process them
    if (STYLE_OR_ASSET_RE.test(request)) {
      return callback()
    }

    // Externalize third-party peer/runtime dependencies
    for (const pkg of externalPackages) {
      if (request === pkg || request.startsWith(`${pkg}/`)) {
        return callback(null, `${externalType} ${request}`)
      }
    }

    // Externalize internal relative/@/ imports to sibling built modules
    if (context && path.resolve(context).startsWith(path.resolve(packagesDir))) {
      const resolvedFile = resolveInternalModule(context, request, packagesDir)
      if (resolvedFile) {
        const relWithoutExt = path
          .relative(context, resolvedFile)
          .replace(/\\/g, '/')
          .replace(/\.(ts|tsx)$/, '')
        const normalizedRel = relWithoutExt.startsWith('.') ? relWithoutExt : `./${relWithoutExt}`
        return callback(null, `${externalType} ${normalizedRel}${ext}`)
      }
    }

    return callback()
  }
}

module.exports = {
  walkPackageFiles,
  createPerModuleExternals,
}
