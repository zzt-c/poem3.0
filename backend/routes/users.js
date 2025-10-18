import express from 'express';
import { supabase } from '../server.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// 获取用户个人资料
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user_id)
      .single();

    if (error) throw error;

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: '获取用户资料失败' });
  }
});

// 获取用户创作的诗词
router.get('/:id/poems', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    // 输入验证
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: '无效的用户ID' });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    if (pageNum < 1 || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({ error: '无效的分页参数' });
    }

    const offset = (pageNum - 1) * limitNum;

    // 验证用户存在
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, username')
      .eq('id', id)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const { data: poems, error, count } = await supabase
      .from('poems')
      .select(`
        *,
        poetry_forms:poetry_form_id(name, form_type)
      `)
      .eq('user_id', id)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limitNum - 1);

    if (error) throw error;

    res.json({
      user: { id: user.id, username: user.username },
      poems,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ error: '获取用户诗词失败' });
  }
});

// 获取用户收藏
router.get('/collections', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { page = 1, limit = 20, collection_type } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('collections')
      .select(`
        *,
        poems:poem_id(
          *,
          users:user_id(username, display_name),
          poetry_forms:poetry_form_id(name)
        )
      `)
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (collection_type) {
      query = query.eq('collection_type', collection_type);
    }

    const { data: collections, error, count } = await query;

    if (error) throw error;

    res.json({
      collections,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ error: '获取收藏列表失败' });
  }
});

// 添加收藏
router.post('/collections', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { poem_id, collection_type = 'favorite', notes } = req.body;

    if (!poem_id) {
      return res.status(400).json({ error: '诗词ID是必填项' });
    }

    // 验证诗词存在
    const { data: poem, error: poemError } = await supabase
      .from('poems')
      .select('id')
      .eq('id', poem_id)
      .single();

    if (poemError || !poem) {
      return res.status(404).json({ error: '诗词不存在' });
    }

    const { data: collection, error } = await supabase
      .from('collections')
      .insert([{
        user_id,
        poem_id,
        collection_type,
        notes
      }])
      .select(`
        *,
        poems:poem_id(
          *,
          users:user_id(username, display_name),
          poetry_forms:poetry_form_id(name)
        )
      `)
      .single();

    if (error) {
      if (error.code === '23505') { // 唯一约束冲突
        return res.status(400).json({ error: '该诗词已收藏' });
      }
      throw error;
    }

    // 记录用户行为
    await supabase
      .from('user_behavior')
      .insert([{
        user_id,
        action_type: 'add_collection',
        target_type: 'poem',
        target_id: poem_id,
        metadata: { collection_type }
      }]);

    res.status(201).json(collection);
  } catch (error) {
    res.status(500).json({ error: '添加收藏失败' });
  }
});

// 移除收藏
router.delete('/collections/:poem_id', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { poem_id } = req.params;

    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('user_id', user_id)
      .eq('poem_id', poem_id);

    if (error) throw error;

    res.json({ message: '移除收藏成功' });
  } catch (error) {
    res.status(500).json({ error: '移除收藏失败' });
  }
});

// 获取用户统计数据
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    // 获取诗词数量统计
    const { data: poemStats, error: poemError } = await supabase
      .from('poems')
      .select('id, created_at, is_public')
      .eq('user_id', user_id);

    if (poemError) throw poemError;

    // 获取收藏数量统计
    const { data: collectionStats, error: collectionError } = await supabase
      .from('collections')
      .select('collection_type')
      .eq('user_id', user_id);

    if (collectionError) throw collectionError;

    // 计算统计数据
    const totalPoems = poemStats.length;
    const publicPoems = poemStats.filter(p => p.is_public).length;
    const privatePoems = totalPoems - publicPoems;
    
    const favoriteCollections = collectionStats.filter(c => c.collection_type === 'favorite').length;
    const studyCollections = collectionStats.filter(c => c.collection_type === 'study').length;

    // 获取最近创作时间
    const recentPoem = poemStats.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

    const stats = {
      poems: {
        total: totalPoems,
        public: publicPoems,
        private: privatePoems,
        last_created: recentPoem ? recentPoem.created_at : null
      },
      collections: {
        favorite: favoriteCollections,
        study: studyCollections,
        total: collectionStats.length
      }
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: '获取用户统计失败' });
  }
});

// 管理员接口：获取所有用户（需要管理员权限）
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50, user_type } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('users')
      .select('id, username, email, user_type, poetry_level, created_at, last_login')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (user_type) {
      query = query.eq('user_type', user_type);
    }

    const { data: users, error, count } = await query;

    if (error) throw error;

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ error: '获取用户列表失败' });
  }
});

export default router;