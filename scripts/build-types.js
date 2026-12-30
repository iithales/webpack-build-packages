const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const { loadAppEnv } = require('./env')

const appEnv = loadAppEnv('production')
const declarationDir = appEnv.build.declarationDir
const vueTscBin = path.resolve(
  appEnv.root,
  'node_modules/.bin',
  process.platform === 'win32' ? 'vue-tsc.cmd' : 'vue-tsc',
)

fs.mkdirSync(declarationDir, { recursive: true })

execFileSync(
  vueTscBin,
  [
    '-p',
    path.resolve(appEnv.root, 'tsconfig.build.json'),
    '--declaration',
    '--declarationMap',
    '--emitDeclarationOnly',
    '--outDir',
    declarationDir,
    '--declarationDir',
    declarationDir,
  ],
  {
    cwd: appEnv.root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  },
)

function walkDtsFiles(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkDtsFiles(fullPath))
    } else if (entry.isFile() && entry.name.endsWith('.d.ts')) {
      results.push(fullPath)
    }
  }
  return results
}

function rewriteAliases(filePath, rootDir) {
  const original = fs.readFileSync(filePath, 'utf8')
  const fileDir = path.dirname(filePath)
  const rewritten = original.replace(
    /((?:from|import\s*\()\s*['"])@\/([^'"]+)(['"])/g,
    (_, prefix, target, quote) => {
      const absTarget = path.join(rootDir, target)
      let rel = path.relative(fileDir, absTarget).replace(/\\/g, '/')
      if (!rel.startsWith('.')) {
        rel = `./${rel}`
      }
      return `${prefix}${rel}${quote}`
    },
  )
  if (rewritten !== original) {
    fs.writeFileSync(filePath, rewritten, 'utf8')
  }
}

for (const dtsFile of walkDtsFiles(declarationDir)) {
  rewriteAliases(dtsFile, declarationDir)
}
