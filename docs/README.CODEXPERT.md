# CodeXpert

`CodeXpert` is a Vue 3 code editor component built on top of `monaco-editor`, supporting native Monaco construction options, custom completion suggestions, lexical token highlighting, hover providers, and custom themes.

## Worker Setup

Monaco Editor workers must be wired up by the host application bundler. For example, in a Vite-powered host app:

```ts
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'

const globalSelf = self as unknown as {
  MonacoEnvironment?: { getWorker: () => Worker }
}

globalSelf.MonacoEnvironment = {
  getWorker() {
    return new editorWorker()
  }
}
```

## Basic Example

```vue
<template>
  <div class="editor-shell">
    <CodeXpert :options="options" :suggestions="suggestions" />
  </div>
</template>

<script setup lang="ts">
import * as monaco from 'monaco-editor'
import { CodeXpert } from 'nova-plus-rollup'
import type { CompletionItem } from 'nova-plus-rollup'

const options = {
  value: 'const message = "Hello"',
  language: 'javascript',
  automaticLayout: true
}

const suggestions: CompletionItem[] = [
  {
    label: 'console.log',
    kind: monaco.languages.CompletionItemKind.Function,
    insertText: 'console.log(${1:value})',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
  }
]
</script>

<style scoped>
.editor-shell {
  height: 400px;
}
</style>
```

The editor container fills `100%` of its parent, so always give the component or its wrapper an explicit height.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `options` | `Partial<IStandaloneEditorConstructionOptions>` | Monaco editor options plus `preventDefault`. Defaults to `language: 'cpp'` and `automaticLayout: true`. |
| `suggestions` | `CompletionItem[]` | Custom completion items extending Monaco's `CompletionItem`. |
| `triggerCharacters` | `string[]` | Characters that trigger completions (merged with defaults `.`, `->`, `::`). |
| `highlightItem` | `HighlightItem[]` | Custom tokens and foreground colors for Monarch highlighting. |
| `hoverProvider` | `HoverProvider[]` | Custom hover tooltip entries. |
| `theme` | `Partial<monaco.editor.IStandaloneThemeData>` | Custom Monaco theme overrides. |
| `keywords` | `string[]` | Override built-in lexical keywords. |

All other `options` fields follow the [Monaco Editor API](https://microsoft.github.io/monaco-editor/docs.html).

## Types & Instance Methods

```ts
import type {
  CodeEditorXpert,
  CompletionItem,
  HighlightItem,
  HoverProvider,
  IStandaloneEditorConstructionOptions
} from 'nova-plus-rollup'
```

Use a template `ref` to invoke Monaco editor methods after the component mounts:

```vue
<template>
  <CodeXpert ref="editorRef" :options="options" />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { CodeEditorXpert } from 'nova-plus-rollup'

const editorRef = ref<CodeEditorXpert>()

onMounted(() => {
  editorRef.value?.setValue('updated')
  editorRef.value?.focus()
})
</script>
```

In addition to standard Monaco `IStandaloneCodeEditor` methods, the component exposes `getCompletionContext()` and `getIconUrlMapByEditor()`.

## Notes

- Updating reactive props refreshes theme, completion, highlighting, and hover providers without recreating the editor instance.
- When `preventDefault` is `true` (default), drag/drop browser defaults are prevented on the editor container.
- Because `CodeXpert` depends on browser APIs in Monaco Editor, mount it on the client side when using SSR.
