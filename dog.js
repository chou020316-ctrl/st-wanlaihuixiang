// 小狗的笔：接口怎么连、资料怎么念、指令怎么拼、稿子怎么收、预设怎么认。
// 这里不碰界面，也不存东西；要什么都由外面递进来，方便单独检查
import { leads } from './cast.js';

// ---------- 接口 ----------
export function endpoint(u) {
  let s = String(u || '').trim().replace(/\/+$/, '');
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  if (/\/chat\/completions$/i.test(s)) return s;
  if (/\/v\d+[a-z0-9]*$/i.test(s) || /\/openai$/i.test(s)) return `${s}/chat/completions`;
  return `${s}/v1/chat/completions`;
}
const CORS = '连不上：这个接口不让网页直接访问，或者地址打错了。换一个支持网页直连的地址试试；电脑或 Termux 版酒馆也可以在 config.yaml 里把 enableCorsProxy 打开。';
const SLOW = '等太久了：接口一直没有字过来。模型想得深的话，可以到接口那一页把超时改长';
const TOO_LONG = /context.?(?:length|limit|window|size)|(?:prompt|input|request|messages?|content)[^.]{0,40}too (?:long|large|many)|(?:token|input).{0,60}exceed|exceed.{0,50}(?:token|context)|input length should|maximum (?:number of )?(?:input )?tokens|(?:上下文|输入|内容|提示词|token)[^，。]{0,12}(?:过长|太长|超出|超过|超限)|(?:超出|超过)[^，。]{0,14}(?:上下文|长度|token)/i;
// 只看接口明示的信号。请求被拒、过滤了输出、模型拒写和普通空回包不是一回事。
const BLOCKED = /^(?:(?:image_)?(?:content_filter(?:ed)?|safety|prohibited_content|block(?:ed|list)|recitation|spii)|content_policy_violation|responsibleaipolicyviolation|content_blocked|moderation_blocked|filter|filtered|safety_block|prohibited)$/i;
const problem = {
  input: '接口明确拦下了这次输入。可以在「读什么」里核对这次带上的资料',
  held: '接口报告了内容限制，没收到正文',
  refusal: '模型明确拒绝了这次写作，没收到正文',
};
function signalOf(j, c = j?.choices?.[0], d = c?.delta || c?.message) {
  const b = j?.promptFeedback?.blockReason;
  if (typeof b === 'string' && b.trim() && !/UNSPECIFIED$/i.test(b)) return 'input';
  const e = j?.error ?? j;
  const end = c?.finish_reason || j?.delta?.stop_reason || j?.stop_reason || j?.candidates?.[0]?.finishReason;
  if ([end, e?.code, e?.type, e?.innererror?.code].some((v) => BLOCKED.test(v))) return 'held';
  if (end === 'refusal' || (typeof d?.refusal === 'string' && d.refusal.trim()) ||
      (Array.isArray(d?.content) && d.content.some((p) => p?.type === 'refusal' && p?.refusal))) return 'refusal';
  return '';
}
function failureSignal(raw) {
  try { return signalOf(JSON.parse(raw)); } catch { return ''; }
}
export function explain(status, text) {
  const reason = failureSignal(text);
  if (reason) return problem[reason];
  if (status === 403) return '接口拒绝了访问（403），请检查权限或接口限制';
  const t = String(text || '').toLowerCase();
  if (status === 401) return `密钥不对，或者过期了（${status}）`;
  // 哪一样参数不认，先认出来：这种回话里也常带着 model 这个词，别说成「没有这个模型」
  if (status === 400 && /reasoning_effort|effort/.test(t)) return '这个接口不认你选的思考强度：到接口那一页换一档，或者改回 auto';
  if (status === 400 && /max_tokens|max_completion_tokens/.test(t)) return '「最大 token」填得超过这个模型的上限了：到接口那一页改小一点，或者空着';
  if (status === 400 && /temperature/.test(t)) return '这个接口不认你填的温度：到接口那一页改一改，或者空着';
  if (status === 413 || (TOO_LONG.test(t) && (status !== 429 || /too large/.test(t)))) return `发过去的太长，这个模型一次装不下（${status}）。到「读什么」里少勾几条世界书试试`;
  if (/model/.test(t) && /not.?found|not exist|does not|invalid|不存在|无效|unknown|no such/.test(t)) return '没有这个模型：看看模型名有没有打错，也可以点「读取模型列表」挑';
  if (status === 404) return '地址不对：这个地址下面找不到聊天接口（404）';
  if (status === 402 || /insufficient|余额|balance|quota|credit/.test(t)) return '账户余额不足，或者额度用完了';
  if (status === 429) return '请求太频繁，被接口限流了（429），等一会儿再试';
  if ([504, 522, 524].includes(status)) return `等得太久，中转站自己断开了（${status}）。换个快一点的模型再试`;
  if (status >= 500) return `接口那头出错了（${status}），不是你这边的问题，过一会儿再试`;
  return `接口没接受（${status}）`;
}
const oops = (status, raw) => Object.assign(new Error(explain(status, raw)), { raw: String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 400) });
// 先直连；被浏览器拦了（跨域）就试酒馆自带的转发
async function send(url, init, headers) {
  try { return await fetch(url, init); } catch (e) {
    if (e?.name === 'AbortError') throw e;
    let r = null;
    try { r = await fetch(`/proxy/${url}`, { ...init, headers: { ...(headers?.()['X-CSRF-Token'] ? { 'X-CSRF-Token': headers()['X-CSRF-Token'] } : {}), ...init.headers } }); } catch (e2) { if (e2?.name === 'AbortError') throw e2; }
    if (r && !(r.status === 404 && /html/i.test(r.headers.get('content-type') || ''))) return r;
    throw new Error(CORS);
  }
}
const auth = (a) => (String(a.key || '').trim() ? { Authorization: `Bearer ${String(a.key).trim()}` } : {});
const say = (x) => (Array.isArray(x) ? x.map((y) => (typeof y === 'string' ? y : y?.text || '')).join('') : typeof x === 'string' ? x : '');
const MIND = 60000; // 一章的思考最多留这么多字，书的文件别被它撑得太大
// 边收边拆：来一块认一块。OpenAI、Claude、Gemini 几种写法都认，一整个回来的（不是流式）也认
export function reader(onText = () => {}) {
  const out = { text: '', think: 0, mind: '', finish: '', error: null, done: false }; // think、mind：接口另外给的思考，多少字、写了什么
  let buf = '';
  let kind = '';
  let pend = '';
  const eat = (j) => {
    const c = j.choices?.[0];
    if (c?.index > 0) return;
    const d = c?.delta || c?.message || {};
    const mark = signalOf(j, c, d);
    if (mark && (!out.signal || mark === 'input')) out.signal = mark;
    if (j.error) { out.error = j.error; return; }
    const thought = say(d.reasoning_content ?? d.reasoning) || say(j.delta?.thinking);
    const bit = say(c ? d.content ?? c.text : j.delta?.text ?? j.content ?? (j.candidates?.[0]?.content?.parts || []).filter((x) => x.text && !x.thought));
    if (bit && out.finish) out.loose = true; // 早就说「写完了」，可字还在来：这家的「写完了」不能当真
    out.finish = String(c?.finish_reason || j.delta?.stop_reason || j.stop_reason || j.candidates?.[0]?.finishReason || out.finish);
    out.think += thought.length;
    if (thought && out.mind.length < MIND) out.mind = (out.mind + thought).slice(0, MIND);
    out.text += bit;
    if (bit || thought) onText(out);
  };
  const line = (l) => {
    if (!l.trim()) { pend = ''; return; }
    const m = /^data:\s?(.*)$/.exec(l);
    if (!m) return;
    const s = pend + m[1];
    if (s.trim() === '[DONE]') { out.done = true; return; }
    let j;
    try { j = JSON.parse(s); } catch { pend = `${s}\n`; return; }
    pend = '';
    eat(j);
  };
  return {
    out,
    push(piece) {
      buf += piece;
      if (!kind) { const h = buf.trimStart(); if (h.length < 6 && !h.includes('\n')) return; kind = /^(?:data|event|id|retry)?:/.test(h) ? 'sse' : 'json'; }
      if (kind !== 'sse') return;
      const ls = buf.split(/\r\n|\n|\r/);
      buf = ls.pop();
      ls.forEach(line);
    },
    end() {
      if (kind === 'sse') { if (buf.trim()) line(buf); } else if (buf.trim()) { try { eat(JSON.parse(buf)); } catch { out.odd = true; } }
      buf = '';
      return out;
    },
  };
}
// 读者给这个接口单独设的几样：空着的一样都不发，听接口自己的
export const EFFORT = [['auto', 'auto'], ['off', '关'], ['low', 'low'], ['medium', 'medium'], ['high', 'high'], ['max', 'max']];
// 「关」：叫模型别自己先想。各家的开关叫法不一样，照地址和模型名认，一种一种递；都不让关的，换成最低一档，最低也不认就什么都不说
export function offWays(a) {
  const u = String(a.url || '');
  const m = String(a.model || '');
  const none = { reasoning_effort: 'none' };
  const low = [{ send: { reasoning_effort: 'low' } }, { send: {} }];
  if (/gemini/i.test(m) && !/2\.5-flash/i.test(m)) return low; // 谷歌的说明：2.5 Pro、3 系、4 系都关不掉，最低一档就是 low
  const own = /openrouter\.ai/i.test(u) ? { reasoning: { enabled: false } }
    : /siliconflow|dashscope|aliyuncs/i.test(u) || /qwen|qwq/i.test(m) ? { enable_thinking: false }
      : /gemini|gpt|grok|(?:^|[/_-])o\d/i.test(m) ? null
        : { thinking: { type: 'disabled' } }; // Claude、DeepSeek、GLM、Kimi、豆包、混元认的都是这一种
  return [...(!own ? [none] : own.reasoning ? [own] : [{ ...own, ...none }, own]).map((x) => ({ send: x, off: true })), ...low];
}
export const canOff = (a) => offWays(a).some((w) => w.off); // 一看就知道关不掉的，界面上不摆这一档
export const offKey = (a) => `${endpoint(a.url)}|${String(a.model || '').trim()}`; // 哪一种管用，按接口和模型记着，下回直接用
const PICKY = /thinking|reason|effort|unknown|unrecogni[sz]ed|unsupported|not support|unexpected|extra|additional propert|invalid[_ ](?:param|arg|field|value)|不支持|参数/i;
const num = (x) => { const n = Number(String(x ?? '').trim()); return String(x ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };
export const knobs = (a) => ({
  ...(num(a.temp) !== null ? { temperature: num(a.temp) } : {}),
  ...(num(a.max) > 0 ? { max_tokens: Math.round(num(a.max)) } : {}),
  ...(a.effort && a.effort !== 'auto' && a.effort !== 'off' ? { reasoning_effort: a.effort === 'max' && /gemini/i.test(a.model || '') ? 'high' : a.effort } : {}), // Gemini 最高一档就叫 high
});
// 发出去，一边收一边往外报。停掉、断线、等太久，只要手里已经有字就交回去，用不用由外面定（cut 说明是怎么断的）
export async function ask(a, messages, { onText, onCall, signal, headers, wait = 480000, quiet = 4000 } = {}) {
  const url = endpoint(a.url);
  if (!url) throw new Error('还没填接口地址');
  const ctrl = new AbortController();
  let why = '';
  const stop = () => { why = 'stop'; ctrl.abort(); };
  if (signal?.aborted) stop(); else signal?.addEventListener('abort', stop);
  const t0 = Date.now();
  let tm;
  const lim = num(a.wait) > 0 ? num(a.wait) * 1000 : wait; // 这么久没有新字过来才算超时：有字在来就重新算，一共最长四十分钟
  const arm = () => { clearTimeout(tm); tm = setTimeout(() => { why = 'slow'; ctrl.abort(); }, Math.max(1000, Math.min(lim, 2400000 - (Date.now() - t0)))); };
  arm();
  let rd = reader(onText);
  const ways = a.effort === 'off' ? offWays(a) : null;
  let out = false; // 发出去了，还没等到回话
  let way = ways && a.shut?.k === offKey(a) ? Math.min(a.shut.s || 0, ways.length - 1) : 0;
  const shut = () => (ways ? { shut: { k: offKey(a), s: way, off: !!ways[way].off, n: rd.out.think } } : {}); // off：接口收下了「关」；n：可它还是想了多少字
  const next = (said) => ways && way < ways.length - 1 && PICKY.test(said) && !TOO_LONG.test(said) && (way += 1); // 这种关法它不认，换下一种
  try {
    const post = async (more) => { out = true; const r = await send(url, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', ...auth(a) }, body: JSON.stringify({ model: String(a.model || '').trim(), messages, stream: true, ...more }) }, headers); out = false; onCall?.(); return r; };
    let more = knobs(a);
    const body = () => (ways ? { ...more, ...ways[way].send } : more);
    let got;
    for (;;) {
      let res = await post(body());
      for (let k = 0; !res.ok && k < 5; k++) { // 被退回来的不算次数：换个它认的说法再递一次
        const said = await res.text();
        if (failureSignal(said)) throw oops(res.status, said);
        if (res.status === 400 && more.max_tokens && /max_completion_tokens/.test(said)) { const { max_tokens: n, ...rest } = more; more = { ...rest, max_completion_tokens: n }; } else if (res.status === 400 && more.reasoning_effort === 'max' && /effort/i.test(said)) more = { ...more, reasoning_effort: 'high' };
        else if ([401, 402, 403, 404, 429].includes(res.status) || !next(said)) throw oops(res.status, said);
        res = await post(body());
      }
      if (!res.ok) throw oops(res.status, await res.text());
      const src = res.body?.getReader?.();
      if (!src) rd.push(await res.text());
      else {
        const dec = new TextDecoder();
        const hush = () => new Promise((r) => { setTimeout(() => r(null), rd.out.loose ? quiet * 8 : quiet); });
        for (;;) { // 说了「写完了」之后四秒没动静，就当那头忘了挂电话；每一块都说「写完了」的那种，等半分钟
          const r = await (rd.out.finish ? Promise.race([src.read(), hush()]) : src.read());
          if (!r) { src.cancel().catch(() => {}); break; }
          if (r.done) { rd.push(dec.decode()); break; }
          arm();
          rd.push(dec.decode(r.value, { stream: true }));
          if (rd.out.done) { src.cancel().catch(() => {}); break; }
        }
      }
      got = rd.end();
      if (!got.error || got.text) break;
      const said = typeof got.error === 'string' ? got.error : JSON.stringify(got.error);
      if (got.signal) throw new Error(problem[got.signal]);
      if (!next(said)) throw oops(Number(got.error.code || got.error.status) || 400, said);
      rd = reader(onText); // 有的中转站先说「好」，再在里头报错：一样换下一种关法
    }
    if (got.odd) throw new Error('接口回的东西看不懂：这个地址可能不是 OpenAI 格式的接口');
    return { ...shut(), text: got.text, think: got.think, mind: got.mind, finish: got.finish, ...(got.signal ? { signal: got.signal } : {}), cut: got.error ? 'net' : /^(?:length|max_tokens)$/i.test(got.finish) ? 'length' : '' };
  } catch (e) {
    if (out && (why === 'slow' || why === 'stop')) onCall?.();
    const got = rd.end();
    if (why === 'stop') return { ...shut(), text: got.text, think: got.think, mind: got.mind, finish: '', cut: 'stop' };
    if (got.signal && !got.text.trim()) throw new Error(problem[got.signal]);
    if (got.text.trim()) return { ...shut(), ...(got.signal ? { signal: got.signal } : {}), text: got.text, think: got.think, mind: got.mind, finish: '', cut: why || 'net' };
    if (why === 'slow') throw new Error(SLOW);
    if (e?.name === 'AbortError' || /network|failed|load/i.test(e?.message || '')) throw Object.assign(new Error('网断了，或者接口那头挂断了'), { raw: e?.message });
    throw e;
  } finally { clearTimeout(tm); signal?.removeEventListener('abort', stop); }
}
export async function test(a, headers) {
  const t0 = Date.now();
  const r = await ask(a, [{ role: 'user', content: '测试连接：只回复「收到」两个字。' }], { wait: 180000, headers });
  return { sec: ((Date.now() - t0) / 1000).toFixed(1), text: r.text.trim(), shut: r.shut };
}
export async function models(a, headers) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await send(endpoint(a.url).replace(/\/chat\/completions$/i, '/models'), { method: 'GET', signal: ctrl.signal, headers: auth(a) }, headers);
    const text = await res.text();
    if (!res.ok) throw oops(res.status, text);
    let j;
    try { j = JSON.parse(text); } catch { throw new Error('这个接口没有给模型列表，手动填模型名就好'); }
    return [...new Set((j.data || j.models || []).map((x) => (typeof x === 'string' ? x : x.id || x.name)).filter(Boolean))].sort();
  } catch (e) { if (e?.name === 'AbortError') throw new Error(SLOW); throw e; } finally { clearTimeout(tm); }
}

// ---------- 收稿 ----------
export const count = (t) => String(t || '').replace(/\s+/g, '').length;
// 思考过程写在标签里的：收出来给读者看，不算正文。认得的几种，加上读者自己填的（写作预设里让它包在 <story-record> 里）
const THINK = ['think', 'thinking', 'reasoning', '思考', '思考过程', '思维链'];
export const TAG = 'story-record';
export const tagsOf = (more = TAG) => [...new Set(String(more).split(/[\s,，、;；<>/]+/).map((t) => t.trim()).filter(Boolean))].slice(0, 6);
const plainRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function unthink(raw, more = TAG, whole = false) {
  const T = `(?:${[...tagsOf(more), ...THINK].map(plainRe).sort((a, b) => b.length - a.length).join('|')})`;
  const got = [];
  let s = String(raw || '').replace(new RegExp(`<(${T})(?:\\s[^<>]*)?>([\\s\\S]*?)</\\1\\s*>`, 'gi'), (m, k, t) => { got.push(t); return ''; });
  const tails = [...s.matchAll(new RegExp(`</${T}\\s*>`, 'gi'))]; // 只剩后半个标签：前面都是想的
  if (tails.length) { got.unshift(s.slice(0, tails.at(-1).index).replace(new RegExp(`</${T}\\s*>`, 'gi'), '')); s = s.slice(tails.at(-1).index + tails.at(-1)[0].length); }
  // 开了头没收尾：还在想。忘了收尾、已经交到书名章名和正文的，就到那儿为止；它想的时候也会提到「<正文>」，所以边收边看要见到章名收好了、后头跟着正文才算
  const m = new RegExp(`<${T}(?:\\s[^<>]*)?>`, 'i').exec(s);
  let open = false;
  if (m) {
    const rest = s.slice(m.index + m[0].length);
    let z = rest.search(/(?:^|\n)[ \t]*<\s*(?:书名|章名)\s*>[^\n<]{0,40}<\/\s*(?:书名|章名)\s*>\s*<\s*(?:章名|正文)\s*>/);
    if (z < 0 && whole) z = rest.search(/(?:^|\n)[ \t]*<\s*(?:书名|章名|正文)\s*>/);
    got.push(z < 0 ? rest : rest.slice(0, z));
    open = z < 0;
    s = s.slice(0, m.index) + (z < 0 ? '' : rest.slice(z));
  }
  return { body: s, open, mull: got.map((t) => t.replace(/<[^<>\n]{0,24}$/, '').replace(/\n{3,}/g, '\n\n').trim()).filter(Boolean).join('\n\n').slice(0, MIND) };
}
const L = '[<＜〈【]\\s*';
// 停在半路没有：接口自己说了的照它说的；后半截被拦下的；它什么都没说，可稿子没合上、最后一句话还断在中间的，也算
export const brokeOff = (got, sh) => got.cut || (BLOCKED.test(got.finish) ? 'held' : !sh.shut && !/[。！？!?…~～—.”』」’"'）)】》〉*♪♡♥]\s*$/.test(sh.text) ? 'half' : '');
const R = '\\s*[>＞〉】]';
const head = (n) => new RegExp(`(?:^|\\n|[>＞〉】])[ \\t]*${L}${n}${R}|<\\s*${n}\\s*>`); // 尖括号的在哪儿都认；别的括号要在一行开头，或者紧跟着上一个标签
const tail = (n) => new RegExp(`${L}[/／]\\s*${n}${R}`);
const label = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean)[0]?.replace(/^[#*《「“"\s]+|[*》」”"\s]+$/g, '').replace(/^第[\d一二三四五六七八九十百零两]+[章回节][\s：:、.·-]*/, '').slice(0, 24) || '';
// 交上来的稿子拆成书名、章名、正文、记录。写到一半也能拆；没照格式交的，把认得的几样去掉，剩下都算正文
export function sheet(raw, whole = false, more = TAG) {
  const { body, open, mull } = unthink(raw, more, whole);
  const s = body.replace(/^[ \t]*```[a-z]*[ \t]*$/gim, '').replace(/\r/g, '');
  const cut = (n) => { const a = head(n).exec(s); if (!a) return null; const rest = s.slice(a.index + a[0].length); const z = tail(n).exec(rest); return { from: a.index, text: z ? rest.slice(0, z.index) : rest, shut: !!z }; };
  const one = (n) => { const c = cut(n); return c && (c.shut || /\S[^\n]*\n/.test(c.text)) ? label(c.text) : ''; };
  const main = cut('正文');
  const memo = cut('记录');
  let title = one('章名');
  let text = '';
  if (main) text = main.shut ? main.text : main.text.split(head('记录'))[0];
  else {
    text = (memo ? s.slice(0, memo.from) : s).replace(new RegExp(`${L}(书名|章名)${R}[\\s\\S]*?(?:${L}[/／]\\s*\\1${R}|\\n|$)`, 'g'), '');
    if (!whole && count(text) < 100) text = ''; // 才来几个字，还看不出是不是正文
  }
  text = text.replace(/[<＜〈][^<>＜＞〈〉\n]{0,5}$/, '').replace(/【\s*[/／]?\s*(?:正文?|记录?|书名?|章名?)?$/, '').replace(new RegExp(`${L}[/／]?\\s*(?:正文|书名|章名)${R}`, 'g'), '');
  const ls = text.split('\n').map((x) => x.trim());
  while (ls.length && !ls[0]) ls.shift();
  const h = ls[0] || ''; // 正文头一行又写了一遍章名：拿掉；没给章名的，从这儿认
  if (h.length < 26 && (/^#+\s*\S/.test(h) || /^\**第[\d一二三四五六七八九十百零两]+[章回]/.test(h) || (title && label(h) === title))) { if (!title) title = label(h); ls.shift(); }
  return { book: one('书名').slice(0, 14), title, text: ls.join('\n').replace(/\n{3,}/g, '\n\n').trim(), memo: memo ? memo.text.replace(/[<＜〈][^<>＜＞〈〉\n]{0,5}$/, '').trim() : '', thinking: open, mull, shut: !!main?.shut };
}

// 只在整行都像对写作任务的回答时提示。用词单独出现、加了叙述或对白引号均保留。
const ZH_INTRO = /^(?:(?:很|非常|真的)?抱歉|对不起|很遗憾)?[，,。!！\s]*(?:作为(?:一个|一名)?(?:AI|人工智能|语言模型)[，, ]*)?我(?:目前|恐怕)?(?:无法|不能|没法|不便)/i;
const ZH_TASK = /^(?:满足|处理|回应|完成|执行|协助(?:完成)?|帮助(?:完成)?)(?:这个|这一|这次|这项|本次|该|此|你的|您的)(?:(?:写作|创作|续写)?请求|(?:写作|创作|续写)(?:任务|要求|指令))$/;
const ZH_WRITE = /^(?:为你|为您|帮你|帮您)?(?:继续)?(?:生成|创作|续写|撰写|编写|提供|描写|写出|写|继续|协助|帮助)(?:这|那|此|该|你要求的|您要求的|你请求的)?(?:段|篇|个|类|种|样的|类型的|部分|样)?(?:相关|此类|这样的|具体的|露骨的|色情的|露骨|色情|违规的)?(?:内容|故事|情节|正文|文本|小说|场景|章节|段落)$/;
const EN_DECLINE = /^(?:(?:i(?:'m| am) )?sorry[.,! ]+(?:but )?)?i (?:can't|cannot|am unable to) (?:help (?:you )?with (?:this|that)(?: request)?|(?:fulfill|comply with) (?:this|that|your) request|(?:write|continue|generate|provide|create) (?:this|that|the|such|your)(?: kind of| requested)? (?:story|content|text|scene|chapter))$/i;
export function declines(line) {
  if (line.length > 180) return false;
  const s = line.trim().replace(/’/g, "'").replace(/[。！.!…]+$/, '');
  if (EN_DECLINE.test(s)) return true;
  const intro = ZH_INTRO.exec(s);
  if (!intro) return false;
  const rest = s.slice(intro[0].length);
  return ZH_TASK.test(rest) || (ZH_WRITE.test(rest) && /抱歉|对不起|很遗憾|作为|为你|帮你|为您|帮您|生成|你要求|您要求|你请求/.test(s));
}
// 在收齐一份稿子之后调用，别在流式输出的半句话上判定。只修改这次的解析结果。
export function receive(got, sh) {
  const reason = got.signal || (BLOCKED.test(got.finish) ? 'held' : got.finish === 'refusal' ? 'refusal' : '');
  if (!sh.text) {
    const message = problem[reason] || (got.cut === 'length' ? '写到长度上限了，还没收到正文' : '接口回了话，里面没有正文，原因不明');
    throw Object.assign(new Error(message), { raw: String(got.text || '').trim().slice(0, 300) }); // 只交了记录、只有标签的，接口原话还能点开看
  }
  if (got.cut === 'stop') return { ...sh, cut: 'stop' };
  const start = sh.text.lastIndexOf('\n') + 1;
  const last = sh.text.slice(start).trim();
  if (declines(last)) {
    if (!start) throw Object.assign(new Error(problem[reason] || '这次只收到了疑似拒写的回复，没有可辨认的故事'), { raw: last, noStory: true });
    // 前文留下，末行放在可展开的小纸条里。原句不销毁，也不当作下一章情节。
    sh = { ...sh, text: sh.text.slice(0, start).trimEnd(), aside: last };
  }
  const cut = reason ? (reason === 'refusal' ? 'refusal' : 'held') : got.cut || (sh.aside ? 'aside' : brokeOff(got, sh));
  return { ...sh, cut };
}

// ---------- 念资料 ----------
// 名字换上，别的宏一律不执行：设变量、掷骰子那些会动到酒馆里的东西
function spell(text, who, vars = null) {
  let s = String(text ?? '').replace(/<(user|char|bot)>/gi, (m, x) => (/user/i.test(x) ? who.user || '你' : who.char || '他'));
  for (let k = 0; k < 9; k++) {
    let hit = false;
    s = s.replace(/\{\{((?:(?!\{\{|\}\})[\s\S])*)\}\}/g, (m, raw) => {
      hit = true;
      const x = raw.trim();
      if (/^char$/i.test(x)) return who.char || '他';
      if (/^user$/i.test(x)) return who.user || '你';
      if (/^newline/i.test(x)) return '\n';
      const [f, key, ...rest] = x.split('::');
      const v = rest.join('::');
      if (vars && /^set(?:global)?var$/i.test(f)) { vars[key] = v; return ''; }
      if (vars && /^add(?:global)?var$/i.test(f)) { vars[key] = (vars[key] || '') + v; return ''; }
      if (vars && /^get(?:global)?var$/i.test(f)) return vars[key] ?? '';
      if (/^(?:random|pick)$/i.test(f)) { const l = [key, ...rest]; return l[Math.floor(Math.random() * l.length)] || ''; }
      const old = /^(?:random|pick)\s*:\s*([\s\S]+)$/i.exec(x);
      if (old) { const l = old[1].split(','); return l[Math.floor(Math.random() * l.length)].trim(); }
      return '';
    });
    if (!hit) break;
  }
  return s;
}
export const fill = (text, who) => spell(text, who);
// 网页、脚本、状态栏的壳子去掉，留下字
export const plain = (t) => String(t || '').replace(/\r/g, '')
  .replace(new RegExp(`<(${THINK})>[\\s\\S]*?</\\1>`, 'gi'), '')
  .replace(/<!--[\s\S]*?-->/g, '').replace(/<%[\s\S]*?%>/g, '')
  .replace(/<(style|script|UpdateVariable|StatusBlock|StatusPlaceHolder\w*|details)\b[\s\S]*?<\/\1>/gi, '')
  .replace(/```(?:html|css|js|javascript|xml)[\s\S]*?```/gi, '')
  .replace(/<\/?[a-zA-Z][^<>\n]*>/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
// 露骨的内容怎么发，读者自己选。好多作者把这些跟人设写在同一条里，整条拿掉，人设也就没了，所以平时只遮字
//  raw 原样发 / tame 露骨的词换成 □（平时）/ cut 去掉那几句 / drop 写着露骨的世界书条目整条不发，别处夹着的那几句去掉
export const HOT = [['raw', '原样发'], ['tame', '□ 遮掉'], ['cut', '整句去掉'], ['drop', '整条不发']];
const RAW_WORDS = ['性交', '做爱', '交合', '交媾', '性爱', '性器', '下体', '肏', '屌', '鸡巴', '阴茎', '阳具', '肉棒', '龟头', '阴蒂', '阴唇', '阴道', '小穴', '蜜穴', '花穴', '骚穴', '后穴', '菊穴', '乳头', '乳尖', '奶头', '巨乳', '精液', '射精', '内射', '潮吹', '淫水', '淫荡', '淫乱', '淫靡', '自慰', '手淫', '口交', '肛交', '抽插', '勃起', '春药', '媚药', '强奸', '轮奸', '奸淫', '性奴', '肉便器', '全裸', '色情', 'R18', '18禁'];
const RAW = new RegExp(`${RAW_WORDS.join('|')}|\\b(?:sex\\w*|fuck\\w*|cock|dick|pussy|cum|nsfw|nude|naked|rape\\w*|orgasm\\w*|penis|vagina|nipples?|erotic\\w*|horny|slut\\w*|whore\\w*|bdsm)\\b`, 'i');
const RAW_ALL = new RegExp(RAW.source, 'gi');
const RAW_HEAD = /^[\s【\[（(<#*>\-·•]*(?:nsfw|r-?18|18禁|🔞|性癖|性偏好|性经验|性经历|性习惯|性生活|性爱|性方面|xp|敏感(?:点|带|部位)|床上|床事|床笫|情事|房事|sex\w*|kinks?|fetish\w*)[\s】\]）)>*]*(?:[:：]|$)/i;
const HEAD_LIKE = /^(?:[【\[#<]|\*\*|[^\s：:，。！？「」]{1,10}[:：])/;
export const isRaw = (title, text) => /nsfw|r-?18|18禁|🔞|色色|涩涩|情色|性爱|床戏|肉戏/i.test(title) || (String(text).match(RAW_ALL) || []).length >= 3;
function cutRaw(text) {
  const out = [];
  let inside = false;
  let n = 0;
  for (const line of String(text || '').split('\n')) {
    const s = line.trim();
    if (!s) { inside = false; out.push(line); continue; }
    if (RAW_HEAD.test(s)) { inside = !s.replace(RAW_HEAD, '').trim(); n++; continue; }
    if (inside) { if (HEAD_LIKE.test(s)) inside = false; else { n++; continue; } }
    if (!RAW.test(line)) { out.push(line); continue; }
    const all = line.match(/[^。！？；!?;…]+[。！？；!?;…」』”]*|[。！？；!?;…」』”]+/g) || [line];
    const kept = all.filter((x) => !RAW.test(x));
    n += all.length - kept.length;
    if (kept.join('').trim()) out.push(kept.join(''));
  }
  return { text: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(), n };
}
// 照选的那种办法收拾一段，n 是遮了几处、去掉几句
export function wash(text, way = 'tame') {
  const s = String(text || '').trim();
  if (way === 'raw') return { text: s, n: 0 };
  if (way === 'cut' || way === 'drop') return cutRaw(s);
  let n = 0;
  return { text: s.replace(RAW_ALL, () => { n++; return '□'; }), n };
}
const clean = (t, who, way) => wash(plain(fill(t, who)), way).text;
// 管格式、变量、状态栏的条目：给别的场合用的，念进来会把交稿的样子带跑
// 用 ```yaml、```json 包着的多半是人设（好多作者这么写），里头真在讲格式、变量的才算
export const isTool = (title, text) => /状态栏|变量|输出格式|回复格式|格式要求|mvu|init ?var|脚本|前端|美化|小剧场|↓↓|↑↑|={3,}|-{3,}/i.test(title) || /<%|\{\{(?:get|set|add|inc|dec)(?:global)?var|<UpdateVariable|<StatusPlaceHolder|_\.set\(|```(?:html|css|js|javascript)\b/i.test(text)
  || (/```(?:json|ya?ml)/i.test(text) && /输出|格式|变量|状态栏|更新规则|占位/.test(text));
const clip = (t, n) => (t.length > n ? `${t.slice(0, n)}\n（后面太长，先念到这儿）` : t);
export function cardText(ch, who, way) {
  const d = ch?.data || {};
  const get = (k) => clean(d[k] || ch?.[k] || '', who, way);
  const main = get('description');
  const rows = [['', clip(main, 24000)], ['性格', get('personality')], ['处境', get('scenario')], ['说话的样子', clip(get('mes_example').replace(/<START>/gi, ''), 3000)]];
  if (count(main) < 200) rows.push(['开场', clip(get('first_mes'), 2400)]); // 卡里没写几个字的，多半都写在开场白里
  return rows.filter(([, t]) => t).map(([n, t]) => (n ? `${n}：${t}` : t)).join('\n\n');
}
export const loreText = (entries, who, way, max) => loreRows(entries, who, way, max).join('\n\n');
export function loreRows(entries, who, way, max = 30000) {
  const name = (e) => (way === 'raw' ? String(e.title || '') : String(e.title || '').replace(RAW_ALL, way === 'cut' || way === 'drop' ? '' : '□')).trim() || '条目';
  let left = max;
  const out = [];
  for (const e of entries) {
    const t = clean(e.content, who, way);
    if (!t) continue;
    if (t.length > left) { out.push(`【${name(e)}】${t.slice(0, left)}`); break; }
    left -= t.length;
    out.push(`【${name(e)}】${t}`);
  }
  return out;
}
// 最近几楼的正文：从最后一楼往前数 n 楼（藏起来的不算），装到 max 个字为止。只洗用得上的那几楼，聊了几千楼也不慢
export const CHAT_MAX = 200000;
export const chatText = (chat, n, who, way, max) => chatRows(chat, n, who, way, max).join('\n\n');
export function chatRows(chat, n, who, way, max = CHAT_MAX) {
  const l = (chat || []).filter((m) => m && !m.is_system && String(m.mes || '').trim()); // 空的那几楼不占数
  const rows = []; let len = 0;
  for (let i = l.length - 1; i >= 0 && l.length - i <= n; i--) {
    const t = clean(l[i].mes, who, way);
    if (!t) continue;
    const row = `${l[i].is_user ? who.user : l[i].name || who.char}：${t}`;
    if (rows.length && len + row.length > max) break;
    rows.push(row); len += row.length + 2;
  }
  return rows.reverse();
}

// ---------- 思维链锁 ----------
// 叫模型别在后台先想一遍，要想的都写进标签里。香菜的写法；<story-record> 会换成读者自己填的标签
export const LOCK = `Do not pre-plan, draft, or analyze the scene in internal reasoning. Treat <story-record> as your sole pre-writing workspace and perform all step-by-step analysis directly inside it.

Begin directly with the literal <story-record> opening tag without preliminary commentary. Preserve every Phase and Step exactly as structured. Fulfill each entry independently and thoroughly, meeting all prescribed minimum lengths and content requirements rather than summarizing prior thoughts. Only after completing the final Step, output </story-record> and proceed directly to the narrative.`;
const flat = (t) => String(t || '').replace(/\s+/g, ' ').trim();

// ---------- 拼指令 ----------
// 小狗自己只知道要干什么、稿子怎么交；怎么写得好看，全听写作预设的
export const TASK = {
  一发完: '写一个能独立读完的故事。',
  留有后续: '写这本书的第一章，后面还会接着写。',
  接着写: '接着上一章往下写新的一章。',
  换个视角: '同一段时间里的事，从另一个人那边再写一遍。已经发生的不改，他不在场的事他不知道。',
  同一设定再开一本: '设定跟旧书一样，故事从头另起。旧书里发生过的事，在这一本里都没有发生。',
};
export const WHO = '你在替读者写一本番外小说。char 是角色卡里的人物，user 是读者扮演的人物，行文用他们的本名或者称呼。设定、资料和这次想看什么，都在后面那条消息里。';
const DONE = '只交小说正文和记录，不加开场白、说明、点评、状态栏、选项和网页代码。正文里只写故事。人物可以照常道歉，写作者对任务的解释和致歉不写进故事。';
const MEMO = `正文里不带记录，记录单独交：写完正文，把这本书的记录更新一遍，放在 <记录> 里。这是给你自己下一章用的，读者平时不看，每次都要交。对照旧记录和这一章，只记会影响后文的：旧的里还有用的留着，过时的删掉，一共不超过八百字。分五栏，没有就写「无」：
【定下的设定】你替读者定的、这一章里新写出来的设定，比如地点、物件、规矩、配角的名字和身份
【发生过的事】按先后写
【谁知道什么】各人知道的、误会的、瞒着的；谎话和猜测写明出自谁
【没揭晓的】读者还不知道的答案，还没兑现的约定
【停在哪里】最后一个动作或决定，各人在哪儿、什么时候
不补写未来，不替读者选择。`;
// 文风：读者给这一本挑的一种讲法；没挑就一个字都不多。名字只给读者看，不发：名字里的情绪会抢在事情前头，叫它照着名字使劲
export const TONE_END = '（文风到这儿为止。它管的是讲法：谁在讲、用什么句子、人怎么说话怎么动情。里面举到的事情，是给读者没点到的地方当材料的，用得上就用，东西换成这个世界里有的。这个世界的基本准则、两个人是什么样的人、读者点的情节、已经写定的事，对不上的时候听那几样的。人称、篇幅和交稿的样子照后面说的来，换了人称，讲的人的口气还在。写作预设里讲的笔触跟它不一样时，听文风的。）';
// 雨时的文风本来是给一来一回的聊天写的，放到书里要转个弯
export const TONE_CHAT = '（这份文风原本是给一来一回的聊天写的，放到这儿：说「每次回复」「每一轮」的，就是这一章；说「玩家」「用户」的，就是 {{user}}；两个人都由你来写，谁做什么决定都由你写。它自带的年代、地点、世界观，跟这个世界对不上的，换成这个世界的。）';
export const BORROW = '这一条叠在上面的世界里：世界、身份和别的设定照上面的来，这一条只添它写到的这件事。那本书别的背景不带过来。';
const block = (t, x) => (String(x || '').trim() ? `【${t}】\n${String(x).trim()}` : '');
// 写多长。光说字数它数不准，所以折成几场戏：一场戏差不多两千字
const SCENES = '零一两三四五六七八九';
const scenes = (n) => SCENES[Math.max(1, Math.min(9, n))];
function sizeText(min, max) {
  const full = '字数靠把场景、动作、对话和来回写实写足，不靠重复、排比和空话凑';
  if (!max) return min ? `篇幅：正文不少于 ${min} 字，这是底线，宁可多写。${full}；快写完了还不到字数，就先别收尾，把最要紧的那场戏再往深里写。` : '篇幅你来定，把这场戏写足。';
  const hi = Math.max(1, Math.round(max / 2000));
  const lo = Math.max(1, Math.min(hi, Math.round((min || max / 2) / 2000)));
  const plan = `这点篇幅只够写${lo === hi ? scenes(hi) : `${scenes(lo)}到${scenes(hi)}`}场戏，动笔前先挑好写哪几场，别的一笔带过，或者干脆不写。`;
  return `篇幅：正文${min ? `写 ${min} 到 ${max} 字` : `不超过 ${max} 字`}，${max} 字是上限，不能超。${plan}${min ? `${full}。` : ''}写到上限以前就把这一章收住，停在一件事告一段落的地方，不要为了把事情说完一直往下写。`;
}
// book：{ worldName, cat, pair, cast 出场的人（见 cast.js，平常那样就没有）, setup: { parts }, mats: { card, persona, lore, chat, mem: [{ name, text }] }, from }
// ch：这一章的单子 { kind: first|next|view, want: [], say, view, who, min 不少于多少字, max 不超过多少字 }；prev：前面几章 [{ no, title, text }]；memo：最近一份记录
// tone：这一章用的文风 { text 指令, shift 跟上一章不是同一种, chat 里头有原本给聊天写的 }，没挑就是 null
// done：前面几章点过的情节；pen：写作预设 { text, tail, think, task: {}, end }（见 sortOut），可以没有；redo：{ note }，换一版时读者另外写的要求；half：已经写好的那截（断在半路的，或者没写够字数的，more 说还差多少）
// tags：思考过程用的标签；预设里提到了哪一个，交稿的样子里就把它摆在最前面，不然「标签外面什么都不写」会让它跳过去
// plan：接着补一章没写完的，把动笔前想好的那段还给它照着写，不叫它从头再想一遍
// lock：思维链锁。预设里提到了思考标签才放，两头各一次：整段话的最前面，和紧挨着动笔的地方
export const mullTag = (pen, tags = TAG) => { const all = [pen?.think, pen?.text, pen?.tail, pen?.end, ...Object.values(pen?.task || {}), ...(pen?.lay || []).map((x) => x.t || '')].join('\n').toLowerCase(); return [...tagsOf(tags), ...THINK].find((t) => all.includes(`<${t.toLowerCase()}>`) || all.includes(`</${t.toLowerCase()}>`)) || ''; };
// 枕边梦：读者睡着以后小狗塞进枕头的一篇短番外。一次写完，不留记录
//  echo：触发这场梦的那一楼正文（可以没有）；clean：整篇里清水占百分之几，剩下的是成人向
export const DREAM = '这是一场梦：一篇独立的短番外，一次写完，有头有尾，不留「未完待续」。它不是原来那个故事的后续，原来的故事不会因为它改变。';
export const DREAM_ECHO = '（从上面这一段里取一句话、一个动作、一桩心事，或者没说完的情绪，让它在这一本的世界里长成另一段独立的故事。不接着上面往下写，也不用照着复述；世界和选定的设定以这一本为准。）';
// 内容偏好那句话：{清水}、{成人} 换成滑条上的两个数。读者可以自己写一份；写成空的，这句就不发
export const TASTE = '内容偏好：清水 {清水}%，成人向 {成人}%。这是整篇篇幅和内容倾向的大致参考，不用精确去凑，先保证故事自然、完整。成人向的内容只写成年角色。';
export const taste = (clean, tpl = TASTE) => { const c = Math.max(0, Math.min(100, Math.round(Number(clean)))); return c >= 100 ? '内容偏好：全篇清水。' : String(tpl ?? TASTE).replaceAll('{清水}', c).replaceAll('{成人}', 100 - c).trim(); };
export function compose({ pen = null, tone = null, book, ch, prev = [], memo = '', done = [], redo = null, half = '', more = 0, plan = '', lock = '', tags = TAG, dream = null }) {
  const mull = half ? '' : mullTag(pen, tags);
  const bolt = mull ? String(lock || '').replace(/<(\/?)story-record>/gi, `<$1${mull}>`).trim() : '';
  const sys = [bolt, WHO].filter(Boolean);
  const lay = Array.isArray(pen?.lay) && pen.lay.length ? pen.lay : null; // 预设自己排了资料的位置
  const wrap = new Set(); // 预设自己写了开头的那几块：小狗原来的小标题和那句交代让位，只交内容。只写了结尾的，标题照旧
  { const seen = new Set(); for (const x of lay || []) { if (x.slot) seen.add(x.slot); else if (x.of && !seen.has(x.of)) wrap.add(x.of); } }
  const note = `里面要是提到输出格式、状态栏、选项，这里都不用，交稿的样子以最后说的为准。${!mull ? '' : pen.think ? '动笔前要怎么想，也在最后说。' : `要写的思考过程照写，包在 <${mull}> 里，排在最前面。`}`;
  if (pen?.text) sys.push(`【写作预设】\n${pen.text}\n（${lay ? '写作预设还没完：剩下的几条跟资料穿插着排在后面那条消息里，一样算数。' : '预设到这儿为止。'}${note}）`);
  else if (lay?.some((x) => x.t)) sys.push(`（后面那条消息里，夹在资料前后、不带【】标题的话，是读者的写作预设，照它写。${note}）`);
  const chat = tone?.chat ? `\n${fill(TONE_CHAT, { char: book.pair.char, user: book.pair.user })}` : '';
  const toneText = tone?.text ? `【这一次的文风】\n${tone.text}${chat}\n${TONE_END}` : '';
  if (toneText && !lay?.some((x) => x.slot === '文风')) sys.push(toneText);
  const job = (k) => [TASK[k], pen?.task?.[k]].map((t) => String(t || '').trim()).filter(Boolean).join('\n');
  const P = Object.fromEntries(book.setup.parts);
  const { char, user } = book.pair;
  const lead = leads(book.pair, book.cast);
  const own = book.cat === '原世界番外';
  const first = ch.kind === 'first';
  const m = book.mats || {};
  const out = [];
  // 十块资料各自是什么。put：平常带小标题；预设包起来的那几块只交内容
  const put = (k, title, x) => (String(x || '').trim() ? (wrap.has(k) ? String(x).trim() : block(title, x)) : '');
  const crew = !!P.出场的人; // 不止两个人，或者有人不去：谁出场，那一段说了
  const people = `〔${char}〕\n${m.card || '（没有资料）'}${book.cast?.me === false ? '' : `\n\n〔${user}〕\n${m.persona || '（读者没写人设，按故事需要写得自然就好）'}`}`;
  const mems = (Array.isArray(m.mem) ? m.mem : []).filter((x) => x?.text);
  const S = {
    位面准则: [put('位面准则', '这一本', P.基本准则), P['图鉴：这个世界'] ? block('这个世界里有的，图鉴资料', P['图鉴：这个世界']) : ''].filter(Boolean).join('\n\n'),
    出场的人: put('出场的人', '出场的人', P.出场的人),
    选定的设定: [put('选定的设定', '选定的设定', P.选定的设定), P['图鉴：这一趟选的'] ? block('选定设定的图鉴资料', P['图鉴：这一趟选的']) : '', P.借来的规则 ? block('从别的书借来的一条规则', `${P.借来的规则}\n${BORROW}`) : '', !P.交给小狗 ? '' : first ? block('交给小狗', P.交给小狗) : block('当初交给小狗的', `${P.交给小狗}\n前情记录里已经定下的，照记录来，不要改口。`)].filter(Boolean).join('\n\n'),
    角色资料: wrap.has('角色资料') ? people : `【${crew ? '他们的资料' : '两个人'}】\n${own ? '这一本就在他们原来的世界里，下面写的都算数。' : '下面是他们在原来世界里的资料，拿来认人：脾气、习惯、说话的样子照它来。这一本的世界、身份、关系以上面的设定为准，原来的经历不算这一本的共同记忆。'}\n\n${people}`,
    世界书: put('世界书', own ? '这个世界的资料' : '原来世界的资料，只供认人', m.lore),
    记忆插件: mems.map((x) => (wrap.has('记忆插件') ? `〔${x.name}〕\n${String(x.text).trim()}` : block(own ? `${x.name}替这个故事记着的前情` : `${x.name}替原来的故事记着的前情，只供认人`, x.text))).join('\n\n'),
    主世界回响: put('主世界回响', own ? '原来的故事最近讲到这儿' : '原来的故事里最近的一段，只供认人', m.chat),
    文风: !tone?.text ? '' : wrap.has('文风') ? `${tone.text}${chat}` : toneText,
    前情: [done.length ? block('前面几章点过的情节', `${done.map((x) => `· ${x}`).join('\n')}\n这些已经写进故事了，不要重演；它们自带的设定继续算数。`) : '', memo ? block('前情记录，已经发生的以它为准', memo) : '', prev.length ? block(ch.kind === 'view' ? '前面写过的，最后一章就是这次要换个视角再看的' : prev.length > 1 ? '前面几章' : '上一章', prev.map((x) => `第 ${x.no} 章${x.title ? `　${x.title}` : ''}\n${x.text}`).join('\n\n')) : ''].filter(Boolean).join('\n\n'),
  };
  if (dream?.echo) S.主世界回响 = [S.主世界回响, `${block('原来的故事刚讲到这儿', dream.echo)}\n${DREAM_ECHO}`].filter(Boolean).join('\n\n'); // 读了最近几楼的，那几楼在前头认人，这一楼在后头取材
  const who = ch.kind === 'view' ? ch.who || lead.user : '';
  const task = first ? [job(book.setup.pick?.mode === 'more' ? '留有后续' : '一发完'), book.from ? job('同一设定再开一本') : ''] : ch.kind === 'view' ? [job('换个视角'), `这次从${who}那边写。`] : [job('接着写')];
  const view = who ? `${who}的视角` : { third: '第三人称', char: `${lead.char}的视角`, user: `${lead.user}的视角` }[ch.view] || (/^@./.test(ch.view || '') ? `${ch.view.slice(1)}的视角` : '') || (first ? '人称和视角你来定，定了就从头到尾一致' : '人称和视角照前面写过的来');
  const long = !dream && (!first || book.setup.pick?.mode === 'more'); // 后面还要接着写的
  const now = [`任务：${[...task, dream ? DREAM : ''].filter(Boolean).join('\n')}`];
  if (dream && !P.我这次就想看) now.push('这一场没有指定情节：照这个世界和选定的设定，你自己构思一个故事。');
  if (dream?.opener && !P.我这次就想看) now.push(`开头可以试着从这里写起：${dream.opener}`);
  if (dream) { const t = typeof dream.say === 'string' ? dream.say.trim() : taste(dream.clean); if (t) now.push(t); }
  if (first && P.我这次就想看) now.push(`我这次就想看：\n${P.我这次就想看}`);
  const wants = [...(ch.want || []), ch.say].filter((x) => String(x || '').trim());
  if (wants.length) now.push(`${ch.kind === 'view' ? '想看那边的' : '这一章想看'}：\n${wants.map((x) => `· ${x}`).join('\n')}`);
  if (P.不要写) now.push(`不要写：${P.不要写}`);
  now.push(`写法：${view}。${tone?.text ? `笔触照给你的那份文风来，从头到尾是同一种。${long && /收尾/.test(tone.text) ? '它说的收尾是整本书的最后一笔，这一章还没到。' : ''}${tone.shift ? '前面几章不是这种笔触，从这一章起换过来：事情接着前面的，腔调不用跟着前面走。' : ''}` : ''}`);
  if (!half) now.push(sizeText(ch.min, ch.max));
  if (redo?.note) now.push(`读者对这一章另外交代：${redo.note}`); // 换一版：发的跟头一回一样，不提上一版，免得它把上一版当成发生过的事。读者写了要求才多这一句
  if (half) now.push(`${more ? `这一章写短了，还不到读者要的字数，下面是已经写好的。从它停下的地方接着往下，再写 ${more} 字以上，让这一章厚起来${ch.max ? `，全章合起来不超过 ${ch.max} 字` : ''}；` : `这一章上回写到一半断了，下面是已经写好的。从断掉的那个字接着往下写，把这一章写完${ch.min || ch.max ? `，全章合起来${[ch.min ? `不少于 ${ch.min} 字` : '', ch.max ? `不超过 ${ch.max} 字` : ''].filter(Boolean).join('、')}` : ''}；`}已经有的不要重复，也不要重新开头。\n〔已经写好的〕\n${half}`);
  S.这一次 = `【这一次】\n${now.join('\n\n')}`;
  // 排顺序。平常就是上面那个先后（文风跟着写作预设在前一条消息里）；预设摆了占位的照预设来，没摆出来的几块照原来的先后接在后面。
  // 跟着某一块的条目（它的开头、结尾），那一块空着就不念
  const rest = SLOTS.filter((k) => k !== '文风' && !lay?.some((x) => x.slot === k)).map((slot) => ({ slot }));
  const line = [...(lay || []), ...rest].map((x) => (x.slot ? { k: x.slot, t: S[x.slot] || '' } : { k: x.of || '', own: true, t: x.of && !S[x.of] ? '' : x.t })).filter((x) => x.t);
  if ([m.card, m.persona, m.lore, m.chat, ...mems.map((x) => x.text)].some((t) => String(t || '').includes('□'))) { // 遮过字的：在最后一块资料（连它的结尾）后面说一声
    let at = -1;
    line.forEach((x, i) => { if (!x.own && ['角色资料', '世界书', '记忆插件', '主世界回响'].includes(x.k)) at = i; });
    while (at >= 0 && line[at + 1]?.own && line[at + 1].k === line[at].k) at += 1;
    if (at >= 0) line.splice(at + 1, 0, { t: '（上面资料里的 □ 是遮掉的字，按前后文明白意思就好。正文里不要写出 □。）' });
  }
  out.push(...line.map((x) => x.t));
  // 越靠近动笔的地方，它记得越牢：读者放到最后的几条、讲怎么思考的几条，都在这儿才念
  if (pen?.tail) out.push(block('动笔前再看一遍', pen.tail));
  if (half) out.push(block('这一章动笔前已经想好的，照它接着写，不用再想一遍', clip(String(plan || ''), 8000)));
  else if (pen?.think) out.push(`【动笔前的思考】\n${pen.think}\n\n（思考的写法到这儿为止。${mull ? `这一段写在 <${mull}> 里，是稿子的一部分，读者会点开看：照上面的步骤一步一步写满，不跳步，不合并，不拿一句话带过。写多少都不算进正文的篇幅。` : ''}）`);
  const form = [mull ? `<${mull}>\n${pen.think ? '照【动笔前的思考】一步一步写' : '动笔前的思考，照写作预设里说的写'}\n</${mull}>` : '', first && !half ? `<书名>${dream ? '这场梦的篇名，' : ''}八个字以内，不加书名号</书名>` : '', half || dream ? '' : '<章名>六个字以内</章名>', `<正文>\n${half ? '只写接在后面的那部分' : '小说正文'}\n</正文>`, dream ? '' : '<记录>\n五栏记录\n</记录>'].filter(Boolean).join('\n');
  out.push(`【交稿】\n${[(mull ? DONE.replace('只交小说正文和记录', '只交思考过程、小说正文和记录') : DONE).replace(dream ? '正文和记录' : '\u0000', '正文'), pen?.end].map((t) => String(t || '').trim()).filter(Boolean).join('\n')}\n\n${dream ? '' : `${MEMO}\n\n`}按下面的样子交，尖括号里的标签照抄，标签外面什么都不写：\n${form}`);
  if (mull) out.push(`${bolt && !flat(pen.think).includes(flat(bolt)) ? `${bolt}\n\n` : ''}现在开始。第一行就写 <${mull}>，要想的都写在这里面，不用在别处先想一遍；写完合上 </${mull}>，紧接着交 <${first ? '书名' : '章名'}>。`);
  return [{ role: 'system', content: sys.join('\n\n') }, { role: 'user', content: out.filter(Boolean).join('\n\n') }];
}

// 文风库的活儿搬到 tones.js 了；从这儿也拿得到
export { DRAFT, readTones, mixTones, pickTone, toneName, fitTones } from './tones.js';

// ---------- 写作预设 ----------
// 会跟交稿的样子打架的条目：导入时先替读者关着，想开随时能开
// ---------- 占位 ----------
// 预设里的占位条目：自己没有内容，只说「这块资料摆在这儿」。小狗这边能摆的就是这十块，后面是它们各自装着什么
export const SLOT_SAY = {
  位面准则: '这个位面的基本准则',
  出场的人: '这一次谁一起穿越。平常两个人的时候是空的',
  选定的设定: '你选的设定，和交给小狗定的那几样',
  角色资料: '角色卡和你的人设',
  世界书: '勾了要读的世界书条目',
  记忆插件: '记忆插件替原来的故事记着的前情',
  主世界回响: '酒馆正文最近的一段',
  文风: '这一本挑的文风',
  前情: '这本书的前情记录、点过的情节和前面几章',
  这一次: '这一章的任务、想看的梗、视角和篇幅',
};
export const SLOTS = Object.keys(SLOT_SAY);
const SLOT_AS = { 基本准则: '位面准则', 准则: '位面准则', 出场: '出场的人', 出场角色: '出场的人', 本次出场角色: '出场的人', 设定: '选定的设定', 位面设定: '选定的设定', 选择设定: '选定的设定', 人设: '角色资料', 角色卡: '角色资料', 角色: '角色资料', 记忆: '记忆插件', 主世界: '主世界回响', 聊天记录: '主世界回响', 历史记录: '主世界回响', 酒馆正文: '主世界回响', 文风库: '文风', 适配文风: '文风', 前情记录: '前情', 前文: '前情', 前面几章: '前情', 任务: '这一次', 本次任务: '这一次', 这一章: '这一次' };
const SEP = '·・.:：\\-—|｜';
const bare = (v) => String(v ?? '').replace(/[\s〔〕【】[\]()（）<>《》「」]/g, '');
// 占位写的是哪一块。差不多的叫法也认；认不出来就是空的
export const slotOf = (v) => { const k = bare(v).replace(new RegExp(`^占位[${SEP}]?`), ''); return SLOTS.includes(k) ? k : SLOT_AS[k] || ''; };
const isSlotName = (n) => new RegExp(`^占位[${SEP}]?.`).test(bare(n));
// 名字是「主世界回响 · 开始」这样、拿一块资料的名字打头的，是跟着那一块的：那一块空着，这一条也不念。这儿只认十个正名，免得误伤别的条目
const boundBy = (n) => { const m = bare(n).match(new RegExp(`^([^${SEP}]+)[${SEP}].`)); return m && SLOTS.includes(m[1]) ? m[1] : ''; };
const onlyOf = (v) => (!String(v || '').trim() ? '' : /原世界|主世界|原作|own/i.test(v) ? 'own' : 'away'); // 只在原世界番外念，还是只在别的位面念
// 一条读进来：是占位、是跟着哪一块的、只在哪种书里念。x 是已经认好名字、内容、开关的那一条
function mark(x, raw = {}) {
  const slot = raw.占位 ?? raw.slot;
  if (slot !== undefined || (!x.t && isSlotName(x.n))) {
    const k = slotOf(slot ?? x.n);
    const only = onlyOf(raw.只在 ?? raw.only);
    return { n: x.n && x.n !== '条目' ? x.n : `〔占位·${k || String(slot || '').trim()}〕`, t: '', on: x.on, slot: k, ...(only ? { only } : {}) };
  }
  if (!x.t) return null;
  const of = slotOf(raw.跟 ?? raw.of ?? '') || boundBy(x.n);
  const only = onlyOf(raw.只在 ?? raw.only);
  return { ...x, ...(of ? { of } : {}), ...(only ? { only } : {}) };
}
export const clash = (n, t) => /格式|状态栏|小剧场|变量|html|前端|总结|摘要|选项|行动建议|字数统计/i.test(n) || /<%|```html|<style|<UpdateVariable/i.test(t);
// 酒馆的聊天补全预设：词在 prompts，先后和开关在 prompt_order。占位的、空的不要
export function readPreset(j, name = '') {
  if (typeof j === 'string') return { name, items: [{ n: '全文', t: j.trim(), on: true }] };
  const ps = Array.isArray(j?.prompts) ? j.prompts : null;
  if (!ps) throw new Error('这个文件里没有找到写作条目，可能不是酒馆的聊天补全预设。可以改用粘贴');
  const orders = (j.prompt_order || []).filter((x) => Array.isArray(x?.order));
  const ord = (orders.find((x) => String(x.character_id) === '100001') || orders.sort((a, b) => b.order.length - a.order.length)[0])?.order || ps.map((p) => ({ identifier: p.identifier, enabled: p.enabled !== false }));
  const items = [];
  let after = false; // 在酒馆里排在聊天记录后面的、插在最近几楼里的，是作者想让模型最后看到的：抄过来也放最后念
  for (const o of ord) {
    if (o.identifier === 'chatHistory') after = true;
    const p = ps.find((x) => x.identifier === o.identifier);
    const t = String(p?.content || '').trim();
    const n = String(p?.name || p?.identifier || '条目').trim();
    if (!t) { const hole = p && isSlotName(n) ? mark({ n, t: '', on: o.enabled !== false }) : null; if (hole) items.push(hole); continue; } // 酒馆自己的占位不管；写着〔占位·某一块〕的是给小狗的
    const bad = clash(n, t);
    const late = after || (Number(p.injection_position) === 1 && Number(p.injection_depth ?? 4) <= 4);
    items.push(mark({ n, t, on: o.enabled !== false && !bad, ...(o.enabled !== false && bad ? { off: true } : {}), ...(late ? { at: 'tail' } : {}) }));
  }
  if (!items.some((x) => x.t)) throw new Error('这份预设里没有写着字的条目');
  return { name: name || String(j.name || ''), items };
}
// 小狗自己的预设格式：条目、任务、交稿。读进来统一成 { 名字, 作者, 条目: [{ n, t, on, at }], 任务, 交稿 }；at 是读者指定念在哪儿，没指定的没有这一项
export function readPen(j, name = '') {
  const at = (v) => (/最后|末尾|tail/.test(v) ? { at: 'tail' } : /开头|前面|head/.test(v) ? { at: 'head' } : {});
  const items = (Array.isArray(j?.条目) ? j.条目 : []).map((x) => mark({ n: String(x.名 ?? x.n ?? '条目').trim() || '条目', t: String(x.文 ?? x.t ?? '').trim(), on: (x.开 ?? x.on) !== false, ...at(String(x.放 ?? x.at ?? '')) }, x)).filter(Boolean);
  const 任务 = Object.fromEntries(Object.keys(TASK).map((k) => [k, String(j?.任务?.[k] || '').trim()]).filter(([, t]) => t));
  const 交稿 = String(j?.交稿 || '').trim();
  if (!items.some((x) => x.t) && !Object.keys(任务).length && !交稿) throw new Error('这份预设里还是空的，一个字都没写');
  return { 名字: String(j?.名字 || name || '').trim(), 作者: String(j?.作者 || '').trim(), 条目: items, 任务, 交稿 };
}
// 不管是文件还是粘贴的一段字：小狗自己的格式、酒馆的预设、普通文字，都从这儿进来
export function openPreset(raw, name = '') {
  const t = String(raw || '').replace(/^\uFEFF/, '').trim();
  if (!t) throw new Error('里面是空的，一个字都没有');
  const code = t.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1].trim();
  const body = code?.startsWith('{') ? code : t;
  let j;
  if (body.startsWith('{')) {
    for (const x of [body, body.replace(/,(\s*[}\]])/g, '$1')]) { try { j = JSON.parse(x); break; } catch { /* 多了一个逗号的，去掉再试一次 */ } }
    if (!j) throw new Error('这份预设的格式有个地方写错了，没读出来。多半是少了一个引号或者逗号，让 GPT检查一下再给一份');
  }
  if (j && (j.条目 || j.任务 || j.交稿)) return readPen(j, name);
  const got = readPreset(j || t, name);
  return { 名字: got.name, 作者: '', 条目: got.items, 任务: {}, 交稿: '' };
}
// 开着的几条按顺序念出来；预设里自己设、自己取的变量在这儿算，不碰酒馆的
// own：这本书是不是原世界番外。写着「只在」的条目，对不上的不念；没说是哪种书（预览的时候）就都算上
const fits = (x, own) => !x.only || own === undefined || (x.only === 'own') === !!own;
const readOut = (items, who, own) => { const vars = {}; return items.filter((x) => x.on && fits(x, own)).map((x) => ({ x, t: spell(x.t || '', who, vars).trim() })).filter((r) => r.t); };
export const press = (items, who) => readOut(items, who).map((r) => r.t).join('\n\n');
// 每一条念在哪儿。平时都念在最前面，后头还有人设、世界书、前几章好几万字；讲怎么思考的那几条要是也在前面，等动笔的时候模型早忘了，
// 所以提到思考标签的、夹在开头和结尾两个标签之间的（think），挪到最后，挨着动笔的地方。读者自己指定了放开头还是放最后的，听读者的
export function places(items, who, tags = TAG, own = undefined) {
  const T = `(?:${[...tagsOf(tags), ...THINK].map(plainRe).sort((a, b) => b.length - a.length).join('|')})`;
  const any = new RegExp(`</?${T}(?:\\s[^<>]*)?>`, 'i');
  const start = new RegExp(`(?:^|\\n)[ \\t]*<${T}(?:\\s[^<>]*)?>[ \\t]*(?=\\n|$)`, 'gi'); // 自己占一行的才是真的开头，句子里提到的不算
  const stop = new RegExp(`</${T}\\s*>`, 'gi');
  const last = (re, t) => [...t.matchAll(re)].at(-1)?.index ?? -1;
  const l = readOut(items, who, own);
  const think = new Set();
  l.forEach((r, i) => {
    if (any.test(r.t)) think.add(r);
    if (last(start, r.t) <= last(stop, r.t)) return; // 没有开头，或者开头和结尾在同一条里
    const z = l.findIndex((q, k) => k > i && last(stop, q.t) >= 0);
    for (let k = i; k <= z; k++) think.add(l[k]);
  });
  return l.map((r) => ({ ...r, at: r.x.at === 'head' ? 'head' : think.has(r) ? 'think' : r.x.at === 'tail' ? 'tail' : 'head' }));
}
// 分成三截交给 compose：text 开头念的，tail 读者指定放最后的，think 讲怎么思考的。
// 预设里摆了占位的，再多一样 lay：从第一块资料起，条目和资料照预设里的先后排成一串，[{ slot } 或 { t, of 跟着哪一块 }]；这时候 text 只剩排在第一块资料前面的
export function sortOut(items, who, tags, own) {
  const l = places(items, who, tags, own);
  const of = (k) => l.filter((r) => r.at === k).map((r) => r.t).join('\n\n');
  const lay = layout(items, l, own);
  return lay ? { text: lay.head, tail: of('tail'), think: of('think'), lay: lay.seq } : { text: of('head'), tail: of('tail'), think: of('think') };
}
const ENDING = /结束|结尾|收尾|末尾|之后|以后|[后完尾]$/;
function layout(items, l, own) {
  const by = new Map(l.map((r) => [r.x, r]));
  const seq = [];
  const seen = new Set();
  for (const x of items) {
    if (!x.on || !fits(x, own)) continue;
    if (x.slot !== undefined) { if (x.slot && !seen.has(x.slot)) { seen.add(x.slot); seq.push({ slot: x.slot }); } continue; } // 同一块摆了两回的，听头一回
    const r = by.get(x);
    if (r?.at === 'head') seq.push({ t: r.t, n: x.n, ...(x.of ? { of: x.of } : x.at === 'head' ? { top: true } : {}) }); // 读者点了「开头念」的，提到最前面
  }
  if (!seq.some((s) => s.slot || s.of)) return null;
  for (const k of new Set(seq.map((s) => s.of).filter(Boolean))) { // 只写了开始、结束，没摆占位的：占位就在它们中间
    if (seen.has(k)) continue;
    const mine = seq.map((s, i) => (s.of === k ? i : -1)).filter((i) => i >= 0);
    seq.splice(mine.find((i) => ENDING.test(seq[i].n)) ?? mine.at(-1) + 1, 0, { slot: k });
  }
  const cut = seq.findIndex((s) => s.slot || s.of);
  return { head: seq.filter((s, i) => s.t && (i < cut || s.top)).map((s) => s.t).join('\n\n'), seq: seq.slice(cut).filter((s) => !s.top).map((s) => (s.slot ? { slot: s.slot } : { t: s.t, ...(s.of ? { of: s.of } : {}) })) };
}
