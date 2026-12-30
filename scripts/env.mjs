import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const parsed = {}
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIndex = line.indexOf('=')
    if (eqIndex <= 0) continue

    const key = line.slice(0, eqIndex).trim()
    let value = line.slice(eqIndex + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    parsed[key] = value
  }

  return parsed
}

export function loadBuildEnv(env = process.env) {
  const baseEnv = parseEnvFile(path.join(rootDir, '.env'))
  const localEnv = parseEnvFile(path.join(rootDir, '.env.local'))
  return {
    ...baseEnv,
    ...localEnv,
    ...env,
  }
}

export function resolveBuildPaths(env = process.env) {
  const merged = loadBuildEnv(env)
  const identify = merged.BUILD_IDENTIFY ?? merged.VITE_APP_BUILD_IDENTIFY ?? ''
  const outputName = merged.BUILD_OUTPUT_DIR ?? merged.VITE_APP_BUILD_OUTPUTDIR ?? 'dist'
  const relativeOutputDir = `${identify}${outputName}` || 'dist'
  const outputDir = path.resolve(rootDir, relativeOutputDir)
  const declarationSubdir = merged.BUILD_DECLARATION_DIR ?? ''
  const declarationDir = declarationSubdir
    ? path.resolve(outputDir, declarationSubdir)
    : outputDir

  return {
    rootDir,
    relativeOutputDir,
    outputDir,
    esDir: path.join(outputDir, 'es'),
    libDir: path.join(outputDir, 'lib'),
    declarationDir,
  }
}

export function cleanOutputDir(targetDir = resolveBuildPaths().outputDir) {
  fs.rmSync(targetDir, { recursive: true, force: true })
  return targetDir
}

export function cleanOutputPlugin({ outputDir = resolveBuildPaths().outputDir } = {}) {
  let cleaned = false
  return {
    name: 'rollup-clean-output-dir',
    buildStart() {
      if (!cleaned) {
        cleanOutputDir(outputDir)
        cleaned = true
      }
    },
  }
}
