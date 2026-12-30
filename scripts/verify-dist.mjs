import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import Module, { createRequire, register } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import zlib from 'node:zlib'
import ts from 'typescript'
import { resolveBuildPaths } from './env.mjs'

const { outputDir, esDir, libDir, declarationDir } = resolveBuildPaths()

function walkFiles(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkFiles(fullPath, results)
    } else {
      results.push(fullPath)
    }
  }
  return results
}

function assertExports(mod, label) {
  assert.equal(typeof mod.default?.install, 'function', `${label}: default.install should be a function`)
  for (const name of ['CodeXpert', 'JsonVirtualTable', 'JsonForm']) {
    assert.ok(mod[name], `${label}: missing named export ${name}`)
    assert.equal(mod[name].name, name, `${label}: ${name}.name mismatch`)
    assert.equal(mod.default[name], mod[name], `${label}: default.${name} mismatch`)
  }

  const registeredComponents = []
  let usedPlugins = 0
  mod.default.install({
    use() {
      usedPlugins += 1
    },
    component(name) {
      registeredComponents.push(name)
    },
  })
  assert.equal(usedPlugins, 1, `${label}: install should register vxe-table once`)
  assert.deepEqual(
    registeredComponents.sort(),
    ['CodeXpert', 'JsonForm', 'JsonVirtualTable'],
    `${label}: install should register all public components`,
  )
}

async function verifyEsmEntry() {
  if (typeof register === 'function') {
    register(
      'data:text/javascript,' +
        encodeURIComponent(
          'export async function resolve(specifier, context, nextResolve) {' +
            'if (specifier === "monaco-editor") return { url: "data:text/javascript,export const editor={};export const languages={};", shortCircuit: true };' +
            'return nextResolve(specifier, context);' +
            '}',
        ),
    )
  }

  const esEntry = path.join(esDir, 'index.mjs')
  assert.ok(fs.existsSync(esEntry), `Missing ESM entry: ${esEntry}`)
  const mod = await import(`${pathToFileURL(esEntry).href}?smoke=1`)
  assertExports(mod, 'ESM')
}

function verifyCjsEntry() {
  const cjsEntry = path.join(libDir, 'index.js')
  assert.ok(fs.existsSync(cjsEntry), `Missing CJS entry: ${cjsEntry}`)

  const req = createRequire(import.meta.url)
  const originalLoad = Module._load
  Module._load = function patchedLoad(request, parent, isMain) {
    if (request === 'monaco-editor') {
      return { editor: {}, languages: {} }
    }
    return originalLoad.call(this, request, parent, isMain)
  }

  try {
    const mod = req(cjsEntry)
    assertExports(mod, 'CJS')
  } finally {
    Module._load = originalLoad
  }
}

