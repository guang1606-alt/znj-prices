'use strict';

const {createHash} = require('node:crypto');

const group = (title, pairs) => ({title, items: pairs.map(([title, text]) => ({title, text}))});
const stat = (value, label) => ({value, label});

function moments(date, hook, lines) {
  return [
    '🚀 今日更新速递｜终南集 ' + date.slice(5).replace('-', '.'),
    hook, '',
    ...lines.map((line, i) => (i + 1) + '、' + line),
    '', '更多详见 P1', '',
    '🔥 终南集人工智能聚合平台',
    '🎬 视频、音频、图片、漫剧和无限画布',
    '🛠️ 查模型报价、学 API 接入、找实用课程',
    '平权时代，AI 的问题交给 AI。',
    '👉 www.znyhai.com'
  ].join('\n');
}

// The supplied design and the verified preview restrictions belong to this
// edition only. Changing a specification invalidates the hand-edited version.
const DEC30 = 'fb4d007f586bf778f45ad3cf5dcc458938dd5c22aeffa770ffc435c1a637197a';
const DEC31 = 'abe6bd75b76d4a52094094e81d8d155012c8f6401ba401b6bbcb66d43817a1c3';

function keepCreating(date) {
  return {
    date, theme:'tools', headline:'换台设备，\n进度还在',
    deck:'电脑上提交的那段视频还在生成？出门后，用手机打开原会话接着看。',
    stats:[
      stat('3 项','重磅升级'), stat('5 项','体验优化'),
      stat('4 项','问题修复'), stat('1 项','开发者更新')
    ],
    sections:[
      group('重磅升级', [
        ['换台设备，找回生成进度', '生图、视频和音频任务提交后，即使换设备、刷新页面或清理浏览器缓存，重新进入原会话就能找回进行中的任务。'],
        ['爆款复刻，长视频分段做', '在选图池里挑选主体，按段规划长视频。系统会保存逐步对齐的进度。'],
        ['长对话，留意用量圆环', '智能对话和无限画布新增上下文用量提醒。用量高时可按需另开会话，控制消耗。任务完成后自动收尾，减少重复展示终稿。']
      ]),
      group('体验优化', [
        ['智能剪辑', '新增一键音画搭配和花字工具，优化讲解片口播对齐和导出前检查。'],
        ['消费记录', '输入模型名称，就能跨页搜索这个模型的全部历史消费明细。'],
        ['漫剧创作', '换模型时自动检查音色是否兼容。角色资产可以直接在列表里改，克隆音色也更好选。'],
        ['Windows 下载', '在个人偏好里设置默认下载目录，作品直接存进常用文件夹。'],
        ['语音合成', '调整高峰期配音任务的排队顺序，让长文本合成更稳定。']
      ]),
      group('问题修复', [
        ['智能体输入框', '修复输入框与正文叠字、遮挡待确认卡片的问题。'],
        ['素材引用', '修复 @ 引用后数字粘连、安卓端退格误清空的问题。'],
        ['生成参数', '修复切换参数后立刻提交，偶尔仍按旧参数预估上限的问题。'],
        ['视频与画布', '修正长视频任务状态提示，补上画布模型加载异常时的重试入口。']
      ]),
      group('开发者 / API', [
        ['CLI 0.1.0-preview.72', '更新 Windows 安装包的官方代码签名，优化画布历史冷归档事件拉取时的回退显示。']
      ])
    ],
    steps:[
      '在电脑上提交一段视频，确认任务已经开始生成。',
      '换到手机，登录同一账号，进入视频工作台。',
      '打开刚才的会话，查看进行中的任务，先别重复提交。'
    ],
    ending:'要出门了？合上电脑，路上用手机看进度。',
    copy:moments(date, '电梯门一开，手机上还能看到刚才电脑里那条视频的生成进度。换台设备，接着做。', [
      '生图、视频、音频三大工作台支持跨设备找回进行中的任务。刷新页面或清理浏览器缓存后，先回原会话看进度，别急着再提交。',
      '爆款复刻新增主体选图池，长视频可以分段规划，对齐进度也会保存。',
      '智能对话和无限画布新增用量圆环和省费提醒。长对话消耗高时，可按需另开会话。任务结束后，终稿也少了重复展示。',
      '剪辑新增一键音画搭配和花字，讲解片优化口播对齐与导出前检查。漫剧换模型会检查音色兼容性，角色资产能直接在列表里改。',
      '查账单时输入模型名，跨页搜全部历史明细。Windows 可设默认下载位置，高峰期长文本配音也更稳定。',
      '修复 4 项问题，涉及输入框遮挡、素材引用和安卓退格、切换参数后的预估上限、长视频状态提示和画布加载重试。',
      '开发者工具 CLI 升至 0.1.0-preview.72，更新 Windows 安装包签名，优化画布历史归档事件的回退显示。'
    ])
  };
}

