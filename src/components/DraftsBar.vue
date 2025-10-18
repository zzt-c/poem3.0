<template>
  <div class="drafts">
    <div class="drafts-header">
      <h4>作品管理</h4>
      <button class="btn" @click="store.addDraft">保存为草稿</button>
    </div>

    <p v-if="!store.drafts.length" class="muted">暂无草稿</p>
    <div v-else class="drafts-list">
      <button
        v-for="(d, i) in store.drafts"
        :key="i"
        class="chip"
        @click="store.loadDraft(i)"
      >
        {{ d.title || '无标题' }} · {{ new Date(d.ts).toLocaleTimeString() }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { usePoemStore } from '../store/poemStore.js';
const store = usePoemStore();
</script>