export async function analyzePoem(poem, form) {
  await new Promise(r => setTimeout(r, 400));
  const clean = (poem || '');
  const len = clean.replace(/\s+/g, '').length;
  const tone = Math.min(100, 50 + Math.random() * 40 + (len % 10));
  const rhyme = Math.min(100, 45 + Math.random() * 40 + (form === 'lvshi' ? 10 : 0));
  const anti = Math.min(100, 40 + Math.random() * 45 + (form === 'lvshi' ? 20 : 0));

  // 模拟高亮：随机挑选若干字符位置作为“平仄/押韵异常”
  const highlights = [];
  const count = Math.min(5, Math.floor(len / 6));
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * Math.max(1, len));
    highlights.push({ index: idx, type: Math.random() > 0.5 ? 'tone' : 'rhyme' });
  }

  const suggestions = [
    '增强结尾押韵一致性，避免韵脚漂移。',
    '尝试引入对仗句式，提升结构美感。',
    '丰富意象层次，如“风、月、江、花”的互文呼应。',
    '注意平仄节奏，关键字位置尽量合规。',
    '标题可更聚焦主题，提高辨识度。'
  ];

  return {
    tone_score: Math.round(tone) / 10,
    rhyme_score: Math.round(rhyme) / 10,
    antithesis_score: Math.round(anti) / 10,
    highlights,
    suggestions
  };
}

export async function suggestTitle(theme, form) {
  await new Promise(r => setTimeout(r, 200));
  const base = theme?.trim() || '春江';
  const map = { jueju: '绝句', lvshi: '律诗', ci: '长相思' };
  const suffix = map[form] || '新吟';
  const pool = ['拾光', '远歌', '夜行', '初晴', '烟雨', '旧梦', '清影', '流年'];
  const tail = pool[Math.floor(Math.random() * pool.length)];
  return `${base}${tail}·${suffix}`;
}

export async function suggestAllusions(theme) {
  await new Promise(r => setTimeout(r, 150));
  const t = theme?.trim() || '';
  const candidates = [
    '春风得意', '江南好', '月下独酌', '烟笼寒水', '花间一壶酒', '明月松间照', '大漠孤烟直'
  ];
  return candidates.filter((c, i) => (t ? c.includes(t[0]) || i % 2 === 0 : i % 2 === 0)).slice(0, 3);
}