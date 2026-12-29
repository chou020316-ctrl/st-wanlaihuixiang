// 彩蛋收藏册：藏在故事里的隐藏剧情。这里只管算——哪枚蛋对得上这一趟的设定、册页怎么分组、一枚蛋现在什么样；不碰页面，不发请求。
// 蛋写在 cards/eggs.json 里（格式「小狗彩蛋 1」）：
//   { 编号, 卡（世界卡的编号或名字）, 谜面: [几句], 名（真名字）, 条件: { 一方, 另一方 }, 给小狗, 提示 }
//   条件里的一方、另一方各写 { 是: [图鉴条目的编号或名字] } 或 { 不是: [...] }，两方可以对调。
//   「不是」的意思是：那一方在同一类图鉴里选了别的。没选、自己填的、交给小狗定的都算不知道，不知道就跳过。
// 试排：先占着格子看排版的，只有谜面，不算进收藏
export const FORMAT = '小狗彩蛋 1';
const S = (v) => String(v ?? '').trim();
const L = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(S).filter(Boolean);
const side = (c) => (c && typeof c === 'object' ? { 是: L(c.是), 不是: L(c.不是) } : { 是: [], 不是: [] });
export function read(j) {
  const eggs = (Array.isArray(j?.蛋) ? j.蛋 : []).map((e) => ({ 编号: S(e?.编号), 卡: S(e?.卡), 谜面: L(e?.谜面), 名: S(e?.名), 条件: { 一方: side(e?.条件?.一方), 另一方: side(e?.条件?.另一方) }, 给小狗: S(e?.给小狗), 提示: S(e?.提示) })).filter((e) => e.编号 && e.卡 && e.名);
  const demo = (Array.isArray(j?.试排) ? j.试排 : []).map((e) => ({ 试排: true, 卡: S(e?.卡), 谜面: L(e?.谜面) })).filter((e) => e.卡 && e.谜面.length);
  return { 蛋: eggs.filter((e, i) => eggs.findIndex((x) => x.编号 === e.编号) === i), 试排: demo };
}
export const forCard = (egg, card) => !!card && [card.编号, card.名字].includes(egg.卡);
const named = (l, names) => l.filter((e) => names.includes(e.编号) || names.includes(e.名字));
// sides：这一趟两边各选了哪些图鉴条目 { user: [{ 编号, 名字, 分类 }], char: [...] }
function fit(c, a, b) {
  const hit = [];
  for (const [spec, mine] of [[c.一方, a], [c.另一方, b]]) { const h = named(mine, spec.是); if (spec.是.length && !h.length) return false; hit.push(...h); }
  const cats = new Set(hit.map((e) => e.分类));
  for (const [spec, mine] of [[c.一方, a], [c.另一方, b]]) {
    if (!spec.不是.length) continue;
    if (named(mine, spec.不是).length) return false;
    if (!mine.some((e) => cats.has(e.分类))) return false; // 那一方是什么还不知道
  }
  return [c.一方, c.另一方].some((s) => s.是.length);
}
export const match = (egg, sides) => fit(egg.条件, sides.user || [], sides.char || []) || fit(egg.条件, sides.char || [], sides.user || []);
// 这一趟抽哪枚：对得上、这个聊天里没封存、也没有另一篇正拿着的；好几枚就等着概率挑一枚
export function pick(eggs, card, sides, sealed = {}, busy = new Set(), rnd = Math.random) {
  const l = eggs.filter((e) => forCard(e, card) && !sealed[e.编号] && !busy.has(e.编号) && match(e, sides));
  return l.length ? l[Math.min(l.length - 1, Math.floor(rnd() * l.length))] : null;
}
// 一枚蛋现在什么样：lock 没见过 / met 遇见过 / broken 打破的；sealed：这个聊天里封存着
export function look(egg, found = {}, sealed = {}) {
  if (egg.试排) return { st: 'demo', sealed: false };
  const f = found[egg.编号];
  return { st: !f ? 'lock' : f.how === 'broken' ? 'broken' : 'met', sealed: !!sealed[egg.编号] };
}
// 册页：按卡分组，先正式的后试排的
export function groups(data) {
  const out = [];
  for (const e of [...data.蛋, ...data.试排]) { let g = out.find((x) => x.AU === e.卡); if (!g) out.push(g = { AU: e.卡, 蛋: [] }); g.蛋.push(e); }
  return out;
}
// 需要什么设定，说给人看的：一方是 狼族，另一方不是 狼族
export const need = (egg) => [['一方', egg.条件.一方], ['另一方', egg.条件.另一方]].map(([n, s]) => [n, s.是.length ? `是${s.是.join('或')}` : s.不是.length ? `不是${s.不是.join('、')}` : '随意']);
// 格子里的蛋先共用问号蛋那一张，一格转一个色相；花纹以后换成各自的图
export const HUES = [0, 85, 155, 230, 310, 32];
export const LOCK = '<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#432b22" d="M3 1h1V0h4v1h1v4h2v7H1V5h2zm2 1v3h2V2z" fill-rule="evenodd"/><path fill="#ffd96c" d="M2 6h8v5H2z"/><path fill="#432b22" d="M5 7h2v3H5z"/></svg>';
export const CRACK = '<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#432b22" d="M5 0h2v2h1v2H7v2h2v2H7v2H5V8H4V6h2V4H5V2H4V0z"/></svg>';