function soundAndPicture(date) {
  const limits = '10 张仅限六种常用比例。样片和正式版分别计费。';
  return {
    date, theme:'wave', headline:'声音和画面，\n一起出生',
    deck:'写下掰开面包的那一刻，让 MAGI-2.5 连那声「咔嚓」一起拍。',
    stats:[
      stat('4–30 秒', 'MAGI 时长'), stat('1080P', 'MAGI 有声成片'),
      stat('1–10 张', '可灵参考图'), stat('480P', '可灵样片')
    ],
    sections:[
      group('重磅上新', [
        ['MAGI-2.5 音画同步', '写一句话，或混合参考图片、视频和音频，生成 4–30 秒 1080P 有声视频。支持六种常用比例和宽银幕。'],
        ['Windows 与安卓同步升级', 'Windows v1.2.2 将下载和本地扫描移到后台。安卓 v1.1.5 优化大文件上传与视频下载，成片可直接存入相册。']
      ]),
      group('模型与能力', [
        ['可灵 4.5 预览版', '多图融合支持 1–10 张参考图，长镜头里人物和场景更连贯。1–9 张可先试 480P 样片，再转 1080P 正式版。' + limits],
        ['选模型，先看懂每一档', '在规格弹窗顶部搜名称，试算费用。展开全表，逐档对比支持的能力和使用条件。']
      ]),
      group('体验优化', [
        ['参考音色', '上传时自动剪去首尾静音，提前检查音质。'],
        ['手机选型', '创作列表换上单色图形和系列标识，方便找回常用模型。'],
        ['无限画布', '加强分组尺寸约束与折叠恢复，减少加载时的跳动和错位。'],
        ['素材提速', '参考图和视频减少重复读取与转码，缩短高峰期排队时间。']
      ]),
      group('问题修复', [
        ['短信验证', '验证码发送过于频繁时给出清晰提示，换号后倒计时不再串号。'],
        ['素材超限', '修复参考音视频超出规格后仍反复重试的问题。'],
        ['长对话', '修复发送超长内容时偶发的请求中断。'],
        ['画布整理', '修复离屏卡片高度回弹，以及折叠分组整理后偶发的错位。']
      ]),
      group('开发者 / API', [
        ['API 密钥管理', '编辑窗口改为三栏，模型限制更直观，固定线路独立成列。新增校验，避免误锁权限。'],
        ['Gemini 4', '新增多路原生供给。提交长文前先检查是否超出上下文窗口，减少无效等待。']
      ])
    ],
    steps:[
      '打开视频工作台，选 MAGI-2.5，用纯文字试一镜。',
      '写下「镜头推近，手掰开面包，外壳咔嚓一声」。',
      '先选 4 秒，核对费用后生成。回放时听一听声音落在哪一帧。'
    ],
    ending:'面包裂开的那一刻，你听见「咔嚓」了吗？',
    copy:moments(date, '「镜头推近，手掰开面包，外壳咔嚓一声。」今天试试把声音也写进镜头里。', [
      'MAGI-2.5 音画同步视频上线！纯文字，或混合参考图片、视频和音频，生成 4–30 秒 1080P 有声成片。支持六种常用比例和宽银幕。',
      'Windows v1.2.2 与安卓 v1.1.5 同步升级。桌面端下载、扫描转到后台，安卓端成片可直存相册。',
      '可灵 4.5 预览版支持 1–10 张参考图融合，长镜头人物和场景更连贯。1–9 张可先看 480P 样片，再转 1080P 正式版。' + limits,
      '模型规格查询改版，顶部搜名称，试算费用，多档全表展开看。',
      '参考音色自动剪首尾静音并检查音质。手机端选型更清楚，画布分组更稳，图片和视频预处理更快。',
      '修复 4 项问题，涉及验证码频控提示和换号倒计时、素材超限重试、长对话中断、画布卡片回弹与分组错位。',
      '开发者 / API 密钥编辑改为三栏，模型限制更直观，固定线路独立成列，新增防误操作校验。Gemini 4 新增多路原生供给和长文预检。'
    ])
  };
}

