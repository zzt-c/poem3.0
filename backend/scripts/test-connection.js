import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

async function testConnections() {
  console.log('🔍 测试诗境寻踪后端连接...\n');

  // 测试 Supabase 连接
  console.log('1. 测试 Supabase 数据库连接...');
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );

    // 测试基本查询
    const { data, error } = await supabase
      .from('poetry_forms')
      .select('count')
      .limit(1);

    if (error) {
      console.log('❌ Supabase 连接失败:', error.message);
    } else {
      console.log('✅ Supabase 连接成功');
    }
  } catch (error) {
    console.log('❌ Supabase 连接异常:', error.message);
  }

  // 测试环境变量配置
  console.log('\n2. 检查环境变量配置...');
  const requiredEnvVars = [
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY', 
    'SUPABASE_SERVICE_ROLE_KEY',
    'JWT_SECRET',
    'NODE_ENV'
  ];

  let allEnvVarsSet = true;
  requiredEnvVars.forEach(envVar => {
    if (!process.env[envVar]) {
      console.log(`❌ ${envVar} 未设置`);
      allEnvVarsSet = false;
    } else {
      console.log(`✅ ${envVar} 已配置`);
    }
  });

  // 测试服务器配置
  console.log('\n3. 检查服务器配置...');
  console.log(`✅ 服务端口: ${process.env.PORT || 3001}`);
  console.log(`✅ 运行环境: ${process.env.NODE_ENV}`);
  console.log(`✅ CORS 域名: ${process.env.CORS_ORIGIN}`);

  // 总结
  console.log('\n📊 连接测试总结:');
  if (allEnvVarsSet) {
    console.log('✅ 所有必需环境变量已配置');
  } else {
    console.log('⚠️  部分环境变量缺失，请检查配置');
  }

  console.log('\n🚀 启动命令:');
  console.log('  开发环境: npm run backend:dev');
  console.log('  生产环境: npm start');
}

// 如果是直接运行，执行测试
if (import.meta.url.includes(process.argv[1])) {
  testConnections().catch(console.error);
}

export { testConnections };