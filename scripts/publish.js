const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')
const { loadAppEnv } = require('./env')

const { build } = loadAppEnv('production')
const packagePath = build.outputDir
const distPkgJson = path.join(packagePath, 'package.json')

if (!fs.existsSync(distPkgJson)) {
  console.error(`Publish aborted: missing ${distPkgJson}. Run "npm run build" first.`)
  process.exit(1)
}

const otp = process.env.NPM_OTP
const isDryRun = process.env.NPM_DRY_RUN === 'true' || process.argv.includes('--dry-run')
const publishArgs = ['publish', '--access=public']

if (otp) {
  publishArgs.push(`--otp=${otp}`)
}

if (isDryRun) {
  publishArgs.push('--dry-run')
}

const publish = spawn('npm', publishArgs, {
  cwd: packagePath,
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

publish.on('error', (error) => {
  console.error('Failed to start npm publish:', error)
  process.exitCode = 1
})

publish.on('close', (code, signal) => {
  if (signal) {
    console.error(`npm publish was terminated by signal ${signal}`)
    process.exitCode = 1
  } else if (code !== 0) {
    process.exitCode = code || 1
  }
})