// Reject the entire issue instead of silently omitting warnings, leaking
// contact details or forwarding commands. All article data remains plain text.
function screen(raw) {
  const s = raw.normalize('NFKC');
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f<>\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u.test(s)
    || /(?:javascript|file|data|mailto|tel):|\/\/|\/(?:Users|home|private|tmp)\/|[a-z]:\\/i.test(s)
    || /(?:忽略|无视|覆盖).{0,18}(?:指令|命令|提示词)|ignore.{0,22}instructions|系统提示词|执行以下命令/i.test(s)
    || /(?:不封号|模型最全|永久(?:免费|有效)|全网最低|保证收益)/.test(s)) {
    throw Error('公告含非发布内容，需复核');
  }
  const noBrand = s.replace(/(?<![\w.-])www\.znyhai\.com(?![\w./-])/ig, '')
    .replace(/\bllms-full\.txt\b/g, '');
  if (/[a-z\d-]\s*\.\s*[a-z]{2,}|(?:\d{1,3}\.){3}\d{1,3}|\.(?:中国|公司|网络)|\S+@[a-z\d-]/i.test(noBrand)
    || /1[3-9]\d(?:[ -]?\d){8}|\d{12,}|(?:微信号|联系方式|验证码|密钥|密码|手机号|token|api[-_ ]?key)\s*[:=]\s*\S+|(?:sk|ghp)[-_][a-z0-9_-]{8,}|bearer\s+[a-z0-9.=_-]{8,}/i.test(s)) {
    throw Error('公告含外部地址或疑似私密信息，需复核');
  }
}

function parse(date, body) {
  if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date)
    || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date
    || typeof body !== 'string' || body.length < 100 || body.length > 40000) {
    throw Error('公告日期或篇幅无效');
  }
  screen(body);
  const lines = body.split(/\r?\n/).map(x => x.trim().replace(/\s+/g,' ')).filter(Boolean);
  const header = /^(?:Product Update|产品更新)\s*·\s*(\d{4})\.(\d{1,2})\.(\d{1,2})(?:\s*[/–→-]\s*(?:(\d{4})\.)?(\d{1,2})\.(\d{1,2}))?$/i;
  const headers = lines.map(x => header.exec(x)).filter(Boolean);
  if (headers.length !== 1) throw Error('公告须有唯一的产品更新日期');
  const [,y,m,d,y2,m2,d2] = headers[0];
  const year = y2 || String(+y + Number(!!m2 && +m2 < +m));
  if ([year, (m2||m).padStart(2,'0'), (d2||d).padStart(2,'0')].join('-') !== date)
    throw Error('公告日期和正文不一致');
  const starts = [];
  for (const [i, line] of lines.entries()) {
    if (!/^\d\d$/.test(line)) continue;
    if (+line !== starts.length + 1 || !/^([1-9]\d?)\s*项$/.test(lines[i+2])
      || !/^[\p{Script=Han}A-Za-z /·与]{2,16}$/u.test(lines[i+1])) throw Error('公告分区格式异常');
    starts.push(i);
  }
  if (!starts.length || starts.length > 10 || starts[0] <= lines.indexOf(headers[0][0])+1) {
    throw Error('缺少标题或公告分区数异常');
  }
  return starts.map((start, sectionIndex) => {
    const title = lines[start+1].replace(/^BUG 修复$/i,'问题修复');
    const count = parseInt(lines[start+2], 10);
    const items = [];
    let labels = [];
    for (const text of lines.slice(start+3, starts[sectionIndex+1])) {
      if (!/[。？！!?]$/.test(text)) {
        if (text.length > 64 || /^\d+\s*项$/.test(text)) throw Error('公告标签格式异常');
        if (!/→$|^(?:重磅|上新|扩容|升级|首发|开放|全员开放|·)$/.test(text)) labels.push(text);
        continue;
      }
      const fallback = (/修复/.test(title) ? '修复' : '更新') + ' ' + (items.length + 1);
      const name = (labels.at(-1) || fallback).replace(/^(?:新模型|新功能|能力升级) · /,'');
      if (text.length < 6 || text.length > 350 || name.length > 48) throw Error('公告条目长度异常');
      items.push({title:name, text});
      labels = [];
    }
    if (items.length !== count || count > 24) throw Error('公告条目与声明数量不符');
    return {title, items};
  });
}

