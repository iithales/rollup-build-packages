<template>
  <el-container class="layout-container-demo" style="height: 100vh">
    <el-aside width="280px">
      <el-scrollbar class="el-scrollbar-menu">
        <el-menu :default-openeds="['1']" :default-active="componentName">
          <el-sub-menu index="1">
            <template #title>
              <el-icon><icon-menu /></el-icon>
              <span>Nova Plus (Rollup)</span>
            </template>
            <el-menu-item
              v-for="item in registerComponents"
              :key="item.name"
              :index="item.name"
              @click="selectComponent(item.name)"
            >
              {{ `${item.name}  ${item.zh}` }}
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-scrollbar>
    </el-aside>
    <el-container>
      <el-header class="header-box">
        <span class="brand-title">nova-plus-rollup Playground</span>
        <div class="toolbar">
          <el-tag type="success" effect="plain">Rollup Library Build</el-tag>
        </div>
      </el-header>
      <el-main>
        <el-scrollbar>
          <component :is="activeComponent" />
        </el-scrollbar>
      </el-main>
    </el-container>
  </el-container>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { Menu as IconMenu } from '@element-plus/icons-vue'
import { defaultCurrentComponentNumber, registerComponents } from './hook'

const defaultItem = registerComponents[defaultCurrentComponentNumber] ?? registerComponents[0]
const componentName = ref(defaultItem.name)

const activeComponent = computed(
  () => registerComponents.find((item) => item.name === componentName.value)?.component ?? defaultItem.component
)

const selectComponent = (name: string) => {
  componentName.value = name
}
</script>

<style lang="scss" scoped>
.layout-container-demo .el-header {
  position: relative;
  color: var(--el-text-color-primary);
  background-color: #f8f8f8;
  border-bottom: 1px solid #ebeef5;
}

.layout-container-demo .el-aside {
  color: var(--el-text-color-primary);
  background-color: #fff;
  border-right: 1px solid #ebeef5;
}

.layout-container-demo .el-menu {
  width: 100%;
  border-right: none;
  --el-menu-bg-color: transparent;
}

.layout-container-demo .el-main {
  padding: 16px;
  background-color: #f8f8f8;
}

.header-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand-title {
  font-size: 16px;
  font-weight: 600;
}

.toolbar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
