import express from 'express';
import { supabase } from '../server.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// AI诗词分析
router.post('/analyze', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { poem_id, analysis_type, poem_content } = req.body;

    // 输入验证
    if (!analysis_type) {
      return res.status(400).json({ error: '分析类型是必填项' });
    }

    const validAnalysisTypes = ['rhyme', 'theme', 'style', 'quality', 'general'];
    if (!validAnalysisTypes.includes(analysis_type)) {
      return res.status(400).json({ error: '无效的分析类型' });
    }

    // 内容长度限制
    if (poem_content && poem_content.length > 5000) {
      return res.status(400).json({ error: '诗词内容过长，请控制在5000字符以内' });
    }

    let poemData;
    if (poem_id) {
      // 验证诗词ID格式
      if (typeof poem_id !== 'string' || poem_id.length > 100) {
        return res.status(400).json({ error: '无效的诗词ID' });
      }

      // 获取诗词数据
      const { data: poem, error: poemError } = await supabase
        .from('poems')
        .select('*')
        .eq('id', poem_id)
        .single();

      if (poemError || !poem) {
        return res.status(404).json({ error: '诗词不存在' });
      }
      poemData = poem;
    } else if (poem_content) {
      if (!poem_content.trim()) {
        return res.status(400).json({ error: '诗词内容不能为空' });
      }
      poemData = { content: poem_content.trim() };
    } else {
      return res.status(400).json({ error: '需要提供诗词ID或内容' });
    }

    // 模拟AI分析结果（实际项目中会调用真实的AI服务）
    const analysisResult = await simulateAIAnalysis(poemData, analysis_type);

    // 记录AI分析日志
    const { data: log, error: logError } = await supabase
      .from('ai_analysis_logs')
      .insert([{
        user_id,
        poem_id: poem_id || null,
        analysis_type,
        input_data: { poem_content: poemData.content.substring(0, 1000) }, // 限制输入数据大小
        output_data: analysisResult,
        ai_model: 'simulated-ai-v1',
        processing_time_ms: Math.floor(Math.random() * 1000) + 100
      }])
      .select()
      .single();

    if (logError) throw logError;

    res.json({
      analysis: analysisResult,
      log_id: log.id
    });
  } catch (error) {
    res.status(500).json({ error: 'AI分析失败' });
  }
});

// 获取AI分析历史
router.get('/analysis/history', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { page = 1, limit = 20, analysis_type } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('ai_analysis_logs')
      .select(`
        *,
        poems:poem_id(title, content)
      `)
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (analysis_type) {
      query = query.eq('analysis_type', analysis_type);
    }

    const { data: history, error, count } = await query;

    if (error) throw error;

    res.json({
      history,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ error: '获取分析历史失败' });
  }
});

// AI辅助创作建议
router.post('/suggest', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { 
      theme, 
      poetry_form_id, 
      current_content, 
      assistance_level = 50 
    } = req.body;

    if (!theme) {
      return res.status(400).json({ error: '主题是必填项' });
    }

    // 获取诗词格式信息（如果提供）
    let formInfo = null;
    if (poetry_form_id) {
      const { data: form, error: formError } = await supabase
        .from('poetry_forms')
        .select('*')
        .eq('id', poetry_form_id)
        .single();

      if (!formError) {
        formInfo = form;
      }
    }

    // 模拟AI创作建议
    const suggestions = await simulateCreationSuggestions({
      theme,
      form: formInfo,
      current_content,
      assistance_level
    });

    // 记录用户行为
    await supabase
      .from('user_behavior')
      .insert([{
        user_id,
        action_type: 'ai_suggestion',
        target_type: 'ai',
        metadata: { theme, assistance_level }
      }]);

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: '获取创作建议失败' });
  }
});

// 诗词相似性搜索（基于向量嵌入）
router.post('/similar', async (req, res) => {
  try {
    const { content, limit = 10 } = req.body;

    if (!content) {
      return res.status(400).json({ error: '需要提供诗词内容' });
    }

    // 模拟向量相似性搜索（实际项目中使用pgvector）
    const similarPoems = await simulateVectorSearch(content, limit);

    res.json({
      similar_poems: similarPoems,
      search_count: similarPoems.length
    });
  } catch (error) {
    res.status(500).json({ error: '相似性搜索失败' });
  }
});

