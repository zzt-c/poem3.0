import axios from 'axios'
import { API_BASE_URL } from './supabaseClient.js'

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器 - 添加认证令牌
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response) {
      // 服务器返回错误状态码
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // 未授权，清除令牌并跳转到登录页
          localStorage.removeItem('auth_token')
          window.location.href = '/login'
          break
        case 403:
          console.error('权限不足:', data.error)
          break
        case 404:
          console.error('资源不存在:', data.error)
          break
        case 500:
          console.error('服务器错误:', data.error)
          break
        default:
          console.error('请求错误:', data.error)
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('网络错误: 无法连接到服务器')
    } else {
      // 请求配置错误
      console.error('请求配置错误:', error.message)
    }
    
    return Promise.reject(error)
  }
)

// 诗词API
export const poemAPI = {
  // 获取诗词列表
  getPoems: (params = {}) => api.get('/poems', { params }),
  
  // 获取诗词详情
  getPoem: (id) => api.get(`/poems/${id}`),
  
  // 创建诗词
  createPoem: (data) => api.post('/poems', data),
  
  // 更新诗词
  updatePoem: (id, data) => api.put(`/poems/${id}`, data),
  
  // 删除诗词
  deletePoem: (id) => api.delete(`/poems/${id}`),
  
  // 搜索诗词
  searchPoems: (query, params = {}) => api.get(`/poems/search/${encodeURIComponent(query)}`, { params }),
  
  // 获取诗词评论
  getPoemComments: (id, params = {}) => api.get(`/poems/${id}/comments`, { params })
}

// 用户API
export const userAPI = {
  // 用户注册
  register: (data) => api.post('/auth/register', data),
  
  // 用户登录
  login: (data) => api.post('/auth/login', data),
  
  // 获取当前用户信息
  getProfile: () => api.get('/auth/me'),
  
  // 更新用户资料
  updateProfile: (data) => api.put('/auth/profile', data),
  
  // 用户登出
  logout: () => api.post('/auth/logout'),
  
  // 获取用户诗词
  getUserPoems: (userId, params = {}) => api.get(`/users/${userId}/poems`, { params }),
  
  // 获取用户收藏
  getCollections: (params = {}) => api.get('/users/collections', { params }),
  
  // 添加收藏
  addCollection: (data) => api.post('/users/collections', data),
  
  // 移除收藏
  removeCollection: (poemId) => api.delete(`/users/collections/${poemId}`),
  
  // 获取用户统计
  getUserStats: () => api.get('/users/stats')
}

// 学习API
export const learningAPI = {
  // 获取课程列表
  getCourses: (params = {}) => api.get('/learning/courses', { params }),
  
  // 获取课程详情
  getCourse: (id) => api.get(`/learning/courses/${id}`),
  
  // 获取学习进度
  getProgress: () => api.get('/learning/progress'),
  
  // 开始学习课程
  startCourse: (courseId) => api.post(`/learning/courses/${courseId}/start`),
  
  // 更新学习进度
  updateProgress: (courseId, data) => api.put(`/learning/progress/${courseId}`, data),
  
  // 获取知识库
  getKnowledge: (params = {}) => api.get('/learning/knowledge', { params }),
  
  // 搜索知识库
  searchKnowledge: (query, params = {}) => api.get(`/learning/knowledge/search/${encodeURIComponent(query)}`, { params }),
  
  // 获取推荐内容
  getRecommendations: () => api.get('/learning/recommendations')
}

// AI分析API
export const aiAPI = {
  // AI诗词分析
  analyzePoem: (data) => api.post('/ai/analyze', data),
  
  // 获取分析历史
  getAnalysisHistory: (params = {}) => api.get('/ai/analysis/history', { params }),
  
  // 获取创作建议
  getSuggestions: (data) => api.post('/ai/suggest', data),
  
  // 相似诗词搜索
  findSimilar: (data) => api.post('/ai/similar', data)
}

// 工具函数
export const apiUtils = {
  // 设置认证令牌
  setAuthToken: (token) => {
    localStorage.setItem('auth_token', token)
  },
  
  // 获取认证令牌
  getAuthToken: () => {
    return localStorage.getItem('auth_token')
  },
  
  // 清除认证令牌
  clearAuthToken: () => {
    localStorage.removeItem('auth_token')
  },
  
  // 检查是否已认证
  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token')
  }
}

export default api