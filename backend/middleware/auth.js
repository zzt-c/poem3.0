import jwt from 'jsonwebtoken';
import { supabase } from '../server.js';

// 生成JWT令牌
export function generateToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET环境变量未配置');
  }
  
  return jwt.sign(
    { userId, type: 'access' },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// 验证JWT令牌中间件
export async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: '访问令牌不存在' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: '服务器配置错误' });
    }

    // 验证JWT令牌
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'access') {
      return res.status(401).json({ error: '无效的令牌类型' });
    }

    // 验证用户是否存在
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, email, user_type, poetry_level')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: '用户不存在' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: '无效的令牌' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: '令牌已过期' });
    }
    return res.status(500).json({ error: '认证失败' });
  }
}

// 管理员权限验证中间件
export function requireAdmin(req, res, next) {
  if (req.user.user_type !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  next();
}

// 创作者权限验证中间件
export function requireCreator(req, res, next) {
  if (!['creator', 'admin'].includes(req.user.user_type)) {
    return res.status(403).json({ error: '需要创作者权限' });
  }
  next();
}

// 验证用户是否拥有资源
export async function requireResourceOwnership(tableName, resourceIdField = 'id') {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[resourceIdField];
      const userId = req.user.id;

      const { data: resource, error } = await supabase
        .from(tableName)
        .select('user_id')
        .eq('id', resourceId)
        .single();

      if (error || !resource) {
        return res.status(404).json({ error: '资源不存在' });
      }

      if (resource.user_id !== userId && req.user.user_type !== 'admin') {
        return res.status(403).json({ error: '无权访问此资源' });
      }

      next();
    } catch (error) {
      res.status(500).json({ error: '权限验证失败' });
    }
  };
}

// 验证令牌并返回用户信息（不中断请求）
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
    
    if (decoded.type !== 'access') {
      req.user = null;
      return next();
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, email, user_type, poetry_level')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      req.user = null;
    } else {
      req.user = user;
    }

    next();
  } catch (error) {
    req.user = null;
    next();
  }
}