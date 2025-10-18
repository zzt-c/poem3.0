# Supabase API Keys 获取指南

## 步骤1: 登录Supabase并创建项目

1. 访问 [Supabase官网](https://supabase.com)
2. 注册账号或使用GitHub/Google登录
3. 点击 "New Project" 创建新项目

## 步骤2: 获取API Keys的具体位置

### 进入项目设置
1. 登录后进入Dashboard
2. 点击您创建的项目进入项目详情页
3. 在左侧菜单栏选择 **Settings**
4. 在Settings菜单中选择 **API**

### 找到API Keys区域
在API页面中，您会看到以下重要信息：

```
Project URL: https://your-project-ref.supabase.co
Project API keys:
┌────────────────────────┬──────────────────────────────────┐
│ anon (public)          │ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... │
├────────────────────────┼──────────────────────────────────┤
│ service_role (secret) │ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... │
└────────────────────────┴──────────────────────────────────┘
```

## 步骤3: 复制Keys到环境变量

### 前端环境变量 (.env)
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 后端环境变量 (backend/.env)
```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 步骤4: 重要安全注意事项

### 🔒 anon key (公开密钥)
- 用于前端应用
- 可以在浏览器中安全使用
- 受行级安全策略限制
- **可以公开**，但建议不要硬编码在代码中

### 🔐 service_role key (服务端密钥)
- **绝对保密**，只能在服务器端使用
- 拥有更高权限，可以绕过行级安全
- 永远不要在前端代码中使用
- 不要提交到版本控制

## 步骤5: 验证Keys是否正确

### 测试连接
创建项目后，可以运行测试脚本来验证配置：

```bash
# 进入后端目录
cd backend

# 运行连接测试
node scripts/test-connection.js
```

如果看到 "✅ Supabase连接成功"，说明配置正确。

## 常见问题解决

### Q: 找不到service_role key怎么办？
A: 点击 "Reveal" 按钮显示隐藏的service_role key。

### Q: Keys显示为星号或隐藏？
A: 这是安全设置，点击旁边的眼睛图标或"Reveal"按钮即可显示。

### Q: Keys失效了怎么办？
A: 可以在API设置页面点击 "Regenerate" 生成新的Keys。

### Q: 项目URL是什么格式？
A: 格式为: `https://[项目ID].supabase.co`

## 生产环境安全建议

1. **定期轮换Keys**: 每3-6个月更换一次API Keys
2. **环境变量管理**: 使用安全的密钥管理服务
3. **访问限制**: 配置IP白名单限制访问
4. **监控告警**: 设置异常访问告警

## 紧急情况处理

如果怀疑Keys泄露：
1. 立即在Supabase控制台重新生成Keys
2. 更新所有环境中的环境变量
3. 检查最近的访问日志
4. 如有必要，联系Supabase支持

---

*最后更新: 2025-10-17*