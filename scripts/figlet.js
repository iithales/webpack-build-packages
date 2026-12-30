const figlet = require('figlet')
const { loadAppEnv } = require('./env')
const { name, version, author, description } = require('../package.json')

const { build } = loadAppEnv('production')
const columns = process.stdout.columns || 80

function centerLine(line) {
  const diff = Math.floor((columns - line.length) / 2)
  return ' '.repeat(diff > 0 ? diff : 0) + line
}

function getCurrentTime() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

const art = figlet.textSync(name.replace(/-/g, ' '), {
  font: 'Standard',
  horizontalLayout: 'default',
})
const centeredArt = art.split('\n').map(centerLine).join('\n')

const isBuild = process.argv[2] === 'true'
const headerTokens = ['The', name, 'Version', version, 'ESM', 'CJS', 'UMD']
if (!isBuild) {
  headerTokens.push('upload', 'success')
}
const underlineTokens = headerTokens.map((token) => '='.repeat(token.length))
const timeLabel = isBuild ? 'build time' : 'upload time'

const summaryLines = [
  headerTokens.join(' '),
  underlineTokens.join(' '),
  description,
  `build output is located in root/${build.outputDirName}`,
  `${timeLabel}: ${getCurrentTime()}  author: ${author}`,
]

const centeredSummary = summaryLines.map(centerLine).join('\n')
console.log(`${centeredArt}\n\n${centeredSummary}`)
