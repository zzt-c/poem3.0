<template>
  <div class="user-profile">
    <div v-if="isAuthenticated" class="authenticated-user">
      <img :src="avatarUrl" alt="用户头像" class="avatar" @click="goToProfile" />
      <div class="user-info">
        <span class="username">{{ username }}</span>
        <div class="user-actions">
          <a href="#" @click.prevent="goToProfile" class="profile-link">个人主页</a>
          <a href="#" @click.prevent="handleLogout" class="logout-link">退出</a>
        </div>
      </div>
    </div>
    <div v-else class="unauthenticated-user">
      <a href="#" @click.prevent="goToLogin" class="login-link">登录/注册</a>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { userAPI, apiUtils } from '../services/api.js';

const router = useRouter();
const avatarUrl = ref('https://via.placeholder.com/40');
const username = ref('用户名称');
const isAuthenticated = ref(false);

// 检查认证状态
const checkAuthStatus = () => {
  isAuthenticated.value = apiUtils.isAuthenticated();
};

// 获取用户信息
const fetchUserProfile = async () => {
  if (!isAuthenticated.value) return;
  
  try {
    const profile = await userAPI.getProfile();
    if (profile) {
      username.value = profile.username || '用户名称';
      avatarUrl.value = profile.avatar || 'https://via.placeholder.com/40';
    }
  } catch (error) {
    console.error('获取用户信息失败:', error);
    // 如果获取失败，清除认证状态
    apiUtils.clearAuthToken();
    isAuthenticated.value = false;
  }
};

// 跳转到个人主页
const goToProfile = () => {
  if (isAuthenticated.value) {
    router.push('/profile');
  } else {
    router.push('/login');
  }
};

// 跳转到登录页
const goToLogin = () => {
  router.push('/login');
};

// 处理退出登录
const handleLogout = async () => {
  try {
    await userAPI.logout();
  } catch (error) {
    console.error('退出登录失败:', error);
  } finally {
    apiUtils.clearAuthToken();
    isAuthenticated.value = false;
    // 如果当前在需要认证的页面，跳转到首页
    if (router.currentRoute.value.meta.requiresAuth) {
      router.push('/');
    }
  }
};

// 监听路由变化，更新认证状态
watch(() => router.currentRoute.value, () => {
  checkAuthStatus();
  if (isAuthenticated.value) {
    fetchUserProfile();
  }
});

onMounted(() => {
  checkAuthStatus();
  if (isAuthenticated.value) {
    fetchUserProfile();
  }
});
</script>

<style scoped>
.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px;
  border-bottom: 1px solid var(--border);
  background-color: var(--panel);
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: var(--shadow);
}

.authenticated-user {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.unauthenticated-user {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  object-fit: cover;
  border: 2px solid var(--primary);
}

.user-info {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.username {
  font-weight: bold;
  color: var(--text-color);
  margin-bottom: 5px;
}

.user-actions {
  display: flex;
  gap: 15px;
}

.profile-link,
.logout-link,
.login-link {
  color: var(--primary);
  text-decoration: none;
  font-size: 0.9em;
  transition: color 0.2s;
}

.profile-link:hover,
.logout-link:hover,
.login-link:hover {
  text-decoration: underline;
  color: var(--primary-dark);
}

.logout-link {
  color: var(--text-light);
}

.logout-link:hover {
  color: #c33;
}

.login-link {
  font-weight: 500;
  font-size: 1em;
}
</style>