# Supabase 快速设置指南（5分钟完成）

## 🚀 极速配置步骤

### 第1分钟：创建Supabase项目
1. 访问 [supabase.com](https://supabase.com)
2. 点击 "Start your project" → "New Project"
3. 填写项目信息：
   - **Name**: `ai-poetry-platform`
   - **Database Password**: 设置强密码（记下来！）
   - **Region**: 选择 `East Asia (Singapore)`
   - 点击 "Create new project"

### 第2分钟：等待项目初始化
- 项目创建需要1-2分钟
- 等待状态变为绿色的 "Active"

### 第3分钟：获取API Keys
项目创建完成后：
1. 左侧菜单点击 **Settings** → **API**
2. 复制以下信息：

**需要复制的信息：**
```
Project URL: https://xxxxxxxxxxxxxx.supabase.co
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (点击Reveal显示)
```

### 第4分钟：更新环境变量

#### 更新前端配置 (.env)
```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 更新后端配置 (backend/.env)
```env
SUPABASE_URL=https://xxxxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 第5分钟：执行数据库迁移
1. 左侧菜单点击 **SQL Editor**
2. 点击 "New Query"
3. 复制 `supabase/migrations/001_initial_schema.sql` 的全部内容
4. 点击 "Run" 执行SQL脚本

## ✅ 验证配置成功

### 检查数据库表
在SQL编辑器中运行：
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

应该看到12个表创建成功。

### 测试连接
```bash
cd backend
node scripts/test-connection.js
```

输出应该显示：
```
✅ Supabase连接成功
✅ 所有必需环境变量已配置
```

## 🆘 常见问题立即解决

### 问题1：Project URL格式不对
**解决**：确保复制完整的URL，格式为：`https://[项目ID].supabase.co`

### 问题2：service_role key看不到
**解决**：点击旁边的 "Reveal" 按钮显示隐藏的密钥

### 问题3：SQL执行错误
**解决**：确保复制整个 `001_initial_schema.sql` 文件内容，不要遗漏

### 问题4：连接测试失败
**解决**：检查环境变量中的URL和Keys是否复制正确，注意不要有多余空格

## 📱 移动端快速设置

如果需要在手机端操作：
1. 使用手机浏览器访问 supabase.com
2. 登录账号
3. 创建项目后，将Keys发送到电脑
4. 或者使用Supabase手机App

## 🔄 重置和重新开始

如果配置出错，可以：
1. 删除当前Supabase项目
2. 重新创建新项目
3. 按照上述步骤重新配置

## 🎯 完成标志

配置成功的标志：
- ✅ 数据库迁移脚本执行成功
- ✅ 连接测试通过
- ✅ 前端能正常加载
- ✅ 后端API能正常响应

现在您可以启动开发服务器了！
```bash
npm run backend:dev  # 终端1
npm run dev          # 终端2
```

---

*5分钟快速配置完成！开始享受开发吧！*