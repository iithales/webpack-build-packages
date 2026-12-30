const fs = require('fs')
const path = require('path')

const outputDir = path.resolve(__dirname, '../dist')
fs.rmSync(outputDir, { recursive: true, force: true })
