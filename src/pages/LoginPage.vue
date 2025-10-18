<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <div class="logo-container">
          <span class="logo">🕯️</span>
        </div>
        <h1>登录 / 注册</h1>
        <p class="muted">欢迎来到诗境寻踪 · AI-Poetry</p>
      </div>

      <div class="login-tabs">
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'login' }"
          @click="activeTab = 'login'"
        >
          登录
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'register' }"
          @click="activeTab = 'register'"
        >
          注册
        </button>
      </div>

      <!-- 登录表单 -->
      <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="email">邮箱</label>
          <input
            id="email"
            v-model="loginForm.email"
            type="email"
            placeholder="请输入邮箱"
            required
          />
        </div>
        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            required
          />
        </div>
        <button type="submit" class="btn primary submit-btn" :disabled="loading">
          {{ loading ? '登录中<span class="loading-dots"></span>' : '登录' }}
        </button>
      </form>

      <!-- 注册表单 -->
      <form v-if="activeTab === 'register'" @submit.prevent="handleRegister" class="login-form">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="registerForm.username"
            type="text"
            placeholder="请输入用户名"
            required
          />
        </div>
        <div class="form-group">
          <label for="email">邮箱</label>
          <input
            id="email"
            v-model="registerForm.email"
            type="email"
            placeholder="请输入邮箱"
            required
          />
        </div>
        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码"
            required
          />
        </div>
        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <input
            id="confirmPassword"
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            required
          />
        </div>
        <button type="submit" class="btn primary submit-btn" :disabled="loading">
          {{ loading ? '注册中<span class="loading-dots"></span>' : '注册' }}
        </button>
      </form>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { userAPI, apiUtils } from '../services/api.js';

const router = useRouter();
const activeTab = ref('login');
const loading = ref(false);
const error = ref('');

const loginForm = ref({
  email: '',
  password: ''
});

const registerForm = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
});

const handleLogin = async () => {
  if (loading.value) return;
  
  loading.value = true;
  error.value = '';

  try {
    const response = await userAPI.login({
      email: loginForm.value.email,
      password: loginForm.value.password
    });

    if (response.token) {
      apiUtils.setAuthToken(response.token);
      router.push('/profile');
    }
  } catch (err) {
    error.value = err.response?.data?.error || '登录失败，请检查邮箱和密码';
  } finally {
    loading.value = false;
  }
};

const handleRegister = async () => {
  if (loading.value) return;
  
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    error.value = '两次输入的密码不一致';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const response = await userAPI.register({
      username: registerForm.value.username,
      email: registerForm.value.email,
      password: registerForm.value.password
    });

    if (response.token) {
      apiUtils.setAuthToken(response.token);
      router.push('/profile');
    }
  } catch (err) {
    error.value = err.response?.data?.error || '注册失败，请稍后重试';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.login-container {
  background: var(--panel);
  padding: 50px 40px;
  border-radius: 20px;
  box-shadow: var(--shadow);
  width: 100%;
  max-width: 420px;
  border: 1px solid var(--border);
  position: relative;
  z-index: 1;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h1 {
  color: var(--primary);
  margin-bottom: 15px;
  font-size: 2.2rem;
  font-weight: 700;
}

.logo-container {
  margin-bottom: 20px;
}

.logo {
  font-size: 3rem;
  display: inline-block;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.login-header p {
  color: #666;
  font-size: 1.1rem;
  opacity: 0.8;
}

.login-tabs {
  display: flex;
  margin-bottom: 35px;
  border-bottom: 1px solid rgba(66, 185, 131, 0.2);
  position: relative;
}

.tab-btn {
  flex: 1;
  padding: 15px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 500;
  color: #999;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
  position: relative;
}

.tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.tab-btn:hover {
  color: var(--primary);
  transform: translateY(-1px);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 25px;
  animation: fadeIn 0.8s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-group {
  display: flex;
  flex-direction: column;
  position: relative;
}

.form-group label {
  margin-bottom: 10px;
  color: #555;
  font-weight: 600;
  font-size: 0.95rem;
  transition: color 0.3s;
}

.form-group input {
  padding: 15px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background-color: rgba(255, 255, 255, 0.9);
  font-family: inherit;
}

.form-group input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(58, 125, 96, 0.1);
  transform: translateY(-1px);
}

.form-group input::placeholder {
  color: #bbb;
  transition: color 0.3s;
}

.form-group input:focus::placeholder {
  color: #ddd;
}

.submit-btn {
  padding: 15px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(58, 125, 96, 0.3);
  position: relative;
  overflow: hidden;
}

.submit-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(58, 125, 96, 0.4);
}

.submit-btn:hover:not(:disabled)::before {
  left: 100%;
}

.submit-btn:active {
  transform: translateY(0);
}

.submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-page {
    padding: 15px;
  }
  
  .login-container {
    padding: 30px 25px;
    border-radius: 15px;
  }
  
  .login-header h1 {
    font-size: 1.8rem;
  }
  
  .logo {
    font-size: 2.5rem;
  }
  
  .tab-btn {
    padding: 12px;
    font-size: 1rem;
  }
  
  .form-group input {
    padding: 12px;
  }
  
  .submit-btn {
    padding: 12px;
    font-size: 1rem;
  }
}

/* 加载状态动画 */
.loading-dots {
  display: inline-block;
}

.loading-dots::after {
  content: '';
  animation: dots 1.5s steps(4, end) infinite;
}

@keyframes dots {
  0%, 20% { content: '.'; }
  40% { content: '..'; }
  60% { content: '...'; }
  80%, 100% { content: ''; }
}

/* 增强的焦点状态 */
.form-group:focus-within label {
  color: var(--primary);
}

/* 平滑滚动 */
html {
  scroll-behavior: smooth;
}

/* 触摸设备优化 */
@media (hover: none) {
  .submit-btn:hover:not(:disabled) {
    transform: none;
    box-shadow: 0 4px 15px rgba(66, 185, 131, 0.3);
  }
  
  .tab-btn:hover {
    transform: none;
  }
  
  .form-group input:focus {
    transform: none;
  }
}

.error-message {
  margin-top: 20px;
  padding: 15px;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  border: none;
  border-radius: 10px;
  color: white;
  text-align: center;
  font-size: 0.95rem;
  font-weight: 500;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}
</style>