# JsonVirtualTable

`JsonVirtualTable` is a lightweight Vue 3 wrapper around `VxeGrid` from `vxe-table` (`4.3.9`). In addition to all `VxeGridProps`, it adds wrapper styling controls, current-row positioning, and SortableJS row/column drag-and-drop support.

## Prerequisites

Installing `nova-plus-rollup` globally via `app.use(NovaPlus)` automatically registers `vxe-table` and injects its compiled stylesheet into `<head>` in browser environments.

When importing `JsonVirtualTable` on demand, register `vxe-table` in your application entry:

```ts
import { createApp } from 'vue'
import VXETable from 'vxe-table'

createApp(App).use(VXETable)
```

You do not need to manually import `vxe-table/lib/style.css` when importing from `nova-plus-rollup` — compiled and minified styles are injected automatically in browser environments (and safely skipped during SSR).

For complete Grid options and events, see the [vxe-table documentation](https://vxetable.cn/#/table/start/install).

## Basic Example

```vue
<template>
  <JsonVirtualTable :options="options" :events="events" />
</template>

<script setup lang="ts">
import { JsonVirtualTable } from 'nova-plus-rollup'
import type { JsonVirtualProps, VxeGridListeners } from 'nova-plus-rollup'

const options: JsonVirtualProps = {
  height: 400,
  columns: [
    { field: 'name', title: 'Name' },
    { field: 'age', title: 'Age' }
  ],
  data: [{ id: 1, name: 'Ada', age: 28 }]
}

const events: Partial<VxeGridListeners> = {
  cellClick({ row }) {
    console.log('Selected row:', row)
  }
}
</script>
```

Event keys may use either `vxe-table`'s `onXxx` convention or omit the prefix (e.g., `cellClick` is automatically normalized to `onCellClick`).

## Extended Options

`options` accepts `JsonVirtualProps` (extending `VxeGridProps`) with the following additions:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | `json-virtual-box` | CSS class applied to the outer wrapper container. |
| `ref` | `string` | `tableRef` | Internal `VxeGrid` template ref name. |
| `backgroundConfig` | `{ transparent: boolean } \| { backgroundColor: string }` | `{ transparent: true }` | Wrapper container background configuration. |
| `hideWrapBorder` | `{ top?, right?, bottom?, left? }` | All `false` | Hide outer borders on specific sides. |
| `headerHeight` | `number` | `48` | Header height in pixels. |
| `currentRow` | `{ key: string; isCurrent: boolean }` | — | Scroll to and highlight the specified row key after mount (key field defaults to `id`). |
| `sortable` | See below | `enabled: false` | Enable SortableJS row and/or column dragging. |

Default Grid properties include `border: true`, `showOverflow: true`, `keepSource: true`, `columnConfig.resizable: true`, and empty `columns` / `data` arrays.

## Drag-and-Drop Sorting

```ts
const options: JsonVirtualProps = {
  columns: [{ field: 'name', title: 'Name' }],
  data: [{ id: 1, name: 'Ada' }],
  sortable: {
    enabled: true,
    disabledRow: false,
    disabledCol: true,
    rowOption: {
      onEnd(event) {
        console.log(event.oldIndex, event.newIndex)
      }
    },
    colOption: null
  }
}
```

`rowOption` and `colOption` accept `Sortable.SortableOptions`. The component attaches SortableJS listeners without mutating your reactive `data` or `columns`; update your own state inside `onEnd`.

## Instance Methods

```vue
<template>
  <JsonVirtualTable ref="tableRef" :options="options" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { JsonTableInstance } from 'nova-plus-rollup'

const tableRef = ref<JsonTableInstance>()

function clearSelection() {
  tableRef.value?.clearSelected()
}
</script>
```

Exposed instance properties:

- `table`: underlying `VxeGridInstance`.
- `updateSelect(row, fieldOrColumn)`: highlight a specific cell.
- `clearSelected()`: clear the active cell selection.
