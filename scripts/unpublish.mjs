import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export function runUnpublish({ extraArgs = process.argv.slice(2) } = {}) {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  const versionArg = extraArgs.find((arg) => !arg.startsWith('-'))
  const flagArgs = extraArgs.filter((arg) => arg.startsWith('-'))
  const target = versionArg ? `${rootPkg.name}@${versionArg}` : rootPkg.name
  const unpublishArgs = ['unpublish', target, '--force', ...flagArgs]

  const child = spawn('npm', unpublishArgs, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  child.on('error', (error) => {
    console.error('Failed to start npm unpublish:', error)
    process.exitCode = 1
  })

  child.on('close', (code, signal) => {
    if (signal) {
      console.error(`npm unpublish was terminated by signal ${signal}`)
      process.exitCode = 1
    } else if (code !== 0) {
      process.exitCode = code || 1
    }
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runUnpublish()
}
