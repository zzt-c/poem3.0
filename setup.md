# 诗境寻踪(AI-Poetry) 项目设置指南

## 🚀 快速设置步骤

### 1. 环境准备
```bash
# 确保已安装 Node.js 18+
node --version

# 安装项目依赖
npm install

# 安装后端依赖
npm run backend:install
```

### 2. Supabase 数据库设置

#### 创建 Supabase 项目
1. 访问 [Supabase官网](https://supabase.com) 并注册账号
2. 创建新项目，选择合适的地域
3. 获取项目URL和anon key

#### 数据库初始化
1. 进入 Supabase 控制台的 SQL 编辑器
2. 执行 `supabase/migrations/001_initial_schema.sql` 文件内容
3. 验证表创建成功

#### 获取环境变量
在 Supabase 项目设置中获取：
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` 
- `SUPABASE_SERVICE_ROLE_KEY` (后端使用)

### 3. 环境配置

#### 前端配置 (.env)
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_BASE_URL=http://localhost:3001/api
VITE_APP_ENV=development
```

#### 后端配置 (backend/.env)
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

PORT=3001
NODE_ENV=development
JWT_SECRET=your_secure_jwt_secret

CORS_ORIGIN=http://localhost:5173
```

### 4. 启动服务

#### 开发环境启动
```bash
# 终端1：启动后端服务
npm run backend:dev

# 终端2：启动前端开发服务器
npm run dev
```

#### 验证服务运行
- 前端: http://localhost:5173
- 后端API: http://localhost:3001
- 健康检查: http://localhost:3001/health

### 5. 功能测试

#### 用户注册测试
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "username": "testuser",
    "display_name": "测试用户"
  }'
```

#### 诗词创建测试
```bash
curl -X POST http://localhost:3001/api/poems \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "测试诗词",
    "content": "春眠不觉晓，处处闻啼鸟。",
    "dynasty": "唐代",
    "theme": "春天"
  }'
```

## 📊 数据库表结构说明

### 核心表关系
```
users (用户)
  └── poems (诗词作品)
       ├── comments (评论)
       ├── collections (收藏)
       └── ai_analysis_logs (AI分析记录)

poetry_forms (诗词格式) ─── poems
learning_courses (学习课程) ─── learning_progress (学习进度)
poetry_knowledge (知识库)
```

### 重要字段说明
- **users.user_type**: creator/learner/researcher/admin
- **poems.is_public**: 控制诗词可见性
- **poems.is_ai_assisted**: 标记AI辅助创作
- **collections.collection_type**: favorite/study/reference

## 🔧 开发工具配置

### VS Code 推荐扩展
- Vue Language Features (Volar)
- TypeScript Vue Plugin (Volar)
- ESLint
- Prettier
- SQL Tools (数据库管理)

### 浏览器开发工具
- Vue Devtools
- Redux Devtools (状态管理)
- Network 面板监控API请求

## 🚨 常见问题解决

### 数据库连接失败
```bash
# 检查Supabase项目状态
# 验证环境变量是否正确
# 检查网络连接
```

### CORS错误
```bash
# 确保后端CORS配置包含前端地址
# 检查VITE_API_BASE_URL配置
```

### 认证问题
```bash
# 检查JWT令牌有效性
# 验证Supabase Auth配置
# 清除浏览器缓存重新登录
```

### 端口占用
```bash
# 查找占用端口的进程
lsof -i :3001

# 终止进程
kill -9 <PID>
```

## 📈 生产部署

### Vercel 部署
1. 连接GitHub仓库到Vercel
2. 配置环境变量
3. 自动部署分支

### Railway 部署
```bash
railway login
railway link
railway variables set NODE_ENV=production
railway deploy
```

### 环境检查清单
- [ ] 数据库备份配置
- [ ] 监控告警设置
- [ ] 日志收集配置
- [ ] 性能优化检查
- [ ] 安全扫描完成

## 🔐 安全最佳实践

### 环境安全
- 使用强密码生成JWT_SECRET
- 定期轮换API密钥
- 限制数据库访问IP

### 代码安全
- 验证所有用户输入
- 使用参数化查询防止SQL注入
- 实施速率限制

### 数据安全
- 敏感数据加密存储
- 定期安全审计
- 数据备份策略

---

*最后更新: 2025-10-17*