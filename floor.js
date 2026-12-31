// 主楼安全阀：酒馆这一楼写成故事没有。只在本机看一份副本，不改原文、不发请求
// 宁可多放行：认得出一句叙事、一个动作、一句对白，就算写成了。只有整楼都不是故事，才让小狗先等着
import { declines, unthink } from './dog.js';

// 为什么先不做梦。solo：这一楼里没有能用的东西，要做也只能不参考它
export const WHY = {
  empty: { say: '这一楼是空的，没收到字。', solo: true },
  error: { say: '这一楼只有接口的报错，没有故事。', solo: true },
  refuse: { say: '模型在这一楼说它不写，没有故事。', solo: true },
  notes: { say: '这一楼只看到书外的记录、状态栏或选项，没找到正文。' },
  half: { say: '这一楼写到一半就停下了。' },
  busy: { say: '等了好一会儿，这一楼还在变，小狗没敢动。' },
  unsure: { say: '小狗看不准这一楼写成了没有。' },
};

// 书外的东西：标签名、折叠栏的标题、状态栏里常见的栏目
const NOTE_TAG = /^(?:think(?:ing)?|reason(?:ing)?|cot|思考.*|思维链?.*|story-record|.*记录|备忘.*|memo(?:ry|ries)?|summar(?:y|ies)|.*总结|摘要|概要|小结|recap|status\w*|state|stats?|状态.*|info(?:block|bar|panel)?|panel|面板|options?|choices?|选项.*|行动.*|分支.*|branch(?:es)?|plan(?:ning)?|outline|大纲|规划|update\w*|variables?|变量.*|vars?|json\w*|initvar|meta\w*|disclaimer|免责.*|notes?|备注|注释|ooc|comments?|table\w*|表格.*|image\w*|img|pic|绘图|生图|prompts?|吐槽|自检.*|check\w*)$/i;
const MAIN_TAG = /^(?:正文|content|story|text|maintext|main|narrative|novel|body|game\w*|scene|剧情|故事|小说|内容)$/i;
const NOTE_HEAD = /状态|面板|总结|摘要|小结|概要|记录|记忆|备忘|思考|思维|选项|行动|分支|变量|大纲|规划|档案|属性|数值|好感|背包|物品|任务|日程|status|summary|memo|note|think|reason|option|choice|plan|inventory|stats?\b/i;
const SIDE_HEAD = /小剧场|论坛|弹幕|评论|朋友圈|热搜|吐槽/; // 书外的热闹：是字，可不是这一楼的正文
const KEY = /^(?:时间|日期|今日|当前时间|地点|位置|当前地点|所在地|场所|天气|气温|场景|服装|衣着|着装|穿着|打扮|姿势|姿态|动作|行为|状态|身体|身体状态|心情|情绪|表情|内心|心声|想法|内心想法|内心独白|好感|好感度|亲密度|信任|信任度|羞耻度|兴奋度|体力|精力|生命|生命值|魔力|理智|金钱|金币|余额|资产|物品|背包|道具|持有|装备|任务|当前任务|目标|计划|待办|关系|关系阶段|阶段|回合|轮次|楼层|字数|总结|摘要|概要|小结|记录|备注|备忘|伏笔|线索|剧情进度|进度|角色|姓名|年龄|身份|人物|在场|在场人物|npc|hp|mp|sp|time|date|location|place|weather|scene|status|mood|outfit|clothing|affection|relationship|inventory|quest|goal|note|summary|characters?|name|age)$/i;
const PICK = /^(?:(?:[-•·▪▸►]|\d{1,2}|[A-Ha-h]|[①-⑳]|[一二三四五六七八]|选项\s*[\dA-Za-z一二三四五六]?|行动\s*[\dA-Za-z一二三四五六]?)\s*[.、)）:：]|[①-⑳]|[-•·▪▸►]\s)\s*\S/;
const QUOTE = /[“「『"][^”」』"]*[^\s”」』"][^”」』"]*[”」』"]/;
const WORDS = /[\p{L}\p{N}]/u;

// 模型说它不写：整句都是在回写作的话。带引号的是人物在说话，不算
const ZH_NO = /^(?:(?:很|非常|真的|十分|实在)?(?:抱歉|对不起|遗憾|不好意思)[，,、\s]*)?(?:但是?|不过|恐怕)?[，,\s]*(?:作为[^，,]{0,16}[，,]\s*)?(?:我|本模型|本助手)(?:目前|恐怕|真的|暂时|现在|实在)?(?:无法|不能|不可以|没法|不便|没办法|不会|拒绝|难以)(?:再|直接|够)?(?:为你|为您|帮你|帮您|替你|按照?[^，,]{0,10})?(?:继续|接着)?(?:生成|创作|撰写|续写|编写|写作|写出|写|提供|协助|满足|完成|处理|执行|参与|描写|描绘|输出|扮演|进行|回应|回答|响应|展开|支持|帮助|继续)[^“”「」]{0,24}?(?:请求|要求|内容|故事|情节|剧情|场景|对话|角色扮演|创作|任务|文本|正文|描写|互动|章节|段落|部分|话题|写作)(?:的(?:请求|要求|内容|创作|描写))?(?:[，,](?:因为|由于|这|它|其中|该|此类|因此|所以).*)?$/;
const ZH_SURE = /抱歉|对不起|遗憾|不好意思|作为|为你|为您|帮你|帮您|请求|生成|撰写|续写|该内容|此类|这类/;
const EN_NO = /^(?:(?:i(?:'m| am) (?:really |very |so |truly )?sorry|sorry|unfortunately|i apologi[sz]e|apologies)[,.! ]*(?:but )?)?(?:as an ai[^,]*, ?)?i (?:can(?:'|no)t|can not|am (?:unable|not able) to|won't be able to|will not|won't|must decline|have to decline|need to decline)\b(?! help (?:but|\w+ing)\b)[^"]*\b(?:requests?|content|story|scene|role-?play(?:ing)?|write|writing|continue|generate|create|assist|help|provide|fulfil+|comply|depict|engage)\b/i;
const EN_SURE = /sorry|unfortunately|apolog|as an ai|request|content|generat|assist|comply|provide|role-?play|decline/i;
// 拒了之后常跟着的客套：解释原因、换个提议
const KIND = /我可以|我能(?!看|听|感)|可以为|可以帮|为您|如果你(?:愿意|希望|需要|想)|如果您|请告诉|请提供|建议|替代|换一?个|其他(?:方向|内容|方式|话题)|政策|准则|规范|使用条款|安全|不适合|不恰当|不当|敏感|露骨|违反|涉及|理解你|理解您|协助|讨论|探讨|\bi can\b|\bi could\b|i'd be|happy to|would you|let me know|instead|alternative|polic|guideline|feel free|understand|appreciate|however|if you/i;
// 接口把报错当成回话送过来
const ERR = /^\W*(?:(?:api|http|proxy|upstream|network|fetch|request|server|stream|connection)\s*(?:request\s*)?(?:error|failed|failure|time-?out|closed|refused)\b|(?:error|错误|报错|失败)\s*[:：\]】)）-]*\s*(?:code\s*)?(?:\d{3}\b|.*(?:api|http|request|time-?out|connect|fetch|json|token|quota|模型|接口|请求|网络|服务|上游|密钥|额度|超时))|(?:http\s*)?[45]\d{2}\s*(?:[:：-]\s*)?(?:bad request|unauthorized|payment required|forbidden|not found|too many requests|internal server error|bad gateway|service unavailable|gateway time-?out)|(?:rate limit|quota|insufficient (?:balance|quota|credit))|(?:empty|no) (?:response|candidates?|content|output)\b|(?:request|response|content|prompt)\s*(?:was\s*)?(?:blocked|filtered)|blocked by|(?:请求|接口|连接|生成)(?:失败|出错|超时|报错|错误|被拒绝|过于频繁)|网络(?:错误|异常|超时)|(?:余额|额度)(?:不足|已用完|用尽)|(?:内容|输入|输出|请求)(?:已)?被(?:拦截|屏蔽|过滤)|空回复$)/i;

const neat = (l) => l.replace(/<[^<>\n]{0,200}>/g, ' ').replace(/^[\s>#*_~`|=-]+|[\s*_~`|=]+$/g, '').replace(/\s+/g, ' ').trim();
const sentences = (l) => l.split(/(?<=[。！？!?；;…])|(?<=\.)\s+/).map((x) => x.trim()).filter((x) => WORDS.test(x));
const bare = (x) => x.replace(/’/g, "'").replace(/[。！!…；;.\s]+$/, '');
// 这一句是不是在回绝：2 很明白，1 像，0 不是
function refusing(l) {
  if (l.length > 400 || QUOTE.test(l)) return 0;
  if (declines(l)) return 2;
  let top = 0;
  for (const s of sentences(l).map(bare)) {
    if (declines(s)) return 2;
    if (ZH_NO.test(s)) top = Math.max(top, ZH_SURE.test(s) ? 2 : 1); else if (EN_NO.test(s)) top = Math.max(top, EN_SURE.test(s) ? 2 : 1);
  }
  return top;
}
// 一行字是什么：say 对白，story 叙述，no 回绝，err 报错，note 书外的记录和选项，head 标题，'' 没有字
function kindOf(line) {
  const raw = line.trim();
  const l = neat(raw);
  if (QUOTE.test(l)) return 'say';
  if (!WORDS.test(l)) return '';
  if (/^[|｜].*[|｜]$/.test(raw)) return 'note'; // 表格
  if (l.length < 200 && ERR.test(l)) return 'err';
  if (refusing(l)) return 'no';
  if (/^#{1,6}\s/.test(raw) || (/^第[\d一二三四五六七八九十百零两]+[章回节卷幕]/.test(l) && !/[。！？，]/.test(l))) return l.length < 40 ? 'head' : 'story';
  if (/^[【\[［][^】\]］]{1,80}[】\]］]$/.test(l)) return 'note'; // 整行括起来的：【十二月三十一日 夜】这一类
  const kv = /^[【\[［(（「]?\s*([^\s：:。！？，“”"「」]{1,10})\s*[】\]］)）」]?\s*[：:]\s*(.*)$/.exec(l.replace(/^[^\p{L}\p{N}【\[［(（「]+/u, ''));
  if (kv && KEY.test(kv[1])) return 'note';
  const br = /^[【\[［]\s*([^】\]］]{1,10}?)\s*[】\]］]/.exec(l);
  if (br && KEY.test(br[1])) return 'note';
  if (PICK.test(raw.replace(/^[\s>*_]+/, '')) && l.length < 160) return 'pick';
  return 'story';
}
// 把一份正文拆开：书外的挪走，剩下的才拿来认。折叠栏不整块丢：好些人的正文就藏在里头
function open(raw, tag) {
  const { body, open: thinking, mull } = unthink(raw, tag, true);
  const out = { main: [], side: '', page: '', notes: 0, front: 0, loose: thinking && !body.trim() ? mull : '' };
  const note = () => { out.notes++; return '\n'; };
  let s = body.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<%[\s\S]*?%>/g, '')
    .replace(/<(style|script|svg|canvas)\b[\s\S]*?<\/\1\s*>/gi, () => { out.front++; return '\n'; })
    .replace(/```([a-z]*)[^\n]*\n([\s\S]*?)(?:```|$)/gi, (m, lang, x) => { if (/^(?:html|css|js|javascript|json|ya?ml|xml|svg|vue|toml|mermaid)$/i.test(lang) || /<(?:div|table|html|body|section)\b/i.test(x)) { out.front++; out.side += `\n${x}`; if (/<\/?[a-z]/i.test(x)) out.page += `\n${x.replace(/<[^<>]{0,600}>/g, '\n')}`; return '\n'; } return `\n${x}\n`; });
  for (let k = 0; k < 40; k++) { // 折叠栏从里往外拆
    const m = /<details\b[^>]*>((?:(?!<details\b)[\s\S])*?)<\/details\s*>/i.exec(s);
    if (!m) break;
    const t = /<summary\b[^>]*>([\s\S]*?)<\/summary\s*>/i.exec(m[1]);
    const head = neat(t?.[1] || '');
    const inner = t ? m[1].replace(t[0], '\n') : m[1];
    let put = `\n${inner}\n`;
    if (SIDE_HEAD.test(head)) { out.side += `\n${inner}`; put = note(); } else if (NOTE_HEAD.test(head)) put = note();
    s = s.slice(0, m.index) + put + s.slice(m.index + m[0].length);
  }
  for (let k = 0; k < 80; k++) { // 有名字的一段：<记录>、<status>、<正文>……普通的网页标签留给后面去壳
    const m = [...s.matchAll(/<([^\s<>/!][^\s<>/]*)(?:\s[^<>]*)?>((?:(?!<\1[\s>])[\s\S])*?)<\/\1\s*>/g)].find((x) => NOTE_TAG.test(x[1]) || MAIN_TAG.test(x[1]));
    if (!m) break;
    if (NOTE_TAG.test(m[1])) { s = s.slice(0, m.index) + note() + s.slice(m.index + m[0].length); continue; }
    out.main.push(m[2]); s = `${s.slice(0, m.index)}\n${s.slice(m.index + m[0].length)}`;
  }
  // 开了头没收尾：后面都是它的。正文忘了收尾的照收；记录前头要是已经有字，只砍记录
  s = s.replace(/<([^\s<>/!][^\s<>/]*)(?:\s[^<>]*)?>([\s\S]*)$/g, (m, n, x) => { if (NOTE_TAG.test(n)) return note(); if (MAIN_TAG.test(n)) { out.main.push(x); return '\n'; } return m; });
  out.rest = s;
  return out;
}
function read(text) {
  const n = { say: 0, story: 0, no: 0, err: 0, note: 0, pick: 0, head: 0 };
  const lines = [];
  const put = (k, t) => { n[k]++; lines.push([k, t]); };
  for (const l of String(text).split('\n')) {
    const k = kindOf(l);
    if (k === 'no') for (const x of sentences(neat(l))) put(refusing(x) ? 'no' : 'story', x); // 一行里又有回绝、又有别的话：一句一句分开看
    else if (k) put(k, neat(l));
  }
  return { n, lines };
}
function verdict({ n, lines }) {
  const tale = lines.filter(([k]) => k === 'say' || k === 'story');
  const first = lines.find(([k]) => k !== 'head' && k !== 'note');
  if (first?.[0] === 'no' && !n.say && lines.map(([, t]) => t).join('').length < 1200) { // 头一句就在回绝，又没有一句对白：后面是客套还是真故事
    const kind = tale.filter(([, t]) => KIND.test(t) || refusing(t)).length;
    if (kind === tale.length) return refusing(first[1]) > 1 || kind ? 'refuse' : 'unsure';
    if (kind) return 'unsure';
  }
  if (tale.length) return '';
  if (n.err) return 'error';
  if (n.no) return lines.some(([k, t]) => k === 'no' && refusing(t) > 1) ? 'refuse' : 'unsure';
  if (n.note || n.pick) return 'notes';
  return 'empty'; // 只有一个标题，或者什么都没有
}
// 看一楼。stopped：读者自己按了停。回 { ok } 或者 { ok: false, why }
export function look(raw, { tag, stopped = false } = {}) {
  const no = (why) => ({ ok: false, why });
  const t = String(raw ?? '');
  if (!t.trim()) return no('empty');
  if (/^\s*\{[\s\S]*\}\s*$/.test(t)) { try { const j = JSON.parse(t); if (j?.error || (j?.code && j?.message)) return no('error'); } catch { /* 不是报错的那种就照常看 */ } }
  const o = open(t, tag);
  for (const part of [o.main.join('\n'), o.rest]) if (part.trim() && !verdict(read(part))) return stopped ? no('half') : { ok: true };
  const why = verdict(read([...o.main, o.rest].join('\n')));
  if (why === 'refuse' || why === 'error') return no(why);
  if (o.page) { // 整楼写在网页里的卡：里头有成段的叙述，也是故事；只有几栏数值的是面板
    const tale = read(o.page).lines.filter(([k, x]) => (k === 'say' || k === 'story') && /[。！？…”」]$/.test(x)).map(([, x]) => x);
    if (tale.length > 2 && tale.join('').length >= 100) return stopped ? no('half') : { ok: true };
  }
  if (/[“「]|[。！？]/.test(neat(o.side.replace(/\n/g, ' '))) && neat(o.side.replace(/\n/g, ' ')).length > 40) return no('unsure'); // 字都写在网页里、小剧场里：可能是故事，也可能是面板
  if (o.loose && read(o.loose).n.say + read(o.loose).n.story) return no('unsure'); // 只开了思考、没收尾：分不清哪儿是想的哪儿是写的
  if (why === 'unsure') return no(why);
  if (o.notes || o.front) return no('notes');
  return no(why || 'unsure');
}
// 还在变没有：看全文长短、末尾和整篇的指纹，不能只看开头
export function mark(m) {
  const t = String(m?.mes ?? '');
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return `${t.length}|${h.toString(36)}|${t.slice(-24)}`;
}
