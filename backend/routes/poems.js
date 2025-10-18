import express from 'express';
import { supabase } from '../server.js';
import { authenticateToken } from '../middleware/auth.js';
import { validatePoemCreation, validatePoemUpdate } from '../validators/poemValidator.js';

const router = express.Router();

// 输入验证中间件
const validatePoemId = (req, res, next) => {
  const { id } = req.params;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: '无效的诗词ID' });
  }
  next();
};

// 获取公开诗词列表
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, form_type, dynasty, theme } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('poems')
      .select(`
        *,
        users:user_id(username, display_name, avatar_url),
        poetry_forms:poetry_form_id(name, form_type)
      `)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // 添加筛选条件
    if (form_type) {
      query = query.eq('poetry_forms.form_type', form_type);
    }
    if (dynasty) {
      query = query.eq('dynasty', dynasty);
    }
    if (theme) {
      query = query.ilike('theme', `%${theme}%`);
    }

    const { data: poems, error, count } = await query;

    if (error) throw error;

    res.json({
      poems,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ error: '获取诗词列表失败' });
  }
});

// 获取单个诗词详情
router.get('/:id', validatePoemId, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: poem, error } = await supabase
      .from('poems')
      .select(`
        *,
        users:user_id(username, display_name, avatar_url, poetry_level),
        poetry_forms:poetry_form_id(*)
      `)
      .eq('id', id)
      .eq('is_public', true)
      .single();

    if (error) throw error;
    if (!poem) {
      return res.status(404).json({ error: '诗词不存在' });
    }

    // 增加浏览量
    await supabase
      .from('poems')
      .update({ view_count: poem.view_count + 1 })
      .eq('id', id);

    res.json(poem);
  } catch (error) {
    res.status(500).json({ error: '获取诗词详情失败' });
  }
});

// 创建新诗词（需要认证）
router.post('/', authenticateToken, validatePoemCreation, async (req, res) => {
  try {
    const { title, content, poetry_form_id, dynasty, theme, tags, is_public } = req.body;
    const user_id = req.user.id;

    const { data: poem, error } = await supabase
      .from('poems')
      .insert([{
        user_id,
        title,
        content,
        poetry_form_id,
        dynasty,
        theme,
        tags: tags || [],
        is_public: is_public !== undefined ? is_public : true,
        is_ai_assisted: req.body.is_ai_assisted || false,
        ai_assistance_level: req.body.ai_assistance_level || 0
      }])
      .select()
      .single();

    if (error) throw error;

    // 记录用户行为
    await supabase
      .from('user_behavior')
      .insert([{
        user_id,
        action_type: 'create_poem',
        target_type: 'poem',
        target_id: poem.id,
        metadata: { poetry_form_id, theme }
      }]);

    res.status(201).json(poem);
  } catch (error) {
    res.status(500).json({ error: '创建诗词失败' });
  }
});

// 更新诗词（需要认证且为作者）
router.put('/:id', validatePoemId, authenticateToken, validatePoemUpdate, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    // 验证诗词所有权
    const { data: existingPoem, error: checkError } = await supabase
      .from('poems')
      .select('user_id')
      .eq('id', id)
      .single();

    if (checkError || !existingPoem) {
      return res.status(404).json({ error: '诗词不存在' });
    }

    if (existingPoem.user_id !== user_id) {
      return res.status(403).json({ error: '无权修改此诗词' });
    }

    const { data: poem, error } = await supabase
      .from('poems')
      .update(req.body)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json(poem);
  } catch (error) {
    res.status(500).json({ error: '更新诗词失败' });
  }
});

// 删除诗词（需要认证且为作者）
router.delete('/:id', validatePoemId, authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    // 验证诗词所有权
    const { data: existingPoem, error: checkError } = await supabase
      .from('poems')
      .select('user_id')
      .eq('id', id)
      .single();

    if (checkError || !existingPoem) {
      return res.status(404).json({ error: '诗词不存在' });
    }

    if (existingPoem.user_id !== user_id) {
      return res.status(403).json({ error: '无权删除此诗词' });
    }

    const { error } = await supabase
      .from('poems')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: '诗词删除成功' });
  } catch (error) {
    res.status(500).json({ error: '删除诗词失败' });
  }
});

// 获取诗词的评论
router.get('/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const { data: comments, error } = await supabase
      .from('comments')
      .select(`
        *,
        users:user_id(username, display_name, avatar_url)
      `)
      .eq('poem_id', id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: '获取评论失败' });
  }
});

// 搜索诗词
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { data: poems, error } = await supabase
      .from('poems')
      .select(`
        *,
        users:user_id(username, display_name, avatar_url),
        poetry_forms:poetry_form_id(name, form_type)
      `)
      .eq('is_public', true)
      .or(`title.ilike.%${query}%,content.ilike.%${query}%,theme.ilike.%${query}%`)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    res.json(poems);
  } catch (error) {
    res.status(500).json({ error: '搜索诗词失败' });
  }
});

export default router;