// 彩蛋收藏册的册页：按 AU 分组，一组里一排排的蛋。
// 这里只放锁着也能看的东西：固定编号和谜面。真名字、触发条件、给小狗的说明以后跟着触发那一轮再进来，不写在这个文件里。
// 试排：先占着格子看排版的，只换谜面，不算进收集进度
export const GROUPS = [
  { AU: '兽族 AU', 蛋: [
    { 编号: 'egg.beast.first-howl', 谜面: ['“嗷呜——”', '“不对，你再听我示范一遍。”'] },
    { 试排: true, 谜面: ['这枚蛋里有轻轻的呼噜声。'] },
    { 试排: true, 谜面: ['嘘，里面还没睡醒呢。'] },
    { 试排: true, 谜面: ['这枚蛋偷偷挪了个位置。'] },
    { 试排: true, 谜面: ['小狗说，今天只许听一耳朵。'] },
    { 试排: true, 谜面: ['蛋壳上有一枚很小的爪印。'] },
  ] },
];
// 格子里的蛋先共用问号蛋那一张，一格转一个色相；花纹以后换成各自的图
export const HUES = [0, 85, 155, 230, 310, 32];
export const LOCK = '<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#432b22" d="M3 1h1V0h4v1h1v4h2v7H1V5h2zm2 1v3h2V2z" fill-rule="evenodd"/><path fill="#ffd96c" d="M2 6h8v5H2z"/><path fill="#432b22" d="M5 7h2v3H5z"/></svg>';
