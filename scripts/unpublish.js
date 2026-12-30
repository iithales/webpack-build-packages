const { spawn } = require('child_process')
const { name } = require('../package.json')

const unpublish = spawn('npm', ['unpublish', name, '--force'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

unpublish.on('error', (error) => {
  console.error('Failed to start npm unpublish:', error)
  process.exitCode = 1
})

unpublish.on('close', (code, signal) => {
  if (signal) {
    console.error(`npm unpublish was terminated by signal ${signal}`)
    process.exitCode = 1
  } else if (code !== 0) {
    process.exitCode = code || 1
  }
})
