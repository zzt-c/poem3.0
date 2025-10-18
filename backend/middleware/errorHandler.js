// 统一错误处理中间件
export function errorHandler(err, req, res, next) {
  console.error('错误详情:', err);

  // Supabase 错误处理
  if (err.code && err.code.startsWith('PGRST')) {
    return res.status(400).json({
      error: '数据库操作失败',
      details: err.message
    });
  }

  // JWT 错误处理
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: '无效的认证令牌' });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: '认证令牌已过期' });
  }

  // 验证错误处理
  if (err.isJoi) {
    return res.status(400).json({
      error: '输入验证失败',
      details: err.details.map(detail => detail.message)
    });
  }

  // 数据库约束错误
  if (err.code === '23505') { // 唯一约束违反
    return res.status(409).json({ error: '数据已存在' });
  }

  if (err.code === '23503') { // 外键约束违反
    return res.status(400).json({ error: '关联数据不存在' });
  }

  // 默认错误处理
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? '服务器内部错误' 
    : err.message;

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
}

// 异步错误包装器
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// 404 错误处理
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: '接口不存在',
    path: req.originalUrl,
    method: req.method
  });
}