async function verifyCssInjectionAndExternalization() {
  const esIndexSource = fs.readFileSync(path.join(esDir, 'index.mjs'), 'utf8')
  const codeXpertSource = fs.readFileSync(path.join(esDir, 'components/code-xpert/index.mjs'), 'utf8')
  assert.match(esIndexSource, /["']vxe-table["']/, 'vxe-table must remain externalized')
  assert.match(codeXpertSource, /["']monaco-editor["']/, 'monaco-editor must remain externalized')
  assert.match(codeXpertSource, /["']vue["']/, 'vue must remain externalized')

  const injected = []
  globalThis.document = {
    createElement: (tag) => ({
      tag,
      attrs: {},
      text: '',
      setAttribute(k, v) {
        this.attrs[k] = v
      },
      appendChild(node) {
        this.text += node
      },
    }),
    createTextNode: (text) => text,
    head: {
      appendChild(el) {
        injected.push(el)
      },
    },
  }

  try {
    const styleModPath = path.join(esDir, 'components/code-xpert/style/editor-style.scss.mjs')
    await import(`${pathToFileURL(styleModPath).href}?dom-smoke=1`)
    assert.ok(injected.length >= 1, 'Expected stylesheet injection to append <style> tag in DOM environment')
    assert.ok(injected[0].text.includes('.np-editor'), 'Injected CSS should contain compiled .np-editor rules')
  } finally {
    delete globalThis.document
  }
}

function verifyBrotliArtifacts() {
  for (const relPath of ['es/index.mjs', 'lib/index.js', 'es/_vendor/vxe-table/lib/style.css.mjs']) {
    const fullPath = path.join(outputDir, relPath)
    const brPath = `${fullPath}.br`
    assert.ok(fs.existsSync(brPath), `Missing Brotli artifact: ${brPath}`)
    const original = fs.readFileSync(fullPath)
    const decompressed = zlib.brotliDecompressSync(fs.readFileSync(brPath))
    assert.ok(original.equals(decompressed), `Brotli roundtrip mismatch for ${relPath}`)
  }
}

function verifyDeclarations() {
  const dtsFiles = walkFiles(declarationDir).filter((file) => file.endsWith('.d.ts'))
  assert.ok(dtsFiles.length > 0, `No .d.ts files found in ${declarationDir}`)

  for (const file of dtsFiles) {
    const content = fs.readFileSync(file, 'utf8')
    assert.doesNotMatch(
      content,
      /import\s+['"][^'"]+\.(?:css|scss|sass|less|styl)['"]/,
      `Side-effect stylesheet import leaked into ${file}`,
    )
    assert.doesNotMatch(
      content,
      /(?:from\s+|import\s*\(\s*|import\s+)['"]@\//,
      `Unresolved @/ alias leaked into ${file}`,
    )
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-plus-dts-check-'))
  const consumerFile = path.join(tmpDir, 'consumer.ts')
  const normalizedOut = outputDir.split(path.sep).join('/')
  fs.writeFileSync(
    consumerFile,
    [
      `import NovaPlus, { CodeXpert, JsonVirtualTable, JsonForm } from '${normalizedOut}'`,
      `import type { JsonVirtualProps, VxeGridListeners, CompletionItem } from '${normalizedOut}'`,
      'export { NovaPlus, CodeXpert, JsonVirtualTable, JsonForm }',
      'export type { JsonVirtualProps, VxeGridListeners, CompletionItem }',
    ].join('\n'),
    'utf8',
  )

  try {
    const program = ts.createProgram([consumerFile], {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      esModuleInterop: true,
      moduleResolution: ts.ModuleResolutionKind.NodeJs,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
    })
    const errors = ts
      .getPreEmitDiagnostics(program)
      .filter((d) => d.category === ts.DiagnosticCategory.Error)
    if (errors.length > 0) {
      throw new Error(
        ts.formatDiagnostics(errors, {
          getCanonicalFileName: (f) => f,
          getCurrentDirectory: () => tmpDir,
          getNewLine: () => '\n',
        }),
      )
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

function verifyPackageAndTarball() {
  const pkgPath = path.join(outputDir, 'package.json')
  assert.ok(fs.existsSync(pkgPath), `Missing ${pkgPath}`)
  assert.ok(fs.existsSync(path.join(outputDir, 'README.md')), 'Missing README.md in output dir')

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
  assert.equal(pkg.private, false, 'Publishable package.json must have private: false')
  assert.equal(pkg.scripts, undefined, 'Publishable package.json must omit scripts')
  assert.equal(pkg.devDependencies, undefined, 'Publishable package.json must omit devDependencies')
  assert.ok(pkg.dependencies?.['monaco-editor'], 'Runtime dependencies must be preserved')
  assert.ok(pkg.peerDependencies?.vue && pkg.peerDependencies?.['vxe-table'], 'Peer dependencies must be preserved')

  const packJson = execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: outputDir,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })
  const [{ files }] = JSON.parse(packJson)
  const paths = new Set(files.map((f) => f.path))

  for (const required of [
    'package.json',
    'README.md',
    'index.d.ts',
    'es/index.mjs',
    'lib/index.js',
    'es/_vendor/vxe-table/lib/style.css.mjs',
    'lib/_vendor/vxe-table/lib/style.css.js',
  ]) {
    assert.ok(paths.has(required), `npm pack tarball missing required file: ${required}`)
  }

  for (const packedPath of paths) {
    assert.doesNotMatch(
      packedPath,
      /^(?:scripts|examples|packages|tests|node_modules)\/|^\.env/,
      `Unexpected non-distributable file in tarball: ${packedPath}`,
    )
  }
}

async function main() {
  assert.ok(fs.existsSync(outputDir), `Build output directory not found: ${outputDir}. Run "npm run build" first.`)
  await verifyEsmEntry()
  verifyCjsEntry()
  await verifyCssInjectionAndExternalization()
  verifyBrotliArtifacts()
  verifyDeclarations()
  verifyPackageAndTarball()
  console.log(`All dist smoke tests passed for ${path.relative(process.cwd(), outputDir)}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
}
