<template>
  <div class="visualizer-wrapper">
    <iframe
      src="/examples/assets/visualizer.html"
      class="visualizer-frame"
      title="Rollup Bundle Visualizer"
      frameborder="0"
    />
  </div>
</template>

<style scoped>
.visualizer-wrapper {
  width: 100%;
  height: calc(100vh - 100px);
}

.visualizer-frame {
  width: 100%;
  height: 100%;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fff;
}
</style>
