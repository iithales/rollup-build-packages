import path from 'node:path'
import { fileURLToPath } from 'node:url'
import alias from '@rollup/plugin-alias'
import commonjs from '@rollup/plugin-commonjs'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import replace from '@rollup/plugin-replace'
import terser from '@rollup/plugin-terser'
import typescript from '@rollup/plugin-typescript'
import postcss from 'rollup-plugin-postcss'
import pkg from '../package.json' with { type: 'json' }

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { name, version, author, dependencies, peerDependencies } = pkg
const externalPackages = Object.keys({ ...dependencies, ...peerDependencies })
const external = (id) => !id.endsWith('.css') && externalPackages.some((pkg) => id === pkg || id.startsWith(`${pkg}/`))
const banner = `/*! ${name} v${version} | (c) ${new Date().getFullYear()} ${author} | MIT */`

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
  mode = process.env.NODE_ENV ?? 'production',
  extractCss = process.env.EXTRACT_CSS === 'true',
} = {}) {
  const isProd = mode === 'production'
  const sharedOutput = {
    preserveModules: true,
    preserveModulesRoot: path.join(root, 'packages'),
    sourcemap: true,
    banner,
    ...(isProd ? { compact: true, minifyInternalExports: true } : {}),
  }

  return {
    input: path.join(root, 'packages/index.ts'),
    external,
    output: [
      {
        ...sharedOutput,
        dir: path.join(root, 'dist/es'),
        format: 'es',
        entryFileNames: createEntryFileNames('mjs'),
      },
      {
        ...sharedOutput,
        dir: path.join(root, 'dist/lib'),
        format: 'cjs',
        exports: 'named',
        entryFileNames: createEntryFileNames('cjs'),
      },
    ],
    plugins: [
      alias({ entries: [{ find: '@', replacement: path.join(root, 'packages') }] }),
      replace({ preventAssignment: true, values: { 'process.env.NODE_ENV': JSON.stringify(mode) } }),
      nodeResolve({ extensions: ['.mjs', '.js', '.json', '.ts'] }),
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
    ],
  }
}

export default createRollupConfig()
