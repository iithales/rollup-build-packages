import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { rollup } from 'rollup'
import { afterEach, describe, expect, it } from 'vitest'
import { createRollupConfig } from '../scripts/rollup.config.base.mjs'

describe('Rollup Vue SFC and JSX/TSX compilation', () => {
  const tempDirs: string[] = []

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()
      if (dir) fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  it('compiles a .vue SFC with <script setup lang="ts"> and <style lang="scss"> plus a .tsx JSX component', async() => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rollup-vue-jsx-test-'))
    tempDirs.push(tmpDir)

    const sfcPath = path.join(tmpDir, 'DemoSfc.vue')
    const tsxPath = path.join(tmpDir, 'DemoJsx.tsx')
    const entryPath = path.join(tmpDir, 'entry.ts')

    fs.writeFileSync(
      sfcPath,
      [
        '<template>',
        '  <div class="demo-sfc">{{ title }}</div>',
        '</template>',
        '<script setup lang="ts">',
        'defineProps<{ title: string }>()',
        '</script>',
        '<style lang="scss">',
        '.demo-sfc { color: red; span { font-weight: bold; } }',
        '</style>'
      ].join('\n'),
      'utf8'
    )

    fs.writeFileSync(
      tsxPath,
      [
        "import { defineComponent } from 'vue'",
        'export default defineComponent({',
        "  name: 'DemoJsx',",
        '  props: { label: { type: String, required: true } },',
        '  setup(props) {',
        '    return () => <button class="demo-jsx">{props.label}</button>',
        '  }',
        '})'
      ].join('\n'),
      'utf8'
    )

    fs.writeFileSync(
      entryPath,
      [
        "export { default as DemoSfc } from './DemoSfc.vue'",
        "export { default as DemoJsx } from './DemoJsx.tsx'"
      ].join('\n'),
      'utf8'
    )

    const config = createRollupConfig({
      input: entryPath,
      mode: 'development',
      clean: false,
      emitDts: false,
      emitPackageFiles: false,
      compress: false,
      analyze: false
    })

    const bundle = await rollup({
      input: config.input,
      external: config.external,
      plugins: config.plugins
    })

    try {
      const { output } = await bundle.generate({ format: 'es' })
      const combinedCode = output
        .filter((item): item is Extract<typeof item, { type: 'chunk' }> => item.type === 'chunk')
        .map((chunk) => chunk.code)
        .join('\n')

      expect(combinedCode).toContain('demo-sfc')
      expect(combinedCode).toContain('.demo-sfc span')
      expect(combinedCode).toContain('demo-jsx')
      expect(combinedCode).toContain('createVNode')
    } finally {
      await bundle.close()
    }
  })
})
