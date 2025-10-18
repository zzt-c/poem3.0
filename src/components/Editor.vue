<template>
  <div class="editor">
    <div class="editor-toolbar">
      <button class="btn primary" :disabled="disabled || loading" @click="onAnalyze">
        <span v-if="loading" class="spinner"></span>
        <span v-else><i class="icon-analyze"></i> 韵律与意境分析</span>
      </button>
      <label class="checkbox-label">
        <input type="checkbox" v-model="preview" />
        <i class="icon-preview"></i> 实时着色预览
      </label>
      <span class="muted hint-text">平仄/押韵异常将标注</span>
    </div>

    <textarea
      v-if="!preview"
      class="editor-input"
      :value="store.content"
      @input="store.setContent($event.target.value)"
      placeholder="在此创作您的诗词，支持多行输入。"
      rows="10"
    ></textarea>

    <div v-else class="editor-input preview-mode">
      <template v-for="(ch, i) in chars" :key="i">
        <span v-if="markMap[i]?.type === 'tone'" class="highlight-tone" :title="'平仄可疑'">{{ ch }}</span>
        <span v-else-if="markMap[i]?.type === 'rhyme'" class="highlight-rhyme" :title="'押韵可疑'">{{ ch }}</span>
        <span v-else>{{ ch }}</span>
      </template>
    </div>

    <div class="editor-metrics">
      <div class="metric">
        <span class="label">平仄评分</span>
        <strong class="value">{{ metrics ? metrics.tone.toFixed(1) : '-' }}</strong>
      </div>
      <div class="metric">
        <span class="label">押韵评分</span>
        <strong class="value">{{ metrics ? metrics.rhyme.toFixed(1) : '-' }}</strong>
      </div>
      <div class="metric">
        <span class="label">对仗评分</span>
        <strong class="value">{{ metrics ? metrics.antithesis.toFixed(1) : '-' }}</strong>
      </div>
    </div>

    <div v-if="suggestions.length" class="editor-suggestions card-section">
      <h4 class="section-title"><i class="icon-suggest"></i> 优化建议</h4>
      <ul class="list">
        <li v-for="(s, i) in suggestions" :key="i">{{ s }}</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, computed as vComputed } from 'vue';
import { analyzePoem } from '../services/mockApi.js';
import { usePoemStore } from '../store/poemStore.js';

const store = usePoemStore();
const loading = ref(false);
const metrics = ref(null);
const suggestions = ref([]);
const marks = ref([]); // 高亮标注
const preview = ref(false);

const disabled = computed(() => !store.content.trim());
const chars = vComputed(() => store.content.split(''));
const markMap = vComputed(() => {
  const map = {};
  for (const m of marks.value) map[m.index] = m;
  return map;
});

watch(() => store.form, () => {
  metrics.value = null;
  suggestions.value = [];
  marks.value = [];
});

async function onAnalyze() {
  loading.value = true;
  const res = await analyzePoem(store.content, store.form);
  metrics.value = { tone: res.tone_score, rhyme: res.rhyme_score, antithesis: res.antithesis_score };
  suggestions.value = res.suggestions;
  marks.value = res.highlights || [];
  loading.value = false;
}
</script>

<style scoped>
.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text);
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--primary); /* 选中颜色 */
}

.hint-text {
  font-size: 0.85rem;
  color: var(--muted);
}

.editor-input.preview-mode {
  white-space: pre-wrap;
  line-height: 1.8;
  font-family: "Noto Serif SC", "Source Han Serif SC", "Songti SC", serif;
  background: var(--panel);
  border: 1px solid var(--border);
  color: var(--text);
  padding: 15px;
  border-radius: 10px;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.08);
  min-height: 200px;
}

.highlight-tone {
  background: rgba(166, 75, 61, 0.2); /* 朱红色半透明 */
  color: var(--secondary);
  border-radius: 4px;
  padding: 0 2px;
}

.highlight-rhyme {
  background: rgba(58, 125, 96, 0.2); /* 玉绿色半透明 */
  color: var(--primary);
  border-radius: 4px;
  padding: 0 2px;
}

.editor-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 20px;
}

.metric {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow);
  transition: transform 0.2s ease-in-out;
}

.metric:hover {
  transform: translateY(-3px);
}

.metric .value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 5px;
}

.metric .label {
  font-size: 0.9rem;
  color: var(--muted);
}

.editor-suggestions {
  margin-top: 20px;
}

.card-section {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 15px;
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

.list {
  list-style: none;
  padding: 0;
}

.list li {
  padding: 5px 0;
  color: var(--text);
  line-height: 1.6;
}

/* Icons */
.icon-analyze::before { content: '🔍'; } /* 替换为实际图标 */
.icon-preview::before { content: '👁️'; } /* 替换为实际图标 */
.icon-suggest::before { content: '💡'; } /* 替换为实际图标 */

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