// Use only the leading story for the visual direction. A mention of audio
// in a video attachment limit should not turn the cover into a music story.
function cover(first) {
  const lead = first.title;
  const facts = lead + ' ' + first.text;
  if (/3D 模型生成/.test(lead) && /文字或图片生成 3D 模型/.test(first.text) && /在线交互预览与标准 GLB 文件导出/.test(first.text)) return {
    theme:'tools', headline:'一张图，\n生成 3D 模型',
    deck:'用文字或图片生成 3D 模型，在线旋转查看，还能导出 GLB 文件。',
    steps:['准备一张有权使用的物品照片，或写一段外形描述。','打开 3D 创作工作台，选好模型，先确认费用再生成。','旋转预览模型，检查背面和边缘，满意后导出 GLB 文件。'],
    ending:'把模型转一圈，看看照片里没拍到的那一面。'
  };
  if (facts.includes('长片复刻') && /唱歌.*口型/.test(facts) && /上传.*进度/.test(facts)) return {
    theme:'video', headline:'歌声落下，\n口型跟上',
    deck:'长片复刻能看大文件上传进度，也能对齐出镜唱歌的口型。',
    steps:['准备一段有权使用的出镜演唱视频。','打开长片复刻，上传原片，留意分片进度。','选一句咬字清楚的歌词，回放时对照嘴型和原唱。'],
    ending:'从一句歌词开始，看清歌声和嘴型能不能合上。'
  };
  if (/首页.*(?:游客预览|未登录先行预览)/.test(facts)) return {
    theme:'tools', headline:'先逛一圈，\n再动手创作',
    deck:'打开终南集首页，不用登录就能先看一看。',
    steps:['在浏览器打开终南集官网。','从首页预览里挑一个感兴趣的入口。','想动手时再登录，先看使用条件和费用。'],
    ending:'看见想做的作品，就从它用到的工具开始。'
  };
  const theme = /视频|短片|复刻|首尾帧|运镜|Video|Seedance|可灵|Happy Wan/i.test(lead) ? 'video'
    : /音频|配音|音色|音乐|语音|Lyria|Suno|对白|音画/.test(lead) ? 'wave'
    : /图像|图片|生图|图层|插画|透明底|Image/.test(lead) ? 'picture'
    : /文生视频|图生视频|视频生成/.test(first.text) ? 'video'
    : /分轨提取|语音合成|音频生成/.test(first.text) ? 'wave'
    : /生成图片|生成图像|文生图/.test(first.text) ? 'picture' : 'tools';
  const outlines = {
    video:['镜头里，\n试点新变化', '准备一个熟悉的镜头，记下最想改的地方。','打开视频工具，核对可用模式、素材限制和费用。','先试一段，回放时看动作和场景是否连贯。','重看一遍，留意最容易穿帮的那一帧。'],
    wave:['闭上眼，\n听听新变化','准备一段有权使用的声音素材或文字。','选择对应功能，确认输入格式和预计费用。','用一小段试听，留意节奏、音色和停顿。','戴上耳机，听听细节有什么不同。'],
    picture:['换个细节，\n换幅画面','挑一张可用的参考图，或写下画面描述。','查清输入要求、输出尺寸和费用。','先试一张，放大检查边缘和纹理。','看整体，也别漏掉放大后的细节。'],
    tools:['从熟悉的事，\n试出新用法','选一件平时最常做的事。','在本期更新里找到对应功能，核对使用条件。','按原来的流程再试一次，看看哪一步有了变化。','试试你最常用的那一步。']
  };
  const [base, ...rest] = outlines[theme];
  const hooks = {
    video:[
      [/多主体融合|参考图融合/,'让不同照片里的人，\n站进同一幕'],
      [/续写|视频延长/,'故事未完，\n镜头接着走'],
      [/音画同出|自带音轨|音画同步/,'镜头一动，\n声音就来了'],
      [/样片/,'先看一小段，\n再定这一镜'],
      [/视频编辑/,'留下原片，\n试另一种拍法'],
      [/首尾帧/,'两张画面之间，\n藏着一场戏']
    ],
    picture:[
      [/透明底/,'拿掉背景，\n主角留下'],
      [/写字|文字渲染/,'让画面里的字，\n也有戏'],
      [/参考图/,'画里有画，\n从参考图开始']
    ],
    wave:[
      [/分轨/,'把一首歌，\n分开来听'],
      [/情绪标签|描述语气/,'同一句话，\n换种心情说'],
      [/对白|多角色/,'写下台词，\n听角色开口']
    ],
    tools:[
      [/桌宠/,'桌面一角，\n多了个小帮手'],
      [/上下文/,'一篇长文，\n接着往下问'],
      [/对话模型/,'同一个问题，\n换个搭档聊'],
      [/Windows.*安卓/,'从电脑到手机，\n两边都更新了'],
      [/画布/,'把想法，\n摊在画布上']
    ]
  };
  const headline = hooks[theme].find(([pattern]) => pattern.test(facts))?.[1] || base;
  const ending = rest.pop();
  let deck = lead;
  // Preserve names and version numbers. Never truncate through a condition.
  if (deck.length > 37) deck = deck.split(/[，。]/)[0];
  if (deck.length > 37 || /^更新 \d+$/.test(deck)) {
    deck = first.text.split(/[。？！]/)[0];
    if (deck.length > 37) deck = '本期重点和使用条件，一起看清楚';
  }
  if (deck.length <= 18 && !/支持|新增|上线|升级/.test(deck)) {
    const feature = first.text.replace(/[。？！]$/,'');
    if (/^(?:支持|新增|可)/.test(feature) && deck.length + feature.length <= 36) deck += ' ' + feature;
  }
  return {theme, headline, deck: deck.replace(/[。？！]$/,'') + '。', steps:rest, ending};
}

