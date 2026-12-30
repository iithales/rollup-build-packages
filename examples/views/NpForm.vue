<template>
  <el-card class="box-card" shadow="hover">
    <template #header>
      <span>JsonForm Demo</span>
    </template>
    <json-form :options="'options'" />
  </el-card>
</template>

<script lang="ts" setup>
import { JsonForm } from '@packages'
</script>
