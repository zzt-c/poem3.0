# 诗境寻踪(AI-Poetry) 智能诗词创作与鉴赏平台

基于Supabase云端数据库的诗词创作与学习平台后端服务。

## 🏗 项目架构

### 技术栈
- **后端框架**: Node.js + Express.js
- **数据库**: Supabase (PostgreSQL + 实时订阅)
- **认证**: JWT + Supabase Auth
- **部署**: 支持Vercel、Railway等云平台

### 核心功能
- 📝 智能诗词创作与编辑
- 🎓 个性化诗词学习系统  
- 🤖 AI辅助分析与建议
- 👥 用户社区与互动
- 📊 数据统计与分析

## 🚀 快速开始

### 环境要求
- Node.js 18+
- Supabase 账户

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd ai-poetry-backend
```

2. **安装依赖**
```bash
cd backend
npm install
```

3. **环境配置**
```bash
cp .env.example .env
# 编辑.env文件，配置Supabase等信息
```

4. **数据库初始化**
```bash
# 在Supabase控制台执行 migrations/001_initial_schema.sql
```

5. **启动服务**
```bash
npm run dev
```

服务将在 http://localhost:3001 启动

## 📁 项目结构

```
backend/
├── server.js              # 服务器入口
├── routes/                # API路由
│   ├── auth.js           # 认证相关
│   ├── poems.js          # 诗词管理
│   ├── users.js          # 用户管理
│   ├── learning.js       # 学习系统
│   └── ai.js             # AI分析服务
├── middleware/           # 中间件
│   └── auth.js          # 认证中间件
├── validators/           # 数据验证
│   └── poemValidator.js  # 诗词验证器
└── package.json         # 项目配置

supabase/
└── migrations/          # 数据库迁移脚本
    └── 001_initial_schema.sql
```

## 🔧 API接口文档

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录  
- `GET /api/auth/me` - 获取当前用户信息
- `POST /api/auth/logout` - 用户登出

### 诗词接口
- `GET /api/poems` - 获取诗词列表
- `GET /api/poems/:id` - 获取诗词详情
- `POST /api/poems` - 创建诗词
- `PUT /api/poems/:id` - 更新诗词
- `DELETE /api/poems/:id` - 删除诗词
- `GET /api/poems/search/:query` - 搜索诗词

### 用户接口
- `GET /api/users/profile` - 获取用户资料
- `GET /api/users/:id/poems` - 获取用户诗词
- `GET /api/users/collections` - 获取用户收藏
- `POST /api/users/collections` - 添加收藏
- `DELETE /api/users/collections/:poem_id` - 移除收藏

### 学习接口
- `GET /api/learning/courses` - 获取课程列表
- `GET /api/learning/courses/:id` - 获取课程详情
- `GET /api/learning/progress` - 获取学习进度
- `POST /api/learning/courses/:id/start` - 开始学习课程
- `PUT /api/learning/progress/:course_id` - 更新学习进度

### AI接口
- `POST /api/ai/analyze` - AI诗词分析
- `GET /api/ai/analysis/history` - 获取分析历史
- `POST /api/ai/suggest` - 创作建议
- `POST /api/ai/similar` - 相似诗词搜索

## 🗄 数据库设计

### 核心数据表
- `users` - 用户信息
- `poems` - 诗词作品
- `poetry_forms` - 诗词格式
- `learning_courses` - 学习课程
- `poetry_knowledge` - 诗词知识库
- `collections` - 用户收藏
- `comments` - 评论互动
- `ai_analysis_logs` - AI分析记录

### 特色功能
- **向量搜索**: 使用pgvector实现诗词相似性搜索
- **实时订阅**: Supabase实时数据同步
- **行级安全**: 完善的数据权限控制

## 🔐 安全特性

- JWT令牌认证
- 请求速率限制
- SQL注入防护
- 数据验证与清理
- CORS跨域配置

## 🚀 部署指南

### Vercel部署
1. 连接GitHub仓库到Vercel
2. 配置环境变量
3. 自动部署

### Railway部署
```bash
railway login
railway link
railway deploy
```

### 环境变量配置
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
JWT_SECRET=your_jwt_secret
NODE_ENV=production
```

## 📊 监控与日志

- Winston结构化日志
- 健康检查端点 `/health`
- 错误追踪与报告

## 🤝 开发贡献

欢迎提交Issue和Pull Request！

### 开发规范
- 使用ES6+语法
- 遵循RESTful API设计原则
- 编写单元测试
- 提交清晰的Commit信息

## 📄 许可证

MIT License

## 📞 技术支持

如有问题请联系开发团队或提交GitHub Issue。

---

*最后更新: 2025-10-17*