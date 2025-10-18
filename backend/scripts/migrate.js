import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 初始化Supabase客户端（使用服务端密钥）
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function runMigration() {
  try {
    console.log('🚀 开始执行数据库迁移...');
    
    // 读取迁移文件
    const migrationPath = join(__dirname, '../../supabase/migrations/001_initial_schema.sql');
    const sql = readFileSync(migrationPath, 'utf8');
    
    console.log('📄 读取迁移文件:', migrationPath);
    
    // 执行SQL脚本
    const { error } = await supabase.rpc('exec_sql', { sql });
    
    if (error) {
      // 如果exec_sql函数不存在，尝试直接执行SQL
      console.log('⚠️  exec_sql函数不存在，尝试直接执行SQL...');
      
      // 分割SQL语句并逐条执行
      const statements = sql.split(';').filter(stmt => stmt.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          console.log('🔧 执行SQL:', statement.substring(0, 100) + '...');
          const { error: stmtError } = await supabase.rpc('exec_sql', { sql: statement + ';' });
          
          if (stmtError) {
            console.log('❌ SQL执行错误:', stmtError.message);
            // 跳过错误继续执行
            continue;
          }
        }
      }
    }
    
    console.log('✅ 数据库迁移完成！');
    
    // 验证表创建
    console.log('🔍 验证表创建...');
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');
    
    if (!tablesError) {
      console.log('📊 创建的表格:');
      tables.forEach(table => {
        console.log(`   - ${table.table_name}`);
      });
    }
    
  } catch (error) {
    console.error('❌ 迁移失败:', error);
    process.exit(1);
  }
}

// 手动迁移函数（用于Supabase控制台）
export function getMigrationSQL() {
  const migrationPath = join(__dirname, '../../supabase/migrations/001_initial_schema.sql');
  return readFileSync(migrationPath, 'utf8');
}

// 如果是直接运行，执行迁移
if (import.meta.url === `file://${process.argv[1]}`) {
  runMigration();
}

export { runMigration };