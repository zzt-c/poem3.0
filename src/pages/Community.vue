<template>
  <div class="page">
    <h2>社群互动</h2>
    <p>在这里，您可以与诗友交流、互评作品、参与挑战赛。</p>

    <div class="grid">
      <!-- 诗友智能匹配 -->
      <div class="card">
        <h3>诗友智能匹配</h3>
        <p class="muted">基于您的创作风格和兴趣偏好，为您匹配志同道合的诗友。</p>
        <button class="btn primary mt-3">寻找诗友</button>
      </div>

      <!-- 作品互评社区 -->
      <div class="card">
        <h3>作品互评社区</h3>
        <p class="muted">发布您的作品，获取AI和诗友的深度评价与建议。</p>
        <button class="btn primary mt-3">进入社区</button>
      </div>

      <!-- 创作挑战赛 -->
      <div class="card">
        <h3>创作挑战赛</h3>
        <p class="muted">参与定期主题创作比赛，与众多诗友一较高下。</p>
        <button class="btn primary mt-3">查看挑战</button>
      </div>

      <!-- 名师工作室 -->
      <div class="card grid-span-2">
        <h3>名师工作室</h3>
        <p class="muted">知名诗人开设在线创作指导课程，提升您的创作水平。</p>
        <ul class="list mt-3">
          <li>李白诗歌鉴赏与创作（李老师）</li>
          <li>宋词格律与意境（王老师）</li>
          <li>现代诗创作技巧（张老师）</li>
        </ul>
        <button class="btn mt-3">探索课程</button>
      </div>

      <!-- 社区动态/热门帖子 -->
      <div class="card grid-span-full">
        <h3>社区动态</h3>
        <p class="muted">查看最新热门帖子，发现精彩诗词作品和讨论。</p>
        <ul class="post-list mt-3">
          <li class="post-item">
            <span class="post-title">《春日游》：AI辅助创作的奇妙体验</span>
            <span class="post-meta">by 诗仙李白 · 1小时前 · 12评论</span>
          </li>
          <li class="post-item">
            <span class="post-title">求助：律诗平仄总是出错怎么办？</span>
            <span class="post-meta">by 诗圣杜甫 · 3小时前 · 25评论</span>
          </li>
          <li class="post-item">
            <span class="post-title">【挑战赛】咏梅主题，欢迎投稿！</span>
            <span class="post-meta">by 官方小助手 · 1天前 · 50评论</span>
          </li>
          <li class="post-item">
            <span class="post-title">分享：我的诗词学习心得与资源</span>
            <span class="post-meta">by 诗魔白居易 · 2天前 · 30评论</span>
          </li>
        </ul>
        <button class="btn mt-3">查看更多帖子</button>
      </div>
    </div>
  </div>
</template>

<script setup>
// 社群互动逻辑
</script>

<style scoped>
.page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px; /* 增加页面内边距 */
}

.grid {
  display: grid; /* 明确设置为网格布局 */
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); /* 调整最小宽度，适应性更强 */
  gap: 25px; /* 增加网格间距 */
  margin-top: 30px; /* 增加与标题的间距 */
}

.card {
  padding: 25px; /* 增加卡片内边距 */
  border-radius: 15px; /* 更圆润的边角 */
  background-color: var(--panel);
  box-shadow: var(--shadow);
  transition: all 0.3s ease-in-out; /* 更平滑的过渡效果 */
  display: flex; /* 内部使用 flexbox 布局 */
  flex-direction: column;
  justify-content: space-between; /* 内容上下对齐 */
}

.card:hover {
  transform: translateY(-7px); /* 更明显的上浮效果 */
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15); /* 悬停时更强的阴影 */
}

.card h3 {
  color: var(--primary);
  margin-bottom: 15px;
  font-size: 1.4rem; /* 略微增大标题字号 */
}

.card p {
  line-height: 1.7; /* 增加行高 */
  color: var(--text-light); /* 使用浅色文本 */
}

.muted {
  color: var(--text-light); /* 统一使用 text-light */
  font-size: 0.95rem; /* 略微增大字号 */
}

.list {
  list-style: none;
  padding: 0;
  margin: 0 0 15px 0; /* 调整列表外边距 */
}

.list li {
  padding: 8px 0; /* 增加列表项内边距 */
  border-bottom: 1px dashed var(--border);
}

.list li:last-child {
  border-bottom: none;
}

.btn {
  margin-top: auto; /* 按钮自动推到底部 */
  display: inline-block;
  padding: 12px 25px; /* 增大按钮内边距 */
  border-radius: 8px;
  background-color: var(--primary);
  color: #fff;
  text-decoration: none;
  transition: background-color 0.3s ease-in-out, transform 0.2s ease-in-out;
  font-weight: 600; /* 字体加粗 */
  text-align: center;
  border: none; /* 移除默认边框 */
  cursor: pointer; /* 明确光标类型 */
}

.btn:hover {
  background-color: var(--primary-dark); /* 悬停时使用深色 */
  transform: translateY(-2px); /* 按钮轻微上浮 */
}

.text-primary {
  color: var(--primary);
  font-weight: 600;
}

.text-info {
  color: var(--info); /* 确保 --info 变量已定义 */
  font-weight: 600;
}

.mt-3 {
  margin-top: 1rem;
}

.grid-span-2 {
  grid-column: span 2;
}

.grid-span-full {
  grid-column: 1 / -1; /* 占据所有列 */
}

.post-list {
  list-style: none;
  padding: 0;
  margin: 0; /* 移除默认外边距 */
}

.post-item {
  display: flex;
  flex-direction: column;
  padding: 15px 0; /* 增加垂直内边距 */
  border-bottom: 1px solid var(--border);
}

.post-item:last-child {
  border-bottom: none;
}

.post-title {
  font-weight: 600;
  color: var(--text-color); /* 使用文本主色 */
  margin-bottom: 8px; /* 增加标题下边距 */
  font-size: 1.1rem; /* 略微增大标题字号 */
}

.post-meta {
  font-size: 0.9rem; /* 略微增大元信息字号 */
  color: var(--text-light); /* 使用浅色文本 */
}
</style>