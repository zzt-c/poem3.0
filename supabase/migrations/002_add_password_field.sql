-- 诗境寻踪(AI-Poetry) 数据库迁移脚本
-- 添加用户表密码字段
-- 创建时间: 2025-10-17
-- 版本: v1.1

-- 为用户表添加密码字段
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- 注释说明
COMMENT ON COLUMN users.password_hash IS '使用pgcrypto加密的密码哈希值';

-- 创建密码加密函数（可选，用于后端API使用）
CREATE OR REPLACE FUNCTION encrypt_password(plain_password TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN crypt(plain_password, gen_salt('bf'));
END;
$$ LANGUAGE plpgsql;

-- 创建密码验证函数（可选，用于后端API使用）
CREATE OR REPLACE FUNCTION verify_password(plain_password TEXT, hashed_password TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN hashed_password = crypt(plain_password, hashed_password);
END;
$$ LANGUAGE plpgsql;

-- 更新RLS策略以包含密码字段的安全考虑
-- 注意：密码字段通常不应该通过RLS直接暴露，这里只是确保策略完整性
COMMENT ON POLICY "用户可查看自己的信息" ON users IS '用户可以查看自己的基本信息，但不包括敏感字段如密码哈希';
COMMENT ON POLICY "用户可更新自己的信息" ON users IS '用户可以更新自己的基本信息，密码更新需要通过专门的认证流程';