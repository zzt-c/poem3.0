import express from 'express';
import { supabase } from '../server.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 获取学习课程列表
router.get('/courses', async (req, res) => {
  try {
    const { page = 1, limit = 20, difficulty_level } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('learning_courses')
      .select('*')
      .eq('is_published', true)
      .order('difficulty_level', { ascending: true })
      .range(offset, offset + limit - 1);

    if (difficulty_level) {
      query = query.eq('difficulty_level', parseInt(difficulty_level));
    }

    const { data: courses, error, count } = await query;

    if (error) throw error;

    res.json({
      courses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ error: '获取课程列表失败' });
  }
});

// 获取课程详情
router.get('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: course, error } = await supabase
      .from('learning_courses')
      .select('*')
      .eq('id', id)
      .eq('is_published', true)
      .single();

    if (error || !course) {
      return res.status(404).json({ error: '课程不存在' });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ error: '获取课程详情失败' });
  }
});

// 获取用户学习进度
router.get('/progress', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const { data: progress, error } = await supabase
      .from('learning_progress')
      .select(`
        *,
        learning_courses:course_id(*)
      `)
      .eq('user_id', user_id)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: '获取学习进度失败' });
  }
});

// 开始学习课程
router.post('/courses/:id/start', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { id: course_id } = req.params;

    // 验证课程存在
    const { data: course, error: courseError } = await supabase
      .from('learning_courses')
      .select('id')
      .eq('id', course_id)
      .eq('is_published', true)
      .single();

    if (courseError || !course) {
      return res.status(404).json({ error: '课程不存在' });
    }

    // 检查是否已经开始学习
    const { data: existingProgress, error: progressError } = await supabase
      .from('learning_progress')
      .select('*')
      .eq('user_id', user_id)
      .eq('course_id', course_id)
      .single();

    if (progressError && progressError.code !== 'PGRST116') { // PGRST116表示没有找到记录
      throw progressError;
    }

    if (existingProgress) {
      return res.status(400).json({ error: '已经开始学习此课程' });
    }

    // 创建学习进度
    const { data: progress, error } = await supabase
      .from('learning_progress')
      .insert([{
        user_id,
        course_id,
        current_lesson: 1,
        progress_percentage: 0
      }])
      .select(`
        *,
        learning_courses:course_id(*)
      `)
      .single();

    if (error) throw error;

    // 记录用户行为
    await supabase
      .from('user_behavior')
      .insert([{
        user_id,
        action_type: 'start_course',
        target_type: 'course',
        target_id: course_id
      }]);

    res.status(201).json(progress);
  } catch (error) {
    res.status(500).json({ error: '开始学习失败' });
  }
});

// 更新学习进度
router.put('/progress/:course_id', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { course_id } = req.params;
    const { current_lesson, progress_percentage, completed } = req.body;

    // 验证学习进度存在
    const { data: existingProgress, error: checkError } = await supabase
      .from('learning_progress')
      .select('*')
      .eq('user_id', user_id)
      .eq('course_id', course_id)
      .single();

    if (checkError || !existingProgress) {
      return res.status(404).json({ error: '学习进度不存在' });
    }

    const updateData = {
      current_lesson: current_lesson || existingProgress.current_lesson,
      progress_percentage: progress_percentage || existingProgress.progress_percentage,
      updated_at: new Date().toISOString()
    };

    if (completed) {
      updateData.completed_at = new Date().toISOString();
      updateData.progress_percentage = 100;
    }

    const { data: progress, error } = await supabase
      .from('learning_progress')
      .update(updateData)
      .eq('user_id', user_id)
      .eq('course_id', course_id)
      .select(`
        *,
        learning_courses:course_id(*)
      `)
      .single();

    if (error) throw error;

    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: '更新学习进度失败' });
  }
});

// 获取诗词知识库
router.get('/knowledge', async (req, res) => {
  try {
    const { page = 1, limit = 20, knowledge_type, dynasty, theme } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('poetry_knowledge')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (knowledge_type) {
      query = query.eq('knowledge_type', knowledge_type);
    }
    if (dynasty) {
      query = query.overlaps('related_dynasties', [dynasty]);
    }
    if (theme) {
      query = query.overlaps('related_themes', [theme]);
    }

    const { data: knowledge, error, count } = await query;

    if (error) throw error;

    res.json({
      knowledge,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ error: '获取知识库失败' });
  }
});

// 搜索知识库
router.get('/knowledge/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { data: knowledge, error } = await supabase
      .from('poetry_knowledge')
      .select('*')
      .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    res.json(knowledge);
  } catch (error) {
    res.status(500).json({ error: '搜索知识库失败' });
  }
});

// 获取推荐学习内容（基于用户水平）
router.get('/recommendations', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const user_level = req.user.poetry_level;

    // 基于用户水平推荐课程
    let difficultyRange;
    switch (user_level) {
      case 'beginner':
        difficultyRange = [1, 2];
        break;
      case 'intermediate':
        difficultyRange = [2, 3];
        break;
      case 'advanced':
        difficultyRange = [3, 4];
        break;
      case 'expert':
        difficultyRange = [4, 5];
        break;
      default:
        difficultyRange = [1, 3];
    }

    const { data: recommendedCourses, error: coursesError } = await supabase
      .from('learning_courses')
      .select('*')
      .eq('is_published', true)
      .gte('difficulty_level', difficultyRange[0])
      .lte('difficulty_level', difficultyRange[1])
      .limit(5);

    if (coursesError) throw coursesError;

    // 推荐相关诗词知识
    const { data: recommendedKnowledge, error: knowledgeError } = await supabase
      .from('poetry_knowledge')
      .select('*')
      .limit(5);

    if (knowledgeError) throw knowledgeError;

    res.json({
      recommended_courses: recommendedCourses || [],
      recommended_knowledge: recommendedKnowledge || []
    });
  } catch (error) {
    res.status(500).json({ error: '获取推荐内容失败' });
  }
});

export default router;