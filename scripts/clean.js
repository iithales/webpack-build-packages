const fs = require('fs')
const { loadAppEnv } = require('./env')

const { build } = loadAppEnv()
fs.rmSync(build.outputDir, { recursive: true, force: true })
