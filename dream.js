// 枕边梦：读者睡着以后，小狗从架上抽一本书，把另一个世界里的事塞进枕头。这里只管「抽」，不碰页面、不发请求
// 每一楼新写好的正文配一场梦：抽一本书 → 抽设定（卡里的随机规则，外面做）→ 抽梗还是即兴 → 交给笔去写
export const DEF = { on: false, gate: true, api: '', mem: true, echo: true, near: '0', nearN: 20, lib: 70, clean: 80, tone: 'free', avoid: 3, taste: null };
export const SAY = { draw: '小狗正在翻箱倒柜……', write: '小狗正在偷偷往你的梦里塞点什么……', done: '昨晚，好像做了一个美梦。', fail: '糟糕，小狗把梦弄丢了……' };
// 抽书是在手机上抽的，眨眼就抽完，不演就谁也看不见。请求照样第一时间发出去，栏上等读者看见了，再翻满这么久，才换成塞梦（跑 build_dream.py 会报出这个数：第二轮正好抱着书冒头）
export const DRAW_MS = 4300;
export const shown = (x, now = Date.now()) => (x.state === 'write' && x.fresh && !(x.seen && now - x.seen >= DRAW_MS) ? 'draw' : x.state);
const pct = (v, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : d; };
export const fix = ({ grown, ...d } = {}) => ({ ...DEF, ...d, lib: pct(d.lib, DEF.lib), clean: pct(d.clean, DEF.clean), tone: d.tone === 'fit' ? 'fit' : 'free', avoid: [2, 3].includes(d?.avoid) ? d.avoid : DEF.avoid, mem: d?.mem !== false, echo: d?.echo !== false, on: d?.on === true, taste: typeof d.taste === 'string' ? d.taste : null });
export const cleanOf = (d) => pct(d.clean, DEF.clean); // 这一场清水占百分之几：滑条现在在哪儿就是哪儿
// 读取最近几楼正文：不读、5、10、不设限、自己填。触发的那一楼算一楼，往前数；藏起来的不算
export const NEAR = [['0', '不读'], ['5', '5 楼'], ['10', '10 楼'], ['all', '不设限'], ['x', '自己填']];
export const nearN = (v) => Math.max(1, Math.min(9999, Math.round(Number(v)) || 0));
export const nearOf = (d) => (d?.near === 'all' ? 'all' : d?.near === 'x' ? nearN(d.nearN) : Number(d?.near) || 0);
export function nearAt(chat, i, n) { // 念哪几楼，从旧到新
  if (!n) return [];
  const l = [];
  for (let k = Math.min(i, (chat?.length || 0) - 1); k >= 0 && (n === 'all' || l.length < n); k--) if (chat[k] && !chat[k].is_system && String(chat[k].mes || '').trim()) l.push(k);
  return l.reverse();
}
const any = (l, rnd) => l[Math.min(l.length - 1, Math.floor(rnd() * l.length))];
// 抽哪一本：先避开最近 avoid 次成功抽中的；卡少，就从最早的那一次开始放开，直到有得抽。
// 一本：只能是它。两本：轮着来。三本、四本：固定轮转。recent 是成功过的世界，旧的在前
export function pickWorld(cards, recent = [], avoid = 3, rnd = Math.random) {
  if (!cards.length) return null;
  let ban = recent.slice(-avoid);
  for (;;) {
    const pool = cards.filter((c) => !ban.includes(c.编号));
    if (pool.length) return any(pool, rnd);
    if (!ban.length) return null;
    ban = ban.slice(1);
  }
}
// 这一场的情节哪儿来：照滑块在本地掷一次。lib 是「精选梗库」占百分之几
export const source = (lib, rnd = Math.random) => (rnd() * 100 < pct(lib, DEF.lib) ? 'lib' : 'free');
// 从这张卡的梗里抽一个，按签数算机会，读过的不划掉：没读过的两张签；读过的一张，可刚读完的要慢慢还回来——
// 上一场刚用的不抽，隔一场还一成，往后三成、五成、七成半，隔满五场还满。好玩的梗过几场还能再遇上。全都抽不得（只有一个梗，刚用过）就照旧抽它。
// read：读过的；log：这本书最近几场各用了哪个梗（最近的在最后，没用梗的那一场记 ''）
export const BACK = [0, 0.1, 0.3, 0.5, 0.75]; // 隔了几场，签还回来几成；再往后是满的
export const NEW = 2; // 没读过的梗拿几张签
export function weigh(name, read = [], log = []) {
  const i = log.lastIndexOf(name);
  if (i >= 0) { const gap = log.length - 1 - i; return gap < BACK.length ? BACK[gap] : 1; }
  return read.includes(name) ? 1 : NEW;
}
export function pickTrope(wants, read = [], rnd = Math.random, log = []) {
  const all = (wants || []).filter((w) => w?.名);
  if (!all.length) return null;
  const ws = all.map((w) => weigh(w.名, read, log));
  const sum = ws.reduce((a, b) => a + b, 0);
  if (!(sum > 0)) return { w: any(all, rnd), round: false };
  let r = rnd() * sum; let at = ws.findIndex((x) => x > 0);
  for (let i = 0; i < all.length; i++) { if (!(ws[i] > 0)) continue; at = i; r -= ws[i]; if (r < 0) break; }
  return { w: all[at], round: false }; // round：从前「读完一轮重新开始」用的，现在没有轮了，留着是给旧的记录认
}
// 即兴的梦偶尔换个开头：清单里掷一条，按「几成」的机会给；清单空着就不给
export function pickOpener(o, rnd = Math.random) {
  const l = (o?.提示 || []).map((t) => String(t || '').trim()).filter(Boolean);
  const n = Math.max(0, Math.min(100, Number(o?.几成) || 0));
  if (!l.length || rnd() * 100 >= n) return '';
  return l[Math.min(l.length - 1, Math.floor(rnd() * l.length))];
}
// 一场梦能重写好几版：眼下这一版的东西就放在 rec 上，写过两版以上才多出 vers（每一版）和 v（现在是第几版）
const VER = ['draw', 'title', 'text', 'mull', 'mind', 'aside', 'cut', 'by', 'made', 'eggDone', 'eggSeen', 'star'];
const WORD = ['title', 'text', 'mull', 'mind', 'aside']; // 字多的几样，跟目录分开存
const some = (r, keys) => Object.fromEntries(keys.filter((k) => r?.[k] !== undefined && r[k] !== '').map((k) => [k, r[k]]));
export const versOf = (r) => (r.vers?.length ? r.vers.map((x, i) => (i === r.v ? some(r, VER) : x)) : [some(r, VER)]);
function wear(r, l, i) { for (const k of VER) delete r[k]; Object.assign(r, l[i]); if (l.length > 1) { r.vers = l; r.v = i; } else { delete r.vers; delete r.v; } return r; }
export const turnTo = (r, i) => { const l = versOf(r); return wear(r, l, Math.max(0, Math.min(l.length - 1, i))); };
export const addVer = (r, x) => { const l = [...versOf(r), some(x, VER)]; return wear(r, l, l.length - 1); };
// 存：目录里只放短的，正文那几样放进它那一页
export const lean = (r) => { const { vers, ...o } = r; for (const k of WORD) delete o[k]; return vers?.length ? { ...o, vers: versOf(r).map((x) => some(x, VER.filter((k) => !WORD.includes(k)))) } : o; };
export const words = (r) => ({ ...some(r, WORD), ...(r.vers?.length ? { vers: versOf(r).map((x) => some(x, WORD)) } : {}) });
export function join(o, t) { // 读回来：目录和正文拼成一份；哪一版的正文丢了，就当没有那一版
  const r = { ...o, ...(t || {}) };
  if (!o.vers?.length) { delete r.vers; delete r.v; return r; }
  const all = o.vers.map((x, i) => ({ ...x, ...(t?.vers?.[i] || {}) }));
  const l = all.filter((x) => x.text);
  if (!l.length) { delete r.vers; delete r.v; return r; }
  return wear(r, l, Math.max(0, l.indexOf(all[o.v])));
}
// 成功以后才记：世界排进最近抽中的；梗记成读过（不再清空）；这本书最近几场用了哪个梗记一笔，没用梗的那一场也占一格。失败、重试都不走这里
export function learn(hist, world, trope) {
  const h = { recent: [...(hist?.recent || []), world].slice(-12), used: { ...(hist?.used || {}) }, log: { ...(hist?.log || {}) } };
  if (trope) h.used[world] = [...(h.used[world] || []).filter((x) => x !== trope), trope];
  h.log[world] = [...(h.log[world] || hist?.last?.[world] || []), trope || ''].slice(-8); // 旧的记录只记了最近两个，拿它起头
  return h;
}
// 认一条回复的一个版本：发出的时间 + 第几个候选。老版本的酒馆时间只记到分钟，同一分钟里两条会撞：再对一下楼层和正文
const hash = (t) => { let h = 5381; for (const ch of String(t)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0; return h.toString(36); };
export const stamp = (m) => `${String(m?.send_date ?? '')}|${Number(m?.swipe_id) || 0}`;
export const textMark = (m) => hash(String(m?.mes || '').slice(0, 400));
// 找这一楼这个版本的梦：先照时间和候选号认，再对一下正文（删过候选、老版本时间只记到分钟，光看号会认错）
export function find(dreams, m, i) {
  const k = stamp(m); const th = textMark(m);
  const a = dreams?.[k];
  if (a && a.th === th) return [k, a];
  for (const [key, r] of Object.entries(dreams || {})) if (r.th === th && (key === k || key.startsWith(`${k}~`) || r.i === i)) return [key, r];
  return null;
}
export const keyFor = (dreams, m, i) => { const k = stamp(m); return dreams?.[k] ? `${k}~${i}~${textMark(m)}` : k; };
