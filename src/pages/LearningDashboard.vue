<template>
  <div class="page">
    <h2>学习者门户 · 仪表盘</h2>
    <p>欢迎来到您的学习中心！在这里，您可以跟踪学习进度、进行水平测试、探索诗词解析。</p>

    <div class="grid">
      <!-- 我的学习进度 -->
      <div class="card">
        <h3>我的学习进度</h3>
        <ul class="list">
          <li>诗词格律基础：已完成 <span class="text-primary">80%</span></li>
          <li>意境赏析进阶：已完成 <span class="text-primary">50%</span></li>
          <li>创作技巧提升：<span class="text-muted">未开始</span></li>
        </ul>
        <button class="btn primary mt-3">查看详细报告</button>
      </div>

      <!-- 水平测试 -->
      <div class="card">
        <h3>水平测试</h3>
        <p class="muted">通过测试评估您的诗词水平，获取个性化学习建议。</p>
        <button @click="startTest" class="btn">开始测试</button>
        <div v-if="testResult" class="mt-3">
          <h4>测试结果：</h4>
          <p>您的诗词水平为：<span class="text-primary">{{ testResult.level }}</span></p>
          <p>建议您学习：<span class="text-info">{{ testResult.recommendation }}</span></p>
        </div>
      </div>

      <!-- 推荐课程 -->
      <div class="card">
        <h3>推荐课程</h3>
        <ul class="list">
          <li>《唐诗三百首精讲》</li>
          <li>《宋词鉴赏与创作》</li>
          <li>《诗词格律速成》</li>
        </ul>
        <button class="btn mt-3">探索更多课程</button>
      </div>

      <!-- 交互式诗词解析 -->
      <div class="card grid-span-2">
        <h3>交互式诗词解析</h3>
        <p class="muted">点击诗句，查看详细注解和意境分析。</p>
        <div class="poem-analysis">
          <p @click="showAnalysis('静夜思')" class="poem-line">床前明月光，</p>
          <p @click="showAnalysis('静夜思')" class="poem-line">疑是地上霜。</p>
          <p @click="showAnalysis('静夜思')" class="poem-line">举头望明月，</p>
          <p @click="showAnalysis('静夜思')" class="poem-line">低头思故乡。</p>
          <div v-if="currentAnalysis" class="analysis-detail mt-3">
            <h4>《静夜思》解析：</h4>
            <p><strong>意境：</strong> 诗人通过对月光的描绘，表达了对故乡的深切思念。</p>
            <p><strong>修辞：</strong> “疑是地上霜”运用比喻，将月光比作霜，增强了画面的清冷感。</p>
            <p><strong>情感：</strong> 望月思乡，是中华诗词中常见的母题，此诗以白描手法，情真意切。</p>
          </div>
        </div>
      </div>

      <!-- 最新动态 -->
      <div class="card">
        <h3>最新动态</h3>
        <ul class="list small">
          <li>您的新草稿《春日游》已保存。</li>
          <li>《诗词格律速成》课程更新。</li>
          <li>AI助手新增“典故推荐”功能。</li>
        </ul>
        <button class="btn mt-3">查看所有动态</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const testResult = ref(null);
const currentAnalysis = ref(null);

const startTest = () => {
  // 模拟测试结果
  testResult.value = {
    level: '中级',
    recommendation: '《宋词鉴赏与创作》'
  };
};

const showAnalysis = (poemTitle) => {
  // 模拟诗词解析
  currentAnalysis.value = {
    title: poemTitle,
    content: '这里是关于《' + poemTitle + '》的详细解析内容。'
  };
};
</script>

<style scoped>
.page {
  max-width: 1200px; /* 调整页面最大宽度 */
  margin: 0 auto;
}

.grid {
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); /* 响应式网格 */
  gap: 20px; /* 增加间距 */
  margin-top: 20px;
}

.card {
  padding: 20px;
  border-radius: 12px;
  background-color: var(--panel);
  box-shadow: var(--shadow); /* 使用全局阴影变量 */
  transition: transform 0.2s ease-in-out;
}

.card:hover {
  transform: translateY(-5px);
}

.card h3 {
  color: var(--primary);
  margin-bottom: 15px;
  font-size: 1.3rem;
}

.card p {
  line-height: 1.6;
}

.list {
  list-style: none;
  padding: 0;
  margin-bottom: 15px;
}

.list li {
  padding: 5px 0;
  border-bottom: 1px dashed var(--border);
}

.list li:last-child {
  border-bottom: none;
}

.btn {
  margin-top: 15px;
  display: inline-block;
  padding: 10px 20px;
  border-radius: 8px;
  background-color: var(--primary);
  color: #fff;
  text-decoration: none;
  transition: background-color 0.2s ease-in-out;
}

.btn:hover {
  background-color: #0056b3;
}

.text-primary {
  color: var(--primary);
  font-weight: 600;
}

.text-info {
  color: var(--info);
  font-weight: 600;
}

.text-muted {
  color: var(--muted);
}

.mt-3 {
  margin-top: 1rem;
}

.grid-span-2 {
  grid-column: span 2;
}

.poem-analysis p {
  cursor: pointer;
  padding: 5px 0;
  transition: color 0.2s ease-in-out;
}

.poem-analysis p:hover {
  color: var(--primary);
  text-decoration: underline;
}

.analysis-detail {
  background-color: #e9f7ef; /* 浅绿色背景 */
  border-left: 4px solid var(--accent);
  padding: 15px;
  border-radius: 8px;
}

.analysis-detail h4 {
  color: var(--accent);
  margin-top: 0;
}
</style>