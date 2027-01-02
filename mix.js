// 大混池：一本书当背景，再从另一本书借一条规则。这里只管认规则、筛条件、拼文字，不碰界面，也不发请求。
// 借出规则的卡最外层写 可借: [{ 编号, 名, 规则, 取: [{ 题, 选 }], 开场: [], 要求: [], 不共存: [] }]
// 要求、不共存的每一项：{ 卡 } 或 { 卡, 题, 选 }。要求是「合得上其中一项就行」，不共存是「撞上其中一项就不行」。
// 选项认 编号，没写编号的认 字：给选项补了编号以后，改字也认得
const list = (x) => (Array.isArray(x) ? x : x === undefined || x === null || x === '' ? [] : [x]);
export const optIs = (o, names) => list(names).some((n) => n === o?.编号 || n === o?.字);
// 卡里引用选项的地方（随机搭配）要是写的是选项编号，换成字：别处都照字认
export function tidy(card) {
  const mix = card?.随机搭配;
  if (!mix || mix.tidied) return card;
  const name = (q, n) => (q?.选项 || []).find((o) => o.编号 === n)?.字 || n;
  for (const r of [mix, ...list(mix.还有)]) { // 还有：另外几对题的「不凑一起」，写法跟外面那一条一样
    if (!r?.排除) continue;
    const [qa, qb] = (r.题目 || []).map((id) => (card.问题 || []).find((q) => q.编号 === id));
    r.排除 = Object.fromEntries(Object.entries(r.排除).map(([k, l]) => [name(qa, k), list(l).map((n) => name(qb, n))]));
  }
  Object.defineProperty(mix, 'tidied', { value: true });
  return card;
}
// 彩蛋的条件里写了选项编号的，也换成字
export function tidyEgg(egg, card) {
  for (const k of egg?.条件?.设定 || []) {
    const q = (card?.问题 || []).find((x) => x.编号 === k.题);
    const name = (n) => (q?.选项 || []).find((o) => o.编号 === n)?.字 || n;
    k.选 = list(k.选).map(name); k.不选 = list(k.不选).map(name);
  }
  return egg;
}
const okRule = (r) => r && /^[A-Za-z0-9-]+$/.test(String(r.编号 || '')) && String(r.名 || '').trim() && (String(r.规则 || '').trim() || list(r.取).length);
export const rulesOf = (card) => list(card?.可借).filter(okRule);
// 所有能借的：不从背景那本书自己身上借
export const lendable = (cards, hostId) => (cards || []).flatMap((c) => (c.编号 === hostId ? [] : rulesOf(c).map((rule) => ({ from: c, rule }))));
export const find = (cards, b) => { const from = (cards || []).find((c) => c.编号 === b?.from); const rule = from && rulesOf(from).find((r) => r.编号 === b.id); return rule ? { from, rule } : null; };
// 一项条件对着背景这本书现在的样子：no 对不上；yes 对上了，而且是读者自己定的；loose 对上了，可那道题是随机抽的，能重抽；open 还没对上，可那道题空着或是随机的，能改成它
// look(题编号) 回 { on: [选项…], free: 能不能动 }，题不在回 null
export function state(k, hostId, look) {
  if (!k || k.卡 !== hostId) return 'no';
  if (!k.题) return 'yes';
  const a = look(k.题);
  if (!a) return 'no';
  const has = a.on.some((o) => optIs(o, k.选));
  return has ? (a.free ? 'loose' : 'yes') : a.free ? 'open' : 'no';
}
// 这条规则跟背景合不合：回 { ok, set: [要改成它的条件], avoid: [要避开的条件], clash: 撞上的那一项 }
export function fits(rule, hostId, look) {
  const need = list(rule.要求).map((k) => [k, state(k, hostId, look)]);
  const set = [];
  if (need.length && !need.some(([, s]) => s === 'yes' || s === 'loose')) {
    const can = need.find(([, s]) => s === 'open');
    if (!can) return { ok: false, set: [], avoid: [], clash: null };
    set.push(can[0]);
  }
  const avoid = [];
  for (const k of list(rule.不共存)) {
    const s = state(k, hostId, look);
    if (s === 'yes') return { ok: false, set: [], avoid: [], clash: k };
    if (k.卡 === hostId && k.题 && (s === 'loose' || s === 'open')) avoid.push(k); // 随机抽到的让一让；还空着的，往后抽也别抽到它
  }
  return { ok: true, set, avoid, clash: null };
}
// 发给小狗的那一段，和给人看的那一段。opts(题编号) 回借出那张卡这道题的选项 [{ 字, 编号, show, say }]，ask(题编号) 回题目
export function text(from, rule, { opts, ask, fill = (t) => t, open = true, opener = '' }) {
  const rows = [];
  for (const t of list(rule.取)) {
    const o = (opts(t.题) || []).find((x) => optIs(x, t.选));
    if (o) rows.push(`· ${String(ask(t.题) || '').replace(/[？?]\s*$/, '')}：${open ? o.say : o.show}`);
  }
  const name = `来自《${String(from.名字 || '').replace(/\s*AU$/, '')}》：${rule.名}`;
  if (!open) return [name, ...rows].join('\n');
  return [name, fill(String(rule.规则 || '').trim()), ...rows, opener ? `开场可以从这里写起：${fill(opener)}` : ''].filter(Boolean).join('\n');
}
// 取里写的题和选项在不在：卡改过以后对不上的，这条规则先不借
export const sound = (rule, opts) => list(rule.取).every((t) => (opts(t.题) || []).some((o) => optIs(o, t.选)));
export const openerOf = (rule, rnd = Math.random) => { const l = list(rule.开场).map((t) => String(t || '').trim()).filter(Boolean); return l.length ? l[Math.min(l.length - 1, Math.floor(rnd() * l.length))] : ''; };
