# nova-plus-rollup

A Vue 3 component library built with **Rollup**, achieving full feature parity with `vite-build-packages` while keeping production library bundling 100% Rollup-powered.

- 💪 Vue 3 Composition API & strict TypeScript
- 📦 Tree-shakeable preserved-module ESM (`es/*.mjs`) & CommonJS (`lib/*.js`) builds
- 🎨 Automatic SSR-safe CSS injection with `cssnano` minification (plus opt-in `EXTRACT_CSS=true`)
- 🗜️ Terser production minification & Brotli (`.br`) pre-compression
- 🔍 Interactive bundle analysis via `rollup-plugin-visualizer`

## Components

| Export | Description | Docs |
| --- | --- | --- |
| `CodeXpert` | Monaco Editor Vue 3 wrapper with custom completions, Monarch highlighting, hover providers, and themes. | [CodeXpert Guide](./docs/README.CODEXPERT.md) |
| `JsonVirtualTable` | VXE Table Grid wrapper with JSON configuration, event forwarding, and SortableJS drag-and-drop. | [JsonVirtualTable Guide](./docs/README.TABLE.md) |
| `JsonForm` | Base JSON-driven form component. | — |
| Types | Full TypeScript definitions (`CompletionItem`, `JsonVirtualProps`, `VxeGridListeners`, etc.). | — |

## Requirements

- Node.js `>= 18`
- `vue` `^3.3.4` (peer dependency)
- `vxe-table` `4.3.9` (peer dependency)

`monaco-editor`, `sortablejs`, and `uuid` are declared as runtime dependencies and externalized from the bundle so host applications never receive duplicate runtime instances.

## Usage

### Global Registration

```ts
import { createApp } from 'vue'
import NovaPlus from 'nova-plus-rollup'
import App from './App.vue'

createApp(App).use(NovaPlus).mount('#app')
```

### On-Demand Component Registration

```vue
<template>
  <JsonVirtualTable :options="options" :events="events" />
</template>

<script setup lang="ts">
import { JsonVirtualTable } from 'nova-plus-rollup'
import type { JsonVirtualProps, VxeGridListeners } from 'nova-plus-rollup'

const options: JsonVirtualProps = {
  columns: [
    { field: 'name', title: 'Name' },
    { field: 'address', title: 'Address' }
  ],
  data: [
    { id: 1, name: 'Ada', address: 'Shenzhen' },
    { id: 2, name: 'Alan', address: 'Guangzhou' }
  ]
}

const events: Partial<VxeGridListeners> = {
  cellClick({ row }) {
    console.log(row)
  }
}
</script>
```

When importing components on demand, register `VXETable` once in your application entry (`app.use(VXETable)`). Compiled library and `vxe-table` styles are injected automatically in browser environments and safely skipped during SSR.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the interactive component playground (`examples/`). |
| `npm run start` | Run Rollup in development watch mode (unminified for fast rebuilds). |
| `npm run build` | Production Rollup build (ESM + CJS + Terser + CSS inject + Brotli `.br` + clean `.d.ts` + publishable `package.json` + visualizer report). |
| `npm run build:analyze` | Run production build and generate `examples/assets/visualizer.html`. |
| `npm run build:types` | Emit cleaned `.d.ts` declarations standalone. |
| `npm run clean` | Remove the configured build output directory. |
| `npm run lint` / `npm run fix` | Lint or auto-fix `.vue`, `.ts`, `.js`, `.mjs`, `.cjs` files with ESLint. |
| `npm run format` | Format `packages/`, `scripts/`, and `tests/` with Prettier. |
| `npm run type-check` | Run strict TypeScript type checking (`tsc --noEmit`). |
| `npm test` / `npm run test:watch` | Run Vitest unit tests. |
| `npm run test:dist` | Run post-build smoke tests (ESM/CJS loading, CSS injection, Brotli roundtrip, consumer `.d.ts` check, and `npm pack --dry-run`). |
| `npm run pub` / `pub:patch` / `pub:minor` / `pub:major` | Build and publish to npm from the output directory (supports `NPM_OTP`). |

## Build Output Layout

```text
dist/
├── es/                 # Tree-shakeable ESM (*.mjs + *.mjs.map + *.mjs.br)
├── lib/                # CommonJS (*.js + *.js.map + *.js.br)
├── components/         # Cleaned component .d.ts & .d.ts.map declarations
├── utils/              # Utility .d.ts & .d.ts.map declarations
├── index.d.ts          # Root type entry
├── package.json        # Generated publishable package manifest (private: false)
└── README.md           # Copied package documentation
```

## Browser Support

| Chrome | Firefox | Safari | Opera | Edge |
| :---: | :---: | :---: | :---: | :---: |
| Last 2 ✔ | Last 2 ✔ | Last 2 ✔ | Last 2 ✔ | Last 2 ✔ |

## Documentation

- [JsonVirtualTable Guide](./docs/README.TABLE.md)
- [CodeXpert Guide](./docs/README.CODEXPERT.md)
- [Environment Variables](./docs/README.ENVIRONMENT.md)
- [npm Publishing Guide](./docs/README.PUBLISH.md)
