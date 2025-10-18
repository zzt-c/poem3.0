<template>
  <div class="app">
    <header class="app-header">
      <div class="brand">
        <span class="logo">🕯️</span>
        <router-link to="/" class="brand-title">诗境寻踪 · AI-Poetry</router-link>
      </div>
      <nav class="nav">
        <router-link to="/" exact-active-class="active" class="nav-link">创作工作台</router-link>
        <router-link to="/learn" exact-active-class="active" class="nav-link">学习者门户</router-link>
        <router-link to="/analytics" exact-active-class="active" class="nav-link">研究分析</router-link>
        <router-link to="/community" exact-active-class="active" class="nav-link">社群互动</router-link>
      </nav>
      <UserProfile />
    </header>

    <main class="app-main">
      <router-view />
    </main>

    <footer class="app-footer">
      © {{ year }} 诗境寻踪 · AI-Poetry
    </footer>
  </div>
</template>

<script setup>
import UserProfile from './components/UserProfile.vue';

const year = new Date().getFullYear();
</script>

<style>
:root {
  --primary: #42b983; /* Vue green */
  --primary-dark: #369b6e;
  --background: #f0f2f5;
  --surface: #ffffff;
  --panel: #fdfdfd;
  --border: #e0e0e0;
  --text-color: #333333;
  --text-light: #666666;
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  --font-family: 'Noto Serif SC', serif;
  --code-bg: #f5f5f5;
  --code-border: #ddd;
}

body {
  font-family: var(--font-family);
  margin: 0;
  padding: 0;
  background-color: var(--background);
  color: var(--text-color);
  line-height: 1.6;
}

#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  background-color: var(--surface);
  padding: 15px 30px;
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow);
  display: flex;
  justify-content: space-between; /* 调整为 space-between */
  align-items: center;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo {
  font-size: 2rem;
}

.brand-title {
  font-size: 1.8rem;
  font-weight: bold;
  color: var(--primary);
  text-decoration: none;
}

.nav {
  display: flex;
  gap: 25px;
  flex-grow: 1; /* 让导航占据更多空间 */
  justify-content: center; /* 导航居中 */
}

.nav-link {
  color: var(--text-light);
  text-decoration: none;
  font-weight: 500;
  padding: 5px 0;
  position: relative;
}

.nav-link:hover,
.nav-link.active {
  color: var(--primary);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -5px;
  width: 100%;
  height: 2px;
  background-color: var(--primary);
}

.app-main {
  flex: 1;
  padding: 30px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.app-footer {
  text-align: center;
  padding: 20px;
  margin-top: 30px;
  background-color: var(--surface);
  border-top: 1px solid var(--border);
  color: var(--text-light);
  font-size: 0.9em;
}

/* 通用样式 */
h1, h2, h3, h4, h5, h6 {
  color: var(--text-color);
  margin-top: 0;
  margin-bottom: 15px;
}

p {
  margin-bottom: 10px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: var(--text-light);
}

input[type="text"],
input[type="number"],
textarea,
select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: var(--font-family);
  font-size: 1rem;
  color: var(--text-color);
  background-color: var(--surface);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: border-color 0.2s;
}

input[type="text"]:focus,
input[type="number"]:focus,
textarea:focus,
select:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 3px rgba(66, 185, 131, 0.2);
}

button {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: background-color 0.2s, box-shadow 0.2s;
}

.btn.primary {
  background-color: var(--primary);
  color: white;
}

.btn.primary:hover {
  background-color: var(--primary-dark);
  box-shadow: 0 4px 10px rgba(66, 185, 131, 0.3);
}

.btn.icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.btn.icon-btn i {
  font-size: 1.1em;
}

.hint {
  font-size: 0.85em;
  color: var(--text-light);
  margin-top: 5px;
}

.muted {
  color: var(--text-light);
  font-size: 0.9em;
}

.mt-2 {
  margin-top: 0.5rem;
}

.list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.list li {
  margin-bottom: 5px;
}
</style>