import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveBuildPaths } from './env.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

export function generatePackageJson(outputDir = resolveBuildPaths().outputDir) {
  const rootPkg = readJson(path.join(root, 'package.json'))
  const defaultPkg = readJson(path.join(root, 'scripts/defaultConfig/package.json'))
  const omittedFields = readJson(path.join(root, 'scripts/defaultConfig/unpkg.json'))

  const publishPkg = { ...rootPkg, ...defaultPkg }
  for (const key of Object.keys(omittedFields)) {
    if (omittedFields[key]) {
      delete publishPkg[key]
    }
  }

  fs.mkdirSync(outputDir, { recursive: true })
  const targetPath = path.join(outputDir, 'package.json')
  fs.writeFileSync(targetPath, `${JSON.stringify(publishPkg, null, 2)}\n`, 'utf8')
  return targetPath
}

export function copyPackageDocs(outputDir = resolveBuildPaths().outputDir) {
  fs.mkdirSync(outputDir, { recursive: true })
  const docs = ['README.md', 'LICENSE']
  const copied = []

  for (const fileName of docs) {
    const src = path.join(root, fileName)
    if (fs.existsSync(src)) {
      const dest = path.join(outputDir, fileName)
      fs.copyFileSync(src, dest)
      copied.push(dest)
    }
  }

  return copied
}

export function generateBundlePlugin({ outputDir = resolveBuildPaths().outputDir } = {}) {
  return {
    name: 'rollup-generate-package-bundle',
    closeBundle() {
      generatePackageJson(outputDir)
      copyPackageDocs(outputDir)
    },
  }
}
