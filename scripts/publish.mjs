import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export function resolveOutputDir(env = process.env) {
  const identify = env.BUILD_IDENTIFY ?? ''
  const outputDir = env.BUILD_OUTPUT_DIR ?? 'dist'
  return path.resolve(root, `${identify}${outputDir}`)
}

export function buildPublishArgs({ otp = process.env.NPM_OTP, extraArgs = [] } = {}) {
  const args = ['publish', '--access=public']
  if (otp) {
    args.push(`--otp=${otp}`)
  }
  return [...args, ...extraArgs]
}

export function runPublish({
  outputDir = resolveOutputDir(),
  otp = process.env.NPM_OTP,
  extraArgs = process.argv.slice(2),
} = {}) {
  const packageJsonPath = path.join(outputDir, 'package.json')
  if (!fs.existsSync(packageJsonPath)) {
    console.error(`Missing publishable package.json at ${packageJsonPath}. Run "npm run build" first.`)
    process.exitCode = 1
    return
  }

  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
  if (pkg.private) {
    console.error(`Refusing to publish private package at ${packageJsonPath}.`)
    process.exitCode = 1
    return
  }

  const publishArgs = buildPublishArgs({ otp, extraArgs })
  const child = spawn('npm', publishArgs, {
    cwd: outputDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  child.on('error', (error) => {
    console.error('Failed to start npm publish:', error)
    process.exitCode = 1
  })

  child.on('close', (code, signal) => {
    if (signal) {
      console.error(`npm publish was terminated by signal ${signal}`)
      process.exitCode = 1
    } else if (code !== 0) {
      process.exitCode = code || 1
    }
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runPublish()
}
