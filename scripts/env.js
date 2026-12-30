const fs = require('fs')
const path = require('path')
const dotenv = require('dotenv')

const root = path.resolve(__dirname, '..')

const DEFAULTS = {
  WEBPACK_APP_TITLE: 'Nova Plus',
  WEBPACK_APP_SERVER_PORT: '3000',
  WEBPACK_APP_SERVER_HOST: '0.0.0.0',
  WEBPACK_APP_SERVER_OPEN: 'false',
  WEBPACK_APP_BUILD_IDENTIFY: '',
  WEBPACK_APP_BUILD_OUTPUTDIR: 'dist',
  WEBPACK_APP_BUILD_DECLARATIONDIR: '',
}

function parseBoolean(value, fallback = false) {
  if (typeof value === 'boolean') return value
  if (typeof value !== 'string') return fallback
  const normalized = value.trim().toLowerCase()
  if (normalized === 'true') return true
  if (normalized === 'false') return false
  return fallback
}

function loadAppEnv(mode = process.env.NODE_ENV || 'development') {
  const loaded = { ...DEFAULTS }
  const envFiles = [
    '.env',
    `.env.${mode}`,
    '.env.local',
    `.env.${mode}.local`,
  ]

  for (const file of envFiles) {
    const filePath = path.resolve(root, file)
    if (fs.existsSync(filePath)) {
      const parsed = dotenv.parse(fs.readFileSync(filePath))
      Object.assign(loaded, parsed)
    }
  }

  // Real shell environment variables take highest precedence
  for (const key of Object.keys(loaded)) {
    if (process.env[key] !== undefined) {
      loaded[key] = process.env[key]
    }
  }

  const outputDirName = `${loaded.WEBPACK_APP_BUILD_IDENTIFY}${loaded.WEBPACK_APP_BUILD_OUTPUTDIR}` || 'dist'
  const outputDir = path.resolve(root, outputDirName)
  const declarationSubdir = loaded.WEBPACK_APP_BUILD_DECLARATIONDIR || ''
  const declarationDir = declarationSubdir ? path.resolve(outputDir, declarationSubdir) : outputDir

  // Only expose WEBPACK_APP_* keys to client bundles (never arbitrary secrets)
  const clientEnv = {}
  for (const [key, value] of Object.entries(loaded)) {
    if (key.startsWith('WEBPACK_APP_')) {
      clientEnv[`process.env.${key}`] = JSON.stringify(value)
    }
  }

  return {
    root,
    mode,
    raw: loaded,
    title: loaded.WEBPACK_APP_TITLE,
    server: {
      port: Number.parseInt(loaded.WEBPACK_APP_SERVER_PORT, 10) || 3000,
      host: loaded.WEBPACK_APP_SERVER_HOST || '0.0.0.0',
      open: parseBoolean(loaded.WEBPACK_APP_SERVER_OPEN, false),
    },
    build: {
      outputDirName,
      outputDir,
      declarationSubdir,
      declarationDir,
    },
    clientEnv,
  }
}

module.exports = { loadAppEnv }
