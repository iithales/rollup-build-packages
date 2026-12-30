import './polyfill-crypto.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import alias from '@rollup/plugin-alias'
import { babel } from '@rollup/plugin-babel'
import commonjs from '@rollup/plugin-commonjs'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import replace from '@rollup/plugin-replace'
import terser from '@rollup/plugin-terser'
import typescript from '@rollup/plugin-typescript'
import postcss from 'rollup-plugin-postcss'
import { visualizer } from 'rollup-plugin-visualizer'
import vue from 'unplugin-vue/rollup'
import { dtsPlugin } from './build-dts.mjs'
import { cleanOutputPlugin, resolveBuildPaths } from './env.mjs'
import { generateBundlePlugin } from './package-bundle.mjs'
import { brotliCompressionPlugin } from './rollup-plugin-brotli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const { name, version, author, dependencies, peerDependencies } = pkg
const externalPackages = Object.keys({ ...dependencies, ...peerDependencies })
const external = (id) => !id.endsWith('.css') && externalPackages.some((dep) => id === dep || id.startsWith(`${dep}/`))

function toPascalCaseGlobals(packages) {
  return Object.fromEntries(
    packages.map((dep) => {
      const camel = dep.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
      return [dep, camel.charAt(0).toUpperCase() + camel.slice(1)]
    }),
  )
}

const globals = toPascalCaseGlobals(externalPackages)
const currentYear = new Date().getFullYear()
const banner =
  '/*!\n' +
  ` * ${name} v${version}\n` +
  ` * (c) ${currentYear - 1}-${currentYear} ${author}\n` +
  ' * Released under the MIT License.\n' +
  ' */'

function createCssInjector(cssVariableName) {
  return `(function(){try{if(typeof document!=='undefined'){var e=document.createElement('style');e.setAttribute('data-nova-plus','');e.appendChild(document.createTextNode(${cssVariableName}));document.head.appendChild(e);}}catch(e){}})();`
}

function createEntryFileNames(ext) {
  return (chunkInfo) => {
    const normalizedName = chunkInfo.name.replace(/(^|\/)node_modules\//g, '$1_vendor/')
    return `${normalizedName}.${ext}`
  }
}

export function createRollupConfig({
  input = path.join(root, 'packages/index.ts'),
  mode = process.env.NODE_ENV ?? 'production',
  extractCss = process.env.EXTRACT_CSS === 'true',
  emitDts = mode === 'production',
  emitPackageFiles = mode === 'production',
  clean = mode === 'production',
  compress = mode === 'production' && process.env.COMPRESS !== 'false',
  analyze = mode === 'production' && process.env.ANALYZE !== 'false',
} = {}) {
  const isProd = mode === 'production'
  const { outputDir, esDir, libDir, declarationDir } = resolveBuildPaths()
  const sharedOutput = {
    preserveModules: true,
    preserveModulesRoot: path.join(root, 'packages'),
    exports: 'named',
    globals,
    assetFileNames: 'assets/[name].[ext]',
    sourcemap: true,
    banner,
    ...(isProd ? { compact: true, minifyInternalExports: true } : {}),
  }

  return {
    input,
    external,
    output: [
      {
        ...sharedOutput,
        dir: esDir,
        format: 'es',
        entryFileNames: createEntryFileNames('mjs'),
        plugins: analyze
          ? [
              visualizer({
                filename: path.join(root, 'examples/assets/visualizer.html'),
                title: `${name} Bundle Visualizer`,
                template: 'treemap',
                gzipSize: true,
                brotliSize: true,
              }),
            ]
          : [],
      },
      {
        ...sharedOutput,
        dir: libDir,
        format: 'cjs',
        entryFileNames: createEntryFileNames('js'),
      },
    ],
    plugins: [
      ...(clean ? [cleanOutputPlugin({ outputDir })] : []),
      alias({ entries: [{ find: '@', replacement: path.join(root, 'packages') }] }),
      replace({ preventAssignment: true, values: { 'process.env.NODE_ENV': JSON.stringify(mode) } }),
      vue({ isProduction: isProd }),
      nodeResolve({ extensions: ['.mjs', '.js', '.json', '.ts', '.tsx', '.jsx', '.vue'] }),
      commonjs(),
      postcss({
        extensions: ['.css', '.scss', '.sass'],
        extract: extractCss ? 'style.css' : false,
        inject: extractCss ? false : createCssInjector,
        minimize: isProd,
        config: false,
        use: [['sass', { silenceDeprecations: ['legacy-js-api'] }]],
      }),
      typescript({ tsconfig: path.join(root, 'tsconfig.rollup.json') }),
      babel({
        babelHelpers: 'bundled',
        extensions: ['.js', '.jsx', '.ts', '.tsx', '.vue'],
        include: [/\.[jt]sx$/, /\.vue\?vue&type=script.*lang\.[jt]sx?$/],
        presets: [['@babel/preset-typescript', { isTSX: true, allExtensions: true }]],
        plugins: ['@vue/babel-plugin-jsx'],
      }),
      ...(isProd
        ? [
            terser({
              compress: {
                keep_infinity: true,
                drop_console: true,
                drop_debugger: true,
              },
              format: {
                comments: /^!/,
              },
            }),
          ]
        : []),
      ...(compress ? [brotliCompressionPlugin()] : []),
      ...(emitDts ? [dtsPlugin({ outDir: declarationDir })] : []),
      ...(emitPackageFiles ? [generateBundlePlugin({ outputDir })] : []),
    ],
  }
}

export default createRollupConfig()
