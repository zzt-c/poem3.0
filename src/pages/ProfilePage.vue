<template>
  <div class="profile-page">
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <div v-else>
      <h1>个人主页</h1>
      <div class="profile-header">
        <img :src="avatarUrl" alt="用户头像" class="profile-avatar" />
        <div class="profile-info">
          <h2>{{ username }}</h2>
          <p class="bio">{{ userBio }}</p>
          <button class="edit-profile-btn">编辑个人资料</button>
        </div>
      </div>

      <div class="profile-content">
        <h3>我的作品</h3>
        <ul class="work-list">
          <li v-for="work in userWorks" :key="work.id" class="work-item">
            <h4>{{ work.title }}</h4>
            <p>{{ work.description }}</p>
            <span class="work-date">{{ work.date }}</span>
          </li>
          <li v-if="userWorks.length === 0" class="muted">暂无作品</li>
        </ul>

        <h3>我的收藏</h3>
        <ul class="collection-list">
          <li v-for="item in userCollections" :key="item.id" class="collection-item">
            <h4>{{ item.title }}</h4>
            <p>{{ item.author }}</p>
          </li>
          <li v-if="userCollections.length === 0" class="muted">暂无收藏</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { userAPI, apiUtils } from '../services/api.js';

const router = useRouter();
const avatarUrl = ref('https://via.placeholder.com/100');
const username = ref('用户名称');
const userBio = ref('这里是用户的个人简介，可以写一些关于自己的爱好、创作理念等。');
const userWorks = ref([]);
const userCollections = ref([]);
const loading = ref(true);
const currentUserId = ref(null);

// 检查认证状态
const checkAuth = () => {
  if (!apiUtils.isAuthenticated()) {
    router.push('/login');
    return false;
  }
  return true;
};

// 获取用户信息
const fetchUserProfile = async () => {
  if (!checkAuth()) return;
  
  try {
    const profile = await userAPI.getProfile();
    if (profile) {
      currentUserId.value = profile.id;
      username.value = profile.username || '用户名称';
      userBio.value = profile.bio || '这里是用户的个人简介，可以写一些关于自己的爱好、创作理念等。';
      avatarUrl.value = profile.avatar || 'https://via.placeholder.com/100';
    }
  } catch (error) {
    console.error('获取用户信息失败:', error);
    // 如果获取用户信息失败，可能是token过期，清除token并跳转到登录页
    apiUtils.clearAuthToken();
    router.push('/login');
  }
};

// 获取用户作品
const fetchUserWorks = async () => {
  try {
    if (!currentUserId.value) {
      console.error('用户ID未获取到');
      return;
    }
    const works = await userAPI.getUserPoems(currentUserId.value);
    userWorks.value = works || [];
  } catch (error) {
    console.error('获取用户作品失败:', error);
    userWorks.value = [];
  }
};

// 获取用户收藏
const fetchUserCollections = async () => {
  try {
    const collections = await userAPI.getCollections();
    userCollections.value = collections || [];
  } catch (error) {
    console.error('获取用户收藏失败:', error);
    userCollections.value = [];
  }
};

onMounted(async () => {
  if (checkAuth()) {
    await Promise.all([
      fetchUserProfile(),
      fetchUserWorks(),
      fetchUserCollections()
    ]);
    loading.value = false;
  }
});
</script>

<style scoped>
.profile-page {
  max-width: 900px;
  margin: 30px auto;
  padding: 30px;
  background-color: var(--surface);
  border-radius: 12px;
  box-shadow: var(--shadow);
}

h1 {
  color: var(--primary);
  text-align: center;
  margin-bottom: 30px;
  font-size: 2.5rem;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 30px;
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 1px solid var(--border);
}

.profile-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--primary);
  box-shadow: 0 0 15px rgba(66, 185, 131, 0.3);
}

.profile-info {
  flex-grow: 1;
}

.profile-info h2 {
  margin-top: 0;
  font-size: 2rem;
  color: var(--text-color);
}

.bio {
  color: var(--text-light);
  line-height: 1.8;
  margin-bottom: 15px;
}

.edit-profile-btn {
  background-color: var(--primary);
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.2s;
}

.edit-profile-btn:hover {
  background-color: var(--primary-dark);
}

.profile-content h3 {
  color: var(--primary);
  margin-top: 30px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--border);
  font-size: 1.8rem;
}

.work-list, .collection-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.work-item, .collection-item {
  background-color: var(--panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 15px;
  box-shadow: var(--shadow);
  transition: transform 0.2s;
}

.work-item:hover, .collection-item:hover {
  transform: translateY(-5px);
}

.work-item h4, .collection-item h4 {
  margin-top: 0;
  color: var(--text-color);
  font-size: 1.2rem;
}

.work-item p, .collection-item p {
  color: var(--text-light);
  font-size: 0.95rem;
  margin-bottom: 5px;
}

.work-date {
  font-size: 0.85rem;
  color: var(--text-light);
  opacity: 0.7;
}

.muted {
  color: var(--text-light);
  font-style: italic;
  text-align: center;
  padding: 20px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border);
  border-top: 4px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>