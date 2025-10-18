import { createRouter, createWebHistory } from 'vue-router';
import CreatorWorkspace from './pages/CreatorWorkspace.vue';
import LearningDashboard from './pages/LearningDashboard.vue';
import Analytics from './pages/Analytics.vue';
import Community from './pages/Community.vue'; // 导入社群页面
import ProfilePage from './pages/ProfilePage.vue'; // 导入个人主页
import LoginPage from './pages/LoginPage.vue'; // 导入登录页面

const routes = [
  { path: '/', component: CreatorWorkspace },
  { path: '/profile', component: ProfilePage, meta: { requiresAuth: true } }, // 添加认证保护
  { path: '/login', component: LoginPage },
  { path: '/learn', component: LearningDashboard },
  { path: '/analytics', component: Analytics },
  { path: '/community', component: Community } // 添加社群页面路由
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫 - 认证检查
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('auth_token');
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    // 如果路由需要认证但用户未登录，跳转到登录页
    next('/login');
  } else {
    next();
  }
});

export default router;