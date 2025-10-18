import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '../server.js';
import { generateToken } from '../middleware/auth.js';

const router = express.Router();

// 用户注册
router.post('/register', async (req, res) => {
  try {
    const { email, password, username, display_name } = req.body;

    // 验证必填字段
    if (!email || !password || !username) {
      return res.status(400).json({ error: '邮箱、密码和用户名是必填项' });
    }

    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' });
    }

    // 密码强度验证
    if (password.length < 6) {
      return res.status(400).json({ error: '密码长度至少6位' });
    }

    // 使用服务角色密钥创建Supabase客户端（绕过RLS）
    const serviceRoleSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // 创建Supabase用户
    const { data: authData, error: authError } = await serviceRoleSupabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      return res.status(400).json({ error: authError.message });
    }

    if (!authData.user) {
      return res.status(500).json({ error: '用户创建失败' });
    }

    // 创建用户资料（使用服务角色密钥绕过RLS）
    const { data: userData, error: userError } = await serviceRoleSupabase
      .from('users')
      .insert([{
        id: authData.user.id,
        email,
        username,
        display_name: display_name || username,
        user_type: 'learner',
        poetry_level: 'beginner'
      }])
      .select()
      .single();

    if (userError) {
      // 如果用户资料创建失败，删除认证用户
      await serviceRoleSupabase.auth.admin.deleteUser(authData.user.id);
      return res.status(400).json({ error: userError.message });
    }

    // 生成JWT令牌
    const token = generateToken(authData.user.id);

    res.status(201).json({
      message: '注册成功',
      user: userData,
      token
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ error: '注册失败' });
  }
});

// 用户登录
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: '邮箱和密码是必填项' });
    }

    // 使用正确的认证方法 - 使用普通客户端进行认证
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }

    // 获取用户资料，如果不存在则创建（使用服务角色密钥绕过RLS）
    const serviceRoleSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    let { data: userData, error: userError } = await serviceRoleSupabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (userError) {
      // 如果用户资料不存在，创建基本用户资料
      const { data: newUserData, error: createError } = await serviceRoleSupabase
        .from('users')
        .insert([{
          id: authData.user.id,
          email: authData.user.email,
          username: authData.user.email.split('@')[0],
          display_name: authData.user.email.split('@')[0],
          user_type: 'learner',
          poetry_level: 'beginner',
          last_login: new Date().toISOString()
        }])
        .select()
        .single();

      if (createError) {
        console.error('创建用户资料失败:', createError);
        return res.status(500).json({ error: '获取用户信息失败' });
      }
      userData = newUserData;
    } else {
      // 更新最后登录时间
      await serviceRoleSupabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', authData.user.id);
    }

    // 生成JWT令牌
    const token = generateToken(authData.user.id);

    res.json({
      message: '登录成功',
      user: userData,
      token
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '登录失败' });
  }
});

// 获取当前用户信息
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: '未提供认证令牌' });
    }

    // 使用自定义JWT验证（保持一致性）
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: '服务器配置错误' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'access') {
      return res.status(401).json({ error: '无效的令牌类型' });
    }

    // 获取用户资料
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json(userProfile);
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: '无效的令牌' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: '令牌已过期' });
    }
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

// 用户登出
router.post('/logout', async (req, res) => {
  try {
    // 由于使用自定义JWT，登出主要是客户端删除token
    // 可以记录登出行为到数据库
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 记录用户登出行为
        await supabase
          .from('user_behavior')
          .insert([{
            user_id: decoded.userId,
            action_type: 'logout',
            target_type: 'auth'
          }]);
      } catch (error) {
        // 忽略无效token的错误
      }
    }

    res.json({ message: '登出成功' });
  } catch (error) {
    res.status(500).json({ error: '登出失败' });
  }
});

// 重置密码请求
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: '邮箱是必填项' });
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.FRONTEND_URL}/reset-password`,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: '密码重置邮件已发送' });
  } catch (error) {
    res.status(500).json({ error: '发送重置邮件失败' });
  }
});

// 更新用户资料
router.put('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const { display_name, bio, poetry_level, avatar_url } = req.body;

    if (!token) {
      return res.status(401).json({ error: '未提供认证令牌' });
    }

    // 使用自定义JWT验证
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'access') {
      return res.status(401).json({ error: '无效的令牌类型' });
    }

    // 输入验证
    if (display_name && display_name.length > 50) {
      return res.status(400).json({ error: '显示名称不能超过50个字符' });
    }

    if (bio && bio.length > 500) {
      return res.status(400).json({ error: '个人简介不能超过500个字符' });
    }

    const validPoetryLevels = ['beginner', 'intermediate', 'advanced', 'expert'];
    if (poetry_level && !validPoetryLevels.includes(poetry_level)) {
      return res.status(400).json({ error: '无效的诗词水平' });
    }

    const { data: userProfile, error: updateError } = await supabase
      .from('users')
      .update({
        display_name,
        bio,
        poetry_level,
        avatar_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', decoded.userId)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    res.json(userProfile);
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: '无效的令牌' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: '令牌已过期' });
    }
    res.status(500).json({ error: '更新用户资料失败' });
  }
});

export default router;