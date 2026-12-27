// 出场的人：「这一次，想和谁一起穿越？」
// 一张角色卡里可能不止一个人。名单记在卡上，开书的时候抄一份进书里，往后每一章都照书里那份。
// cast = { on 勾上的人（不算读者自己）, me 读者自己去不去, rest 没勾上的人：dog 小狗看着办 / no 这一本不出场, off 名单上没勾的 }
// 世界卡是照两位主角写的：{{char}} 和 {{user}}。人多的时候，读者自己站 {{user}} 那边，别的都站 {{char}} 那边；读者不去，头一位站 {{char}}，剩下的站 {{user}}

export const join = (l) => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join('、')}和${l.at(-1)}`);
// 平常那样：一张单人卡，两个人都去，别的人随意。这时候什么都不多说
export const usual = (p, c) => !c || (c.me !== false && c.rest !== 'no' && !c.off?.length && c.on?.length === 1 && c.on[0] === p.char);
// 名字该怎么换：char、user 是换进文字里的称呼；sides 两边各站着谁；all 出场的所有人
export function leads(p, c) {
  if (usual(p, c)) return { ...p, plain: true, all: [p.char, p.user].filter(Boolean), sides: { char: [p.char], user: [p.user] } };
  const on = c.on?.length ? c.on : [p.char];
  const me = c.me !== false;
  const a = me ? on : on.slice(0, 1);
  const b = me ? [p.user] : on.slice(1);
  return { ...p, raw: p, cast: c, plain: false, alone: !b.length, char: join(a), user: b.length ? join(b) : p.user, all: [...on, ...(me ? [p.user] : [])], sides: { char: a, user: b } };
}
const fill = (t, p) => String(t ?? '').replaceAll('{{char}}', p.char || '他').replaceAll('{{user}}', p.user || '你');
// 一道题的选项。写着「{{char}}」的，那边站着几个人就拆成几个；拆出来的能一起选上。只有一个人的时候跟原来一样
export function options(q, p) {
  const out = [];
  for (const o of q.选项 || []) {
    const c = o.字.includes('{{char}}');
    const u = o.字.includes('{{user}}');
    const side = c === u ? '' : c ? 'char' : 'user';
    const who = (side && p.sides?.[side]) || [];
    if (p.alone && side === 'user' && o.字.trim() === '{{user}}') continue; // 只有一个人去，没有另一边
    if (who.length > 1 && who.length < 5) for (const n of who) out.push({ ...o, side, key: `${o.字}@${n}`, split: true, p: { ...p, [side]: n } });
    else out.push({ ...o, side, key: o.字, split: false, p });
  }
  return out.map((o) => ({ ...o, show: fill(o.字, o.p), say: fill(o.给小狗 || o.字, o.p) }));
}
// 出场的人换过以后，原来选的那几样跟着换。before 是换人之前的选项（同一张卡才有）：认名字，写的是谁还是谁，那个人不去了就拿掉；
// 换了张卡就没有 before：选过哪一边的人，还是那一边，那边站着几个就都勾上
export function refit(on, opts, before = null) {
  const out = [];
  for (const k of on || []) {
    const was = before?.find((o) => o.key === k);
    if (was) {
      const now = opts.find((o) => o.show === was.show) || (was.side ? null : opts.find((o) => o.字 === was.字));
      if (now) out.push(now.key);
    } else if (opts.some((o) => o.key === k)) out.push(k);
    else out.push(...opts.filter((o) => o.字 === k.replace(/@[^@{}]*$/, '')).map((o) => o.key));
  }
  return [...new Set(out)];
}
// 说给小狗听的那一段。平常那样就是空的
export function tell(p, c) {
  if (usual(p, c)) return '';
  const l = leads(p, c);
  const on = l.all.filter((n) => n !== p.user || c.on.includes(n));
  const me = c.me !== false;
  const at = `资料在〔${p.char}〕那一段里${on.length > 1 || on[0] !== p.char ? '，按名字去认' : ''}`;
  const rows = [];
  if (me) rows.push(`主角：${[...on, p.user].join('、')}。${p.user}是读者扮演的人物，${on.length > 1 ? '另外几位的' : `${on[0]}的`}${at}。`);
  else rows.push(on.length > 1 ? `主角：${on.join('、')}，${at}。${p.user}（读者扮演的人物）这一本不出场，也不提起；设定里写到两边的地方，一边是${l.char}，另一边是${l.user}。` : `主角只有${on[0]}一个人，${at}。${p.user}（读者扮演的人物）这一本不出场；设定里写到${p.user}的地方，换成合适的人，或者不写。`);
  if (on.length > 1) rows.push(`${me ? `设定里写着「${l.char}」的地方，按情理落到合适的那一位身上，几位都沾边也行。` : ''}各人有各人的脾气、打算和说话的样子，不要写成同一个人，也不要挨个来一遍同样的反应；谁跟谁有什么，照资料和这一次点的来。`);
  const off = (c.off || []).join('、');
  rows.push(c.rest === 'no' ? `没点到的人这一本都不出场，也不提起${off ? `，包括${off}` : ''}。` : `没点到的人${off ? `（${off}）` : ''}用得着就让他们露面，当配角，不抢主角的戏。`);
  return rows.join('\n');
}
// 从卡和世界书里认名字：写着「姓名：」的，和标题就是人名、底下写着年龄性格的条目。认不准的宁可不提
const NOT = /^(?:未知|不详|无|暂无|保密|姓名|名字|待定|user|char|用户|玩家|角色|主角|男主|女主|基本信息|基础信息|基本资料|人物设定|角色设定|人设|外貌|性格|背景|关系|设定|世界观|总则|简介|年龄|身高|其他|其它|补充|备注|配角|同上|路人|旁白)$/i;
const neat = (t) => String(t || '').replace(/^[\s"'“”「」『』【】\[\]《》*#\-—:：]+|[\s"'“”「」『』【】\[\]《》*#\-—:：。，,;；]+$/g, '').replace(/[（(].*$/, '').trim();
const isName = (t) => /^[\u4e00-\u9fff]{2,4}$|^[\u4e00-\u9fff]{1,5}[·•][\u4e00-\u9fff·•]{1,8}$|^[A-Z][A-Za-z'’-]{1,14}(?: [A-Z][A-Za-z'’-]{1,14}){0,2}$/.test(t) && !NOT.test(t);
export function names(texts, entries = [], skip = [], max = 6) {
  const got = new Map();
  const put = (t) => { const n = neat(t); if (isName(n) && !skip.includes(n)) got.set(n, (got.get(n) || 0) + 1); };
  const scan = (t) => { for (const m of String(t || '').matchAll(/(?:姓名|全名|本名|中文名|角色名|(?<![\u4e00-\u9fff])名字|(?<![A-Za-z])(?:Full ?)?Name)["”」』】\]]?\s*[:：=]\s*([^\n，,。;；、|/]{1,40})/gi)) put(m[1]); };
  texts.forEach(scan);
  for (const e of entries) {
    scan(e.content);
    const t = neat(String(e.title || '').replace(/^(?:角色|人物|人设|配角|主角|NPC|npc)\s*[-—:：·|]?\s*/, '').split(/[-—:：|·\s]/)[0]);
    if (/(?:年龄|身高|性别|外貌|性格|生日)["”」』】\]]?\s*[:：=]/.test(String(e.content || ''))) put(t);
  }
  return [...got].sort((a, b) => b[1] - a[1]).slice(0, max).map(([n]) => n);
}
