import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { resolveBuildPaths } from './env.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SIDE_EFFECT_STYLE_IMPORT_RE =
  /^[ \t]*import\s+['"][^'"]+\.(?:css|scss|sass|less|styl)['"];?[ \t]*\r?\n?/gm
const ALIAS_SPECIFIER_RE = /(from\s+|import\s*\(\s*|import\s+)(['"])@\/([^'"]+)\2/g

function toPosixRelative(fromDir, targetPath) {
  let rel = path.relative(fromDir, targetPath).split(path.sep).join('/')
  if (!rel.startsWith('.')) {
    rel = `./${rel}`
  }
  return rel
}

export function transformDeclarationContent(content, fileName, declarationRoot) {
  const fromDir = path.dirname(fileName)
  const withoutStyleImports = content.replace(SIDE_EFFECT_STYLE_IMPORT_RE, '')
  return withoutStyleImports.replace(ALIAS_SPECIFIER_RE, (_, prefix, quote, subpath) => {
    const resolvedTarget = path.join(declarationRoot, subpath)
    const relativePath = toPosixRelative(fromDir, resolvedTarget)
    return `${prefix}${quote}${relativePath}${quote}`
  })
}

export function emitDeclarations({
  tsconfigPath = path.join(root, 'tsconfig.build.json'),
  outDir = resolveBuildPaths().declarationDir,
} = {}) {
  const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile)
  if (configFile.error) {
    throw new Error(ts.formatDiagnostic(configFile.error, {
      getCanonicalFileName: (f) => f,
      getCurrentDirectory: () => root,
      getNewLine: () => '\n',
    }))
  }

  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    path.dirname(tsconfigPath),
    outDir ? { declarationDir: outDir } : undefined,
    tsconfigPath,
  )

  if (parsed.errors.length > 0) {
    throw new Error(ts.formatDiagnostics(parsed.errors, {
      getCanonicalFileName: (f) => f,
      getCurrentDirectory: () => root,
      getNewLine: () => '\n',
    }))
  }

  const declarationRoot = path.resolve(
    parsed.options.declarationDir || outDir || path.join(root, 'dist'),
  )
  const program = ts.createProgram(parsed.fileNames, parsed.options)

  let emittedCount = 0
  const emitResult = program.emit(undefined, (fileName, data, writeByteOrderMark) => {
    const output = fileName.endsWith('.d.ts')
      ? transformDeclarationContent(data, fileName, declarationRoot)
      : data
    fs.mkdirSync(path.dirname(fileName), { recursive: true })
    ts.sys.writeFile(fileName, output, writeByteOrderMark)
    if (fileName.endsWith('.d.ts')) {
      emittedCount += 1
    }
  })

  const diagnostics = ts.getPreEmitDiagnostics(program).concat(emitResult.diagnostics)
  const errors = diagnostics.filter((d) => d.category === ts.DiagnosticCategory.Error)
  if (errors.length > 0) {
    throw new Error(ts.formatDiagnostics(errors, {
      getCanonicalFileName: (f) => f,
      getCurrentDirectory: () => root,
      getNewLine: () => '\n',
    }))
  }

  return { declarationRoot, emittedCount }
}

export function dtsPlugin(options = {}) {
  return {
    name: 'rollup-emit-clean-dts',
    closeBundle() {
      emitDeclarations(options)
    },
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { declarationRoot, emittedCount } = emitDeclarations()
  console.log(`Emitted ${emittedCount} clean .d.ts files to ${path.relative(root, declarationRoot)}`)
}