// 模拟AI分析函数
async function simulateAIAnalysis(poemData, analysisType) {
  const content = poemData.content || '';
  const wordCount = content.length;

  switch (analysisType) {
    case 'rhyme':
      return {
        rhyme_scheme: detectRhymeScheme(content),
        rhyme_quality: Math.random() * 2 + 3, // 3-5分
        suggestions: generateRhymeSuggestions(content)
      };

    case 'theme':
      return {
        main_theme: detectMainTheme(content),
        related_themes: ['自然', '季节', '情感'],
        theme_coherence: Math.random() * 2 + 3,
        suggested_enhancements: generateThemeEnhancements(content)
      };

    case 'style':
      return {
        writing_style: detectWritingStyle(content),
        classical_references: detectClassicalReferences(content),
        originality_score: Math.random() * 2 + 3,
        style_recommendations: generateStyleRecommendations(content)
      };

    case 'quality':
      return {
        overall_score: Math.random() * 2 + 3,
        technical_score: Math.random() * 2 + 3,
        creative_score: Math.random() * 2 + 3,
        detailed_feedback: generateQualityFeedback(content)
      };

    default:
      return {
        analysis_type: analysisType,
        basic_metrics: {
          word_count: wordCount,
          line_count: content.split('\n').length,
          character_count: content.replace(/\s/g, '').length
        },
        general_assessment: '诗词结构完整，意境优美'
      };
  }
}

// 模拟创作建议函数
async function simulateCreationSuggestions(options) {
  const { theme, form, current_content, assistance_level } = options;

  return {
    theme_development: [
      `围绕"${theme}"主题，可以加入季节元素增强意境`,
      '考虑使用对比手法突出主题情感',
      '尝试从不同角度诠释主题，增加深度'
    ],
    vocabulary_suggestions: [
      '推荐使用词汇：明月、清风、流水、落花',
      '可以加入典故：嫦娥奔月、牛郎织女',
      '建议动词：飘、落、流、照'
    ],
    structural_advice: form ? [
      `遵循${form.name}的${form.line_count}句${form.character_count}字结构`,
      '注意平仄交替和对仗工整',
      '押韵建议：' + (form.rhyme_scheme?.pattern || 'AABA')
    ] : ['建议选择合适词牌规范创作'],
    creative_prompts: [
      `如果${theme}有颜色，会是什么颜色？`,
      `从${theme}中能听到什么声音？`,
      `如果用一句话描述${theme}的核心，会是什么？`
    ],
    assistance_level: assistance_level
  };
}

// 模拟向量搜索函数
async function simulateVectorSearch(content, limit) {
  // 模拟返回相似诗词
  return Array.from({ length: Math.min(limit, 5) }, (_, i) => ({
    id: `sim-${i}`,
    title: `相似诗词 ${i + 1}`,
    content: `这是与"${content.substring(0, 20)}..."相似的诗词内容`,
    similarity: 0.9 - (i * 0.1),
    author: '模拟作者',
    dynasty: '唐代'
  }));
}

// 辅助函数（简化实现）
function detectRhymeScheme(content) {
  const lines = content.split('\n').filter(line => line.trim());
  return lines.length >= 4 ? 'AABA' : '自由体';
}

function detectMainTheme(content) {
  const themes = ['自然', '爱情', '离别', '思乡', '人生'];
  return themes[Math.floor(Math.random() * themes.length)];
}

function detectWritingStyle(content) {
  const styles = ['豪放', '婉约', '清新', '沉郁', '飘逸'];
  return styles[Math.floor(Math.random() * styles.length)];
}

function generateRhymeSuggestions(content) {
  return ['调整第二句韵脚增强韵律感', '建议使用更传统的押韵模式'];
}

function generateThemeEnhancements(content) {
  return ['加入具体意象使主题更鲜明', '通过对比手法深化主题表达'];
}

function generateStyleRecommendations(content) {
  return ['尝试变换句式增加节奏感', '使用更多古典修辞手法'];
}

function generateQualityFeedback(content) {
  return {
    strengths: ['意境优美', '语言精炼'],
    improvements: ['可以加强情感递进', '结尾可以更有力'],
    technical_notes: ['平仄基本正确', '对仗工整']
  };
}

function detectClassicalReferences(content) {
  return ['明月几时有', '床前明月光'].filter(ref => content.includes(ref.substring(0, 2)));
}

export default router;