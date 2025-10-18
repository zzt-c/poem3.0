// 简单测试脚本 - 验证Supabase连接
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

console.log('🔍 开始测试Supabase连接...');

// 检查环境变量
console.log('\n📋 环境变量检查:');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ 已设置' : '❌ 未设置');
console.log('SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✅ 已设置' : '❌ 未设置');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  console.log('\n❌ 环境变量缺失，无法测试连接');
  process.exit(1);
}

// 测试连接
async function testConnection() {
  try {
    console.log('\n🔗 正在连接Supabase...');
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );

    // 简单查询测试
    console.log('📊 执行测试查询...');
    const { data, error } = await supabase
      .from('poetry_forms')
      .select('*')
      .limit(1);

    if (error) {
      console.log('❌ 连接失败:', error.message);
    } else {
      console.log('✅ 连接成功!');
      console.log('📄 查询结果:', data ? `获取到 ${data.length} 条记录` : '无数据');
    }
  } catch (error) {
    console.log('❌ 连接异常:', error.message);
  }
}

testConnection();