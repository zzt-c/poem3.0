<template>
  <div class="ai-chat">
    <h3>AI助手</h3>
    <div class="chat-window">
      <div v-for="(m, i) in messages" :key="i" class="chat-msg" :class="m.role">
        <pre>{{ m.text }}</pre>
      </div>
    </div>
    <div class="chat-input">
      <input
        placeholder="提出你的创作问题或优化需求..."
        v-model="input"
        @keyup.enter="send"
      />
      <button class="btn" @click="send">发送</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { usePoemStore } from '../store/poemStore.js';
import { analyzePoem } from '../services/mockApi.js';

const store = usePoemStore();

const messages = ref([
  { role: 'assistant', text: '我是您的智能创作顾问，可根据主题与当前作品提供建议。' }
]);
const input = ref('');

async function send() {
  if (!input.value.trim()) return;
  messages.value.push({ role: 'user', text: input.value });

  const res = await analyzePoem(store.content || input.value, 'jueju');
  const reply = [`围绕主题“${store.theme || '未设定'}”的建议：`, ...res.suggestions.slice(0, 3)].join('\n');
  messages.value.push({ role: 'assistant', text: reply });
  input.value = '';
}
</script>

<style scoped>
.ai-chat {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--panel);
  border-radius: 12px;
  padding: 15px;
}

.ai-chat h3 {
  margin: 0 0 15px 0;
  color: var(--primary);
  font-size: 1.2rem;
}

.chat-window {
  flex: 1;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 15px;
  background: var(--surface);
  max-height: 300px;
}

.chat-msg {
  margin-bottom: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  max-width: 80%;
}

.chat-msg.user {
  background: var(--primary);
  color: white;
  margin-left: auto;
  text-align: right;
}

.chat-msg.assistant {
  background: var(--panel);
  border: 1px solid var(--border);
  color: var(--text-color);
}

.chat-msg pre {
  margin: 0;
  white-space: pre-wrap;
  font-family: inherit;
  font-size: 0.9rem;
  line-height: 1.4;
}

.chat-input {
  display: flex;
  gap: 10px;
}

.chat-input input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.9rem;
}

.chat-input button {
  padding: 8px 16px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.chat-input button:hover {
  background: var(--primary-dark);
}
</style>