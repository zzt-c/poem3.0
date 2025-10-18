<template>
  <div class="workspace-page">
    <div class="workspace-grid">
      <aside class="workspace-left panel">
        <Toolbar :form="store.form" @change-form="store.setForm" />
      </aside>

      <section class="workspace-center panel">
        <Editor />
      </section>

      <aside class="workspace-right panel">
        <AIChat />
      </aside>

      <section class="workspace-bottom panel">
        <DraftsBar />
      </section>
    </div>
  </div>
</template>

<script setup>
import Toolbar from '../components/Toolbar.vue';
import Editor from '../components/Editor.vue';
import AIChat from '../components/AIChat.vue';
import DraftsBar from '../components/DraftsBar.vue';
import { usePoemStore } from '../store/poemStore.js';

const store = usePoemStore();
</script>

<style scoped>
.workspace-page {
  padding: 20px;
  min-height: calc(100vh - 120px); /* 减去头部和底部高度 */
  margin: 0 20px;
}

.workspace-grid {
  display: grid;
  grid-template-columns: 280px 1fr 360px;
  grid-template-rows: 1fr auto;
  gap: 20px; /* 增加间距 */
  max-width: 1400px;
  margin: 0 auto;
}

.panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px; /* 增加内边距 */
  box-shadow: 0 4px 15px rgba(0,0,0,0.08); /* 更柔和的阴影 */
  transition: all 0.3s ease-in-out;
}

.panel:hover {
  box-shadow: 0 6px 20px rgba(0,0,0,0.12);
  transform: translateY(-2px);
}

.workspace-bottom {
  grid-column: 1 / -1;
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .workspace-grid {
    grid-template-columns: 1fr 360px; /* 两列布局 */
    grid-template-rows: auto 1fr auto;
  }
  .workspace-left {
    grid-column: 1 / -1; /* 工具栏占满一行 */
  }
}

@media (max-width: 768px) {
  .workspace-grid {
    grid-template-columns: 1fr; /* 单列布局 */
  }
  .workspace-left, .workspace-right, .workspace-center, .workspace-bottom {
    grid-column: 1 / -1;
  }
  .workspace-page {
    margin: 0 10px;
    padding: 15px;
  }
}
</style>