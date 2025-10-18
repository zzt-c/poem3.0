-- 诗境寻踪(AI-Poetry) 数据库初始化脚本
-- 创建时间: 2025-10-17
-- 版本: v1.0

-- 启用必要的扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 为用户表添加密码字段（如果表已存在）
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'password_hash') THEN
        ALTER TABLE users ADD COLUMN password_hash TEXT;
    END IF;
END $$;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT, -- 加密后的密码
    display_name VARCHAR(100),
    avatar_url TEXT,
    bio TEXT,
    user_type VARCHAR(20) DEFAULT 'learner' CHECK (user_type IN ('creator', 'learner', 'researcher', 'admin')),
    poetry_level VARCHAR(20) DEFAULT 'beginner' CHECK (poetry_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- 诗词格式表（词牌、格律等）
CREATE TABLE poetry_forms (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    form_type VARCHAR(20) CHECK (form_type IN ('jueju', 'lushi', 'cipai', 'other')),
    rhyme_scheme JSONB, -- 韵律格式
    line_count INTEGER,
    character_count INTEGER,
    difficulty_level INTEGER CHECK (difficulty_level BETWEEN 1 AND 5),
    dynasty VARCHAR(50), -- 所属朝代
    example_text TEXT, -- 示例文本
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 诗词作品表
CREATE TABLE poems (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    poetry_form_id UUID REFERENCES poetry_forms(id),
    dynasty VARCHAR(50),
    theme VARCHAR(100), -- 主题
    tags TEXT[], -- 标签数组
    is_public BOOLEAN DEFAULT true,
    is_ai_assisted BOOLEAN DEFAULT false,
    ai_assistance_level INTEGER CHECK (ai_assistance_level BETWEEN 0 AND 100),
    quality_score DECIMAL(3,2) CHECK (quality_score BETWEEN 0 AND 5),
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 诗词向量嵌入表（用于相似性搜索）
CREATE TABLE poem_embeddings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    poem_id UUID REFERENCES poems(id) ON DELETE CASCADE,
    embedding VECTOR(1536), -- OpenAI embedding维度
    embedding_type VARCHAR(50) DEFAULT 'content', -- content, theme, style等
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 学习课程表
CREATE TABLE learning_courses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    difficulty_level INTEGER CHECK (difficulty_level BETWEEN 1 AND 5),
    estimated_duration INTEGER, -- 预计学习时长（分钟）
    cover_image_url TEXT,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 学习进度表
CREATE TABLE learning_progress (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID REFERENCES learning_courses(id) ON DELETE CASCADE,
    current_lesson INTEGER DEFAULT 1,
    progress_percentage INTEGER CHECK (progress_percentage BETWEEN 0 AND 100),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, course_id)
);

-- 诗词知识库（典故、意象、历史背景）
CREATE TABLE poetry_knowledge (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    knowledge_type VARCHAR(50) CHECK (knowledge_type IN ('allusion', 'imagery', 'history', 'technique', 'other')),
    related_dynasties TEXT[],
    related_themes TEXT[],
    source_reference TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 评论表
CREATE TABLE comments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    poem_id UUID REFERENCES poems(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE, -- 支持回复
    content TEXT NOT NULL,
    is_ai_generated BOOLEAN DEFAULT false,
    ai_analysis JSONB, -- AI分析结果
    like_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 收藏表
CREATE TABLE collections (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    poem_id UUID REFERENCES poems(id) ON DELETE CASCADE,
    collection_type VARCHAR(20) DEFAULT 'favorite' CHECK (collection_type IN ('favorite', 'study', 'reference')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, poem_id, collection_type)
);

-- AI分析记录表
CREATE TABLE ai_analysis_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    poem_id UUID REFERENCES poems(id) ON DELETE CASCADE,
    analysis_type VARCHAR(50) CHECK (analysis_type IN ('rhyme', 'theme', 'style', 'quality', 'suggestion')),
    input_data JSONB,
    output_data JSONB,
    ai_model VARCHAR(100),
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 用户行为记录表
CREATE TABLE user_behavior (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL,
    target_type VARCHAR(50), -- poem, course, user等
    target_id UUID,
    metadata JSONB, -- 额外信息
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 内容审核记录表
CREATE TABLE content_moderation (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    content_type VARCHAR(50) CHECK (content_type IN ('poem', 'comment', 'user')),
    content_id UUID,
    moderator_id UUID REFERENCES users(id),
    status VARCHAR(20) CHECK (status IN ('pending', 'approved', 'rejected', 'flagged')),
    reason TEXT,
    ai_analysis JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引优化查询性能
CREATE INDEX idx_poems_user_id ON poems(user_id);
CREATE INDEX idx_poems_created_at ON poems(created_at);
CREATE INDEX idx_poems_public ON poems(is_public) WHERE is_public = true;
CREATE INDEX idx_poems_tags ON poems USING GIN(tags);
CREATE INDEX idx_poem_embeddings_vector ON poem_embeddings USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX idx_comments_poem_id ON comments(poem_id);
CREATE INDEX idx_learning_progress_user ON learning_progress(user_id);
CREATE INDEX idx_user_behavior_user_action ON user_behavior(user_id, action_type);
CREATE INDEX idx_user_behavior_created_at ON user_behavior(created_at);

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为需要更新时间的表添加触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_poems_updated_at BEFORE UPDATE ON poems FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_content_moderation_updated_at BEFORE UPDATE ON content_moderation FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 插入初始数据：常见诗词格式
INSERT INTO poetry_forms (name, description, form_type, rhyme_scheme, line_count, character_count, difficulty_level, dynasty) VALUES
('五言绝句', '四句五言诗，讲究平仄对仗', 'jueju', '{"pattern": "AABA"}', 4, 20, 2, '唐代'),
('七言绝句', '四句七言诗，意境深远', 'jueju', '{"pattern": "AABA"}', 4, 28, 3, '唐代'),
('五言律诗', '八句五言诗，格律严谨', 'lushi', '{"pattern": "ABABCDCD"}', 8, 40, 4, '唐代'),
('七言律诗', '八句七言诗，对仗工整', 'lushi', '{"pattern": "ABABCDCD"}', 8, 56, 5, '唐代'),
('浣溪沙', '词牌名，双调四十二字', 'cipai', '{"pattern": "AABBAACCDD"}', 6, 42, 3, '宋代'),
('水调歌头', '词牌名，双调九十五字', 'cipai', '{"pattern": "复杂"}', 19, 95, 5, '宋代');

-- 启用Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE poems ENABLE ROW LEVEL SECURITY;
ALTER TABLE poetry_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE poetry_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_analysis_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_behavior ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_moderation ENABLE ROW LEVEL SECURITY;

-- 创建RLS策略（简化版，实际使用时需要根据业务需求调整）
CREATE POLICY "用户可查看自己的信息" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "用户可更新自己的信息" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "公开诗词可被所有人查看" ON poems FOR SELECT USING (is_public = true);
CREATE POLICY "用户可管理自己的诗词" ON poems FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "诗词格式公开" ON poetry_forms FOR SELECT USING (true);
CREATE POLICY "知识库内容公开" ON poetry_knowledge FOR SELECT USING (true);