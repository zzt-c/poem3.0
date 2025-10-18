<template>
  <div class="toolbar">
    <h3 class="toolbar-title"><i class="icon-brush"></i> 创作工具栏</h3>

    <div class="field">
      <label>主题/意象</label>
      <input
        :value="store.theme"
        @input="store.setTheme($event.target.value)"
        placeholder="如：春风、江南、明月"
      />
    </div>

    <div class="field">
      <label for="poem-title">作品标题</label>
      <div class="input-group">
        <input
          id="poem-title"
          :value="store.title"
          @input="store.setTitle($event.target.value)"
          placeholder="可自动建议标题"
        />
        <button class="btn primary icon-btn" @click="genTitle" :disabled="titleLoading">
          <span v-if="titleLoading" class="spinner"></span>
          <span v-else><i class="icon-lightbulb"></i> 建议</span>
        </button>
      </div>
      <p v-if="titleLoading" class="hint">生成标题中...</p>
    </div>

    <div class="field">
      <label><i class="icon-book"></i> 词牌/格式</label>
      <select :value="form" @change="$emit('change-form', $event.target.value)">
        <option v-for="f in FORMS" :key="f.key" :value="f.key">{{ f.label }}</option>
      </select>
    </div>

    <div class="allusion-library card-section">
      <h4 class="section-title"><i class="icon-scroll"></i> 格律参考与典故库</h4>
      <div class="section-content">
        <p class="muted">平仄示例、高频押韵音节</p>
        <p class="muted mt-2">相关典故：</p>
        <ul class="list small allusion-list">
          <li v-for="(a,i) in allusions" :key="i">· {{ a }}</li>
          <li v-if="allusions.length === 0" class="muted">（输入主题后自动推荐）</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { usePoemStore } from '../store/poemStore.js';
import { suggestTitle, suggestAllusions } from '../services/mockApi.js';
const props = defineProps({ form: { type: String, required: true } });
defineEmits(['change-form']);
const FORMS = [
  { key: 'jueju', label: '绝句' },
  { key: 'lvshi', label: '律诗' },
  { key: 'ci', label: '词牌' }
];
const store = usePoemStore();

const titleLoading = ref(false);
const allusions = ref([]);

async function genTitle() {
  titleLoading.value = true;
  const t = await suggestTitle(store.theme, props.form);
  store.setTitle(t);
  titleLoading.value = false;
}

async function refreshAllusions() {
  allusions.value = await suggestAllusions(store.theme);
}

watch(() => store.theme, refreshAllusions, { immediate: true });
</script>

<style scoped>
.toolbar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--primary);
  font-size: 1.5rem;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 10px;
}

.icon-brush::before { content: '🖌️'; } /* 替换为实际图标 */
.icon-lightbulb::before { content: '💡'; } /* 替换为实际图标 */
.icon-book::before { content: '📚'; } /* 替换为实际图标 */
.icon-scroll::before { content: '📜'; } /* 替换为实际图标 */

.input-group {
  display: flex;
  gap: 8px;
}

.input-group input {
  flex: 1;
}

.card-section {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 15px;
  margin-top: 20px;
  box-shadow: var(--shadow);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--primary);
  font-size: 1.2rem;
  margin: 0 0 10px;
  padding-bottom: 5px;
  border-bottom: 1px dashed var(--border);
}

.allusion-list li {
  padding: 3px 0;
}

.spinner {
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top: 2px solid #fff;
  width: 1em;
  height: 1em;
  animation: spin 1s linear infinite;
  display: inline-block;
  vertical-align: middle;
  margin-right: 5px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>