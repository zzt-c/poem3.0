# 诗境寻踪(AI-Poetry) 部署检查清单

## ✅ 开发环境配置检查

### 环境准备
- [ ] Node.js 18+ 已安装
- [ ] Git 已配置
- [ ] 代码编辑器已准备（推荐 VS Code）

### 项目依赖
- [ ] 前端依赖安装完成：`npm install`
- [ ] 后端依赖安装完成：`npm run backend:install`

### 环境变量配置
- [ ] 复制 `.env.example` 到 `.env`
- [ ] 复制 `backend/.env.example` 到 `backend/.env`
- [ ] 配置正确的 Supabase 项目信息
- [ ] 设置 JWT 密钥（生产环境使用强密钥）

## ✅ Supabase 数据库配置检查

### 项目创建
- [ ] Supabase 账号已注册
- [ ] 新项目已创建
- [ ] 项目地域选择正确
- [ ] 数据库密码已安全保存

### 数据库迁移
- [ ] 执行 `001_initial_schema.sql` 迁移脚本
- [ ] 验证所有表创建成功
- [ ] 检查初始数据插入正确

### 认证配置
- [ ] 邮箱认证已启用
- [ ] 重定向 URL 配置正确
- [ ] 行级安全策略生效

## ✅ 本地开发测试检查

### 服务启动
- [ ] 后端服务正常启动：`npm run backend:dev`
- [ ] 前端服务正常启动：`npm run dev`
- [ ] 无端口冲突错误

### API 连接测试
- [ ] 健康检查端点可访问：`http://localhost:3001/health`
- [ ] 前端能正常连接 Supabase
- [ ] 无 CORS 错误

### 功能测试
- [ ] 用户注册功能正常
- [ ] 用户登录功能正常
- [ ] 诗词创建功能正常
- [ ] 数据库操作无错误

## ✅ 生产环境部署检查

### 代码准备
- [ ] 代码已提交到 Git 仓库
- [ ] 所有测试通过
- [ ] 无敏感信息硬编码

### 环境变量配置（生产）
- [ ] 生产环境 Supabase URL 和密钥
- [ ] 强 JWT 密钥设置
- [ ] 正确的 CORS 域名配置
- [ ] 生产环境 NODE_ENV 设置

### 部署平台配置
- [ ] Vercel/Railway 项目已连接
- [ ] 环境变量已配置
- [ ] 自定义域名设置（如需要）

## 🔒 安全检查清单

### 认证安全
- [ ] JWT 密钥强度足够
- [ ] 密码策略合理
- [ ] 会话管理安全
- [ ] 令牌过期时间设置

### 数据安全
- [ ] 行级安全策略生效
- [ ] 敏感数据加密
- [ ] API 速率限制启用
- [ ] SQL 注入防护

### 网络安全
- [ ] HTTPS 强制启用
- [ ] CORS 配置正确
- [ ] 防火墙规则设置
- [ ] DDoS 防护考虑

## 📊 监控和日志检查

### 日志配置
- [ ] 错误日志记录启用
- [ ] 访问日志配置
- [ ] 日志级别设置合理

### 监控设置
- [ ] 健康检查端点可用
- [ ] 性能监控配置
- [ ] 错误追踪设置

### 备份策略
- [ ] 数据库备份计划
- [ ] 代码备份方案
- [ ] 灾难恢复计划

## 🚀 部署执行步骤

### 步骤1: 代码准备
```bash
# 确保代码最新
git pull origin main

# 运行测试
npm test

# 构建生产版本
npm run build
```

### 步骤2: 环境验证
```bash
# 检查环境变量
echo $NODE_ENV
echo $SUPABASE_URL

# 测试数据库连接
node backend/scripts/test-connection.js
```

### 步骤3: 部署执行
```bash
# Vercel 部署
vercel --prod

# 或 Railway 部署
railway deploy
```

### 步骤4: 部署后验证
- [ ] 网站可正常访问
- [ ] API 接口响应正常
- [ ] 数据库连接稳定
- [ ] 无控制台错误

## 🆘 故障排除指南

### 部署失败
1. 检查构建日志错误信息
2. 验证环境变量配置
3. 确认依赖安装正确

### 数据库连接问题
1. 检查 Supabase 项目状态
2. 验证连接字符串格式
3. 确认网络连接正常

### 认证错误
1. 检查 JWT 配置
2. 验证重定向 URL
3. 确认用户权限设置

## 📞 支持资源

### 文档链接
- Supabase 文档: https://supabase.com/docs
- Vercel 文档: https://vercel.com/docs  
- Railway 文档: https://docs.railway.app

### 社区支持
- GitHub Issues: 项目问题跟踪
- Discord: 开发社区交流
- Stack Overflow: 技术问题解答

---

*最后更新: 2025-10-17*