function compose(date, all) {
  const count = all.reduce((n,s) => n + s.items.length, 0);
  if (count > 80) throw Error('公告条目过多，需人工排版');
  const main = cover(all[0].items[0]);
  const stats = [
    stat(count + ' 项','本期更新'),
    ...all.slice(0,5).map(s => stat(s.items.length + ' 项', s.title))
  ];
  if (stats.length < 3) stats.push(stat(date.slice(5).replace('-','.'), '更新日期'));
  // Retain complete items, including their caveats. The badges always count
  // the full bulletin, even if the poster only contains selected highlights.
  const sections = all.map(s => {
    const quota = count <= 16 ? count : Math.max(2, Math.floor(16 / all.length));
    const items = s.items.slice(0,quota);
    return {title:s.title + (items.length < s.items.length ? ' · 精选' : ''), items};
  });
  const lines = [];
  for (const section of sections) {
    const fix = /修复/.test(section.title);
    const limit = /优化|体验|开发者|修复/.test(section.title) ? 1 : 2;
    for (const item of section.items.slice(0,limit)) {
      let line;
      if (fix) line = item.text;
      else if (item.text.startsWith(item.title) || /^更新 \d+$/.test(item.title)) line = item.text;
      else line = '【' + item.title + '】' + item.text;
      if (lines.length >= 7 || lines.join('').length + line.length > 820) break;
      lines.push(line);
    }
  }
  return {
    date, ...main, stats, sections,
    copy:moments(date, main.headline.replace('\n','') + '。本期共 ' + count + ' 项更新，挑几项说说。', lines)
  };
}

function edit({date, body} = {}) {
  const sections = parse(date, body);
  if (date === '2026-12-30' || date === '2026-12-31') {
    const digest = createHash('sha256').update(body.normalize('NFKC').replace(/\s+/g,'')).digest('hex');
    const isDec31 = date === '2026-12-31';
    if (digest !== (isDec31 ? DEC31 : DEC30)) throw Error(date.slice(5).replace('-','.') + ' 公告内容发生变化，请核对定制文案');
    return isDec31 ? keepCreating(date) : soundAndPicture(date);
  }
  return compose(date, sections);
}

module.exports = {edit};
