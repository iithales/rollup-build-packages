import fs from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import zlib from 'node:zlib'

const brotliCompressAsync = promisify(zlib.brotliCompress)

const DEFAULT_EXCLUDE = [
  /\.(?:br|gz|map)$/,
  /\.d\.ts$/,
  /(?:^|\/)(?:package\.json|README\.md|LICENSE)$/,
]

export function shouldCompress(fileName, exclude = DEFAULT_EXCLUDE) {
  return !exclude.some((pattern) =>
    pattern instanceof RegExp ? pattern.test(fileName) : fileName.includes(pattern),
  )
}

export function brotliCompressionPlugin({
  exclude = DEFAULT_EXCLUDE,
  quality = 11,
} = {}) {
  return {
    name: 'rollup-brotli-compression',
    async writeBundle(outputOptions, bundle) {
      const baseDir = outputOptions.dir || (outputOptions.file ? path.dirname(outputOptions.file) : null)
      if (!baseDir) return

      const targets = Object.keys(bundle).filter((fileName) => shouldCompress(fileName, exclude))
      await Promise.all(
        targets.map(async (fileName) => {
          const fullPath = path.join(baseDir, fileName)
          const content = await fs.readFile(fullPath)
          const compressed = await brotliCompressAsync(content, {
            params: {
              [zlib.constants.BROTLI_PARAM_QUALITY]: quality,
            },
          })
          await fs.writeFile(`${fullPath}.br`, compressed)
        }),
      )
    },
  }
}
