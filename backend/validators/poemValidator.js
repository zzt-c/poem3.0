import Joi from 'joi';

// 诗词创建验证规则
export const poemCreationSchema = Joi.object({
  title: Joi.string().min(1).max(200).required().messages({
    'string.empty': '诗词标题不能为空',
    'string.max': '诗词标题不能超过200个字符',
    'any.required': '诗词标题是必填项'
  }),
  content: Joi.string().min(4).max(2000).required().messages({
    'string.empty': '诗词内容不能为空',
    'string.min': '诗词内容至少需要4个字符',
    'string.max': '诗词内容不能超过2000个字符',
    'any.required': '诗词内容是必填项'
  }),
  poetry_form_id: Joi.string().uuid().optional().messages({
    'string.guid': '诗词格式ID格式不正确'
  }),
  dynasty: Joi.string().max(50).optional().messages({
    'string.max': '朝代名称不能超过50个字符'
  }),
  theme: Joi.string().max(100).optional().messages({
    'string.max': '主题不能超过100个字符'
  }),
  tags: Joi.array().items(Joi.string().max(50)).max(10).optional().messages({
    'array.max': '标签数量不能超过10个',
    'string.max': '单个标签不能超过50个字符'
  }),
  is_public: Joi.boolean().default(true),
  is_ai_assisted: Joi.boolean().default(false),
  ai_assistance_level: Joi.number().min(0).max(100).default(0).messages({
    'number.min': 'AI辅助程度不能小于0',
    'number.max': 'AI辅助程度不能大于100'
  })
});

// 诗词更新验证规则
export const poemUpdateSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional().messages({
    'string.empty': '诗词标题不能为空',
    'string.max': '诗词标题不能超过200个字符'
  }),
  content: Joi.string().min(4).max(2000).optional().messages({
    'string.min': '诗词内容至少需要4个字符',
    'string.max': '诗词内容不能超过2000个字符'
  }),
  poetry_form_id: Joi.string().uuid().optional().messages({
    'string.guid': '诗词格式ID格式不正确'
  }),
  dynasty: Joi.string().max(50).optional().messages({
    'string.max': '朝代名称不能超过50个字符'
  }),
  theme: Joi.string().max(100).optional().messages({
    'string.max': '主题不能超过100个字符'
  }),
  tags: Joi.array().items(Joi.string().max(50)).max(10).optional().messages({
    'array.max': '标签数量不能超过10个',
    'string.max': '单个标签不能超过50个字符'
  }),
  is_public: Joi.boolean().optional(),
  quality_score: Joi.number().min(0).max(5).optional().messages({
    'number.min': '质量评分不能小于0',
    'number.max': '质量评分不能大于5'
  })
}).min(1).messages({
  'object.min': '至少需要提供一个更新字段'
});

// 诗词创建验证中间件
export function validatePoemCreation(req, res, next) {
  const { error, value } = poemCreationSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({
      error: '验证失败',
      details: errorMessages
    });
  }

  req.body = value;
  next();
}

// 诗词更新验证中间件
export function validatePoemUpdate(req, res, next) {
  const { error, value } = poemUpdateSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({
      error: '验证失败',
      details: errorMessages
    });
  }

  req.body = value;
  next();
}

// 诗词搜索验证规则
export const poemSearchSchema = Joi.object({
  query: Joi.string().min(1).max(100).required().messages({
    'string.empty': '搜索关键词不能为空',
    'string.min': '搜索关键词至少需要1个字符',
    'string.max': '搜索关键词不能超过100个字符',
    'any.required': '搜索关键词是必填项'
  }),
  page: Joi.number().integer().min(1).default(1).messages({
    'number.min': '页码不能小于1',
    'number.integer': '页码必须是整数'
  }),
  limit: Joi.number().integer().min(1).max(100).default(20).messages({
    'number.min': '每页数量不能小于1',
    'number.max': '每页数量不能超过100',
    'number.integer': '每页数量必须是整数'
  })
});

// 诗词搜索验证中间件
export function validatePoemSearch(req, res, next) {
  const { error, value } = poemSearchSchema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({
      error: '搜索参数验证失败',
      details: errorMessages
    });
  }

  req.query = value;
  next();
}