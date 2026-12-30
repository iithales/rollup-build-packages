<template>
  <el-card class="box-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span>JsonVirtualTable Interactive Demo</span>
        <el-link type="info" href="https://vxetable.cn/#/table/grid/fullEdit" target="_blank">
          vxe-table Docs
        </el-link>
      </div>
    </template>
    <ul>
      <li>Powered by VXE Table Grid with JSON configuration and event forwarding.</li>
      <li>Supports custom wrapper border hiding, header height, current row positioning, and SortableJS drag-and-drop.</li>
      <li v-if="lastClickedRow">Last clicked row: {{ lastClickedRow }}</li>
    </ul>
  </el-card>
  <el-card class="box-card con-box" shadow="hover">
    <json-virtual-table :options="options" :events="events" />
  </el-card>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { JsonVirtualTable } from '@packages'
import type { JsonVirtualProps, VxeGridListeners } from '@packages'

const lastClickedRow = ref('')

const options: JsonVirtualProps = {
  border: true,
  showHeaderOverflow: true,
  showOverflow: true,
  keepSource: true,
  id: 'rollup_playground_table',
  height: 460,
  rowConfig: {
    keyField: 'id',
    isHover: true,
    isCurrent: true
  },
  columnConfig: {
    resizable: true
  },
  columns: [
    { type: 'checkbox', width: 60 },
    { field: 'name', title: 'Name', sortable: true },
    { field: 'role', title: 'Role', sortable: true },
    { field: 'email', title: 'Email', width: 220 },
    { field: 'address', title: 'Address' }
  ],
  data: [
    { id: 1, name: 'Ada Lovelace', role: 'Frontend', email: 'ada@example.com', address: 'Shenzhen' },
    { id: 2, name: 'Alan Turing', role: 'Backend', email: 'alan@example.com', address: 'Guangzhou' },
    { id: 3, name: 'Grace Hopper', role: 'Compiler', email: 'grace@example.com', address: 'Shanghai' },
    { id: 4, name: 'Linus Torvalds', role: 'Systems', email: 'linus@example.com', address: 'Beijing' }
  ],
  sortable: {
    enabled: true,
    disabledRow: false,
    disabledCol: false,
    rowOption: null,
    colOption: null
  }
}

const events: Partial<VxeGridListeners> = {
  cellClick({ row }) {
    lastClickedRow.value = `${row.name} (${row.role})`
  }
}
</script>

<style lang="scss" scoped>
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
}

ul li {
  line-height: 28px;
}
</style>
