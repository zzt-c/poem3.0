<template>
  <div class="page">
    <h2>研究分析平台</h2>
    <p>深入洞察您的诗词创作与学习数据，发现趋势与规律。</p>

    <div class="grid">
      <!-- 创作趋势 -->
      <div class="card">
        <h3>创作趋势</h3>
        <p class="muted">您的创作频率、题材偏好、风格演变。</p>
        <div class="chart-placeholder">
          <p>（模拟图表：近一年创作量趋势图）</p>
          <ul class="list small">
            <li>本月创作：<span class="text-primary">12</span> 首</li>
            <li>最爱题材：<span class="text-info">山水</span></li>
            <li>平均字数：<span class="text-primary">28</span> 字</li>
          </ul>
        </div>
      </div>

      <!-- 学习效果 -->
      <div class="card">
        <h3>学习效果</h3>
        <p class="muted">知识点掌握情况、测试成绩、进步曲线。</p>
        <div class="chart-placeholder">
          <p>（模拟图表：知识点掌握雷达图）</p>
          <ul class="list small">
            <li>平均测试分：<span class="text-primary">85</span> 分</li>
            <li>掌握知识点：<span class="text-info">80%</span></li>
            <li>学习时长：<span class="text-primary">120</span> 小时</li>
          </ul>
        </div>
      </div>

      <!-- AI 辅助分析 -->
      <div class="card">
        <h3>AI 辅助分析</h3>
        <p class="muted">AI 建议采纳率、创作效率提升、灵感来源。</p>
        <div class="chart-placeholder">
          <p>（模拟图表：AI 建议采纳率饼图）</p>
          <ul class="list small">
            <li>建议采纳率：<span class="text-primary">75%</span></li>
            <li>创作效率提升：<span class="text-info">20%</span></li>
            <li>AI 灵感贡献：<span class="text-primary">高</span></li>
          </ul>
        </div>
      </div>

      <!-- 热门诗词分析 -->
      <div class="card grid-span-2">
        <h3>热门诗词分析</h3>
        <p class="muted">平台内最受欢迎的诗词作品及其特点。</p>
        <div class="table-placeholder mt-3">
          <table>
            <thead>
              <tr>
                <th>作品名称</th>
                <th>作者</th>
                <th>浏览量</th>
                <th>点赞数</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>《静夜思》</td>
                <td>李白</td>
                <td>12,345</td>
                <td>2,890</td>
              </tr>
              <tr>
                <td>《水调歌头·明月几时有》</td>
                <td>苏轼</td>
                <td>9,876</td>
                <td>1,567</td>
              </tr>
              <tr>
                <td>《将进酒》</td>
                <td>李白</td>
                <td>8,765</td>
                <td>1,234</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 用户行为洞察 -->
      <div class="card">
        <h3>用户行为洞察</h3>
        <p class="muted">用户活跃度、功能偏好、社区互动。</p>
        <div class="chart-placeholder">
          <p>（模拟图表：用户活跃度柱状图）</p>
          <ul class="list small">
            <li>日活跃用户：<span class="text-primary">500+</span></li>
            <li>最常用功能：<span class="text-info">AI建议</span></li>
            <li>社区参与度：<span class="text-primary">中</span></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 研究分析平台逻辑
</script>

<style scoped>
.page {
  max-width: 1200px;
  margin: 0 auto;
}

.grid {
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.card {
  padding: 20px;
  border-radius: 12px;
  background-color: var(--panel);
  box-shadow: var(--shadow);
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

.muted {
  color: var(--muted);
  font-size: 0.9rem;
}

.chart-placeholder, .table-placeholder {
  background-color: #f8f9fa;
  border: 1px dashed var(--border);
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  color: var(--muted);
  min-height: 150px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.chart-placeholder p, .table-placeholder p {
  margin-bottom: 10px;
}

.table-placeholder table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
}

.table-placeholder th, .table-placeholder td {
  border: 1px solid var(--border);
  padding: 8px;
  text-align: left;
}

.table-placeholder th {
  background-color: #e9ecef;
  color: var(--text);
}

.text-primary {
  color: var(--primary);
  font-weight: 600;
}

.text-info {
  color: var(--info);
  font-weight: 600;
}

.mt-3 {
  margin-top: 1rem;
}

.grid-span-2 {
  grid-column: span 2;
}
</style>