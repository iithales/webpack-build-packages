const fs = require('fs')
const path = require('path')
const rootPackage = require('../package.json')
const defaultPackage = require('./defaultConfig/package')
const { loadAppEnv } = require('./env')

const STRIP_FIELDS = ['scripts', 'devDependencies', 'jest']

function generateBundleMeta() {
  const { root, build } = loadAppEnv('production')
  const outputDir = build.outputDir
  fs.mkdirSync(outputDir, { recursive: true })

  const publishPackage = {
    ...rootPackage,
    ...defaultPackage,
  }

  for (const field of STRIP_FIELDS) {
    delete publishPackage[field]
  }

  const distPkgPath = path.join(outputDir, 'package.json')
  fs.writeFileSync(distPkgPath, `${JSON.stringify(publishPackage, null, 2)}\n`, 'utf8')

  const readmeSrc = path.join(root, 'README.md')
  if (fs.existsSync(readmeSrc)) {
    fs.copyFileSync(readmeSrc, path.join(outputDir, 'README.md'))
  }

  const licenseSrc = path.join(root, 'LICENSE')
  if (fs.existsSync(licenseSrc)) {
    fs.copyFileSync(licenseSrc, path.join(outputDir, 'LICENSE'))
  }
}

if (require.main === module) {
  generateBundleMeta()
}

module.exports = { generateBundleMeta }
