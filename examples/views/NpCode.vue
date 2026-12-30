<template>
  <div class="code-editor-box">
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>CodeXpert Interactive Demo</span>
          <el-link
            type="info"
            href="https://microsoft.github.io/monaco-editor/docs.html"
            target="_blank"
          >
            Monaco Editor Docs
          </el-link>
        </div>
      </template>
      <ul>
        <li>options: IStandaloneEditorConstructionOptions</li>
        <li>suggestions: CompletionItem[] (type <code>-&gt;</code>, <code>::</code>, or <code>.</code> to trigger)</li>
        <li>highlightItem: HighlightItem[] (custom tokens: <code>aa</code>, <code>bb</code>, <code>cc</code>)</li>
        <li>hoverProvider: HoverProvider[] (hover over <code>abc</code> or <code>thales</code>)</li>
      </ul>
    </el-card>
    <el-card class="box-card con-box" shadow="hover">
      <code-xpert
        ref="codeXpertRef"
        :options="options"
        :suggestions="suggestions"
        :trigger-characters="['->', '&&', '@@', '::']"
        :highlight-item="highlightItem"
        :hover-provider="hoverProvider"
      />
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import * as monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import { CodeXpert } from '@packages'
import type { CodeEditorXpert } from '@packages'
import { highlightItem, hoverProvider, suggestions } from './suggestions'

const globalSelf = self as unknown as {
  MonacoEnvironment?: { getWorker: () => Worker }
}

globalSelf.MonacoEnvironment = {
  getWorker() {
    return new editorWorker()
  }
}

const options = {
  value: [
    '// Hover over "abc" or "thales", or type "->" for custom completions',
    'const aa = "highlight token";',
    'const thales = "hover provider demo";',
    'return 42;'
  ].join('\n'),
  automaticLayout: true
}

const codeXpertRef = ref<CodeEditorXpert>()

onMounted(() => {
  codeXpertRef.value?.addAction({
    id: 'save-shortcut',
    label: 'Save',
    keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
    run: () => {
      console.info('Saved editor snapshot')
    }
  })
})
</script>

<style scoped lang="scss">
.code-editor-box {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: calc(100vh - 100px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.box-card {
  width: 100%;
  margin-bottom: 16px;
}

.con-box {
  margin-bottom: 0;
  flex: 1;
  min-height: 360px;
  display: flex;

  :deep(.el-card__body) {
    width: 100%;
    height: 100%;
  }
}

ul li {
  line-height: 28px;
}
</style>
