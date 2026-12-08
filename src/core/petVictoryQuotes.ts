/**
 * 猫猫藏哪啦 v1.4.2 — 萌宠专属语录 + 共享热梗语录池 + 点击轮播 + 防遮挡气泡标准件
 *
 * v1.4.2 升级：
 * 1. 彻底清除「龙年」等过时年份表述，全部 48 只萌宠每只配 3 条贴合人设的精致专属语录；
 * 2. 新增 42 条全宠共享流行语/网络热梗语录池（健康有趣、100% 过审安全）；
 * 3. 支持结算页点击大萌宠触发「表情动画 + 语录轮播」（优先播本宠专属 + 智能混入共享热梗，永不连续重复）；
 * 4. 气泡新增 minTopY 防遮挡红线参数，确保在任何机型/任何高耳朵萌宠下都绝不遮挡顶部「获得胜利」横幅！
 */

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

/** 全 48 只萌宠各自专属语录（已全面清洗过时年份词与违和表达） */
export const PET_VICTORY_QUOTES: Record<string, string[]> = {
  cat: ['又被你一眼识破啦~', '藏得这么好都被找到！', '本橘猫愿称你为寻猫大师~'],
  cow_cat: ['本猫界哈士奇彻底服了！', '下次我换个更离谱的角落~', '已老实，小鱼干分你一半！'],
  british_blue: ['优雅过关，赏你摸摸头~', '不愧是我看中的铲屎官！', '这波操作，优雅永不过时~'],
  calico: ['三花好运加持，稳稳拿下！', '这么快？奖励你大鸡腿~', '招财又聪明，说的就是你！'],
  ragdoll: ['被你找到啦，好开心呀~', '颜值与脑力双双在线！', '仙女猫为你比个大大的心~'],
  lucky_cat: ['招财金猫认证，好运爆棚！', '财运和脑力一起拉满啦~', '尊嘟假嘟，财富密码被你破了！'],
  scottish_fold: ['扁脸加菲宣布：躺赢通关！', '脑子转得比我干饭还快~', '主打一个松弛感，轻松拿捏！'],
  american_shorthair: ['美短大队长给你疯狂点赞！', '这关丝滑得像踩奶一样~', '小意思，本美短早料到你行！'],
  siamese: ['挖煤小暹罗彻底服气啦~', '你的逻辑比我还亮眼！', '一眼看穿，不愧是你！'],
  shiba: ['阿柴表示：太厉害汪！', '本柴已经摇成螺旋桨啦~', '给你点个大大大大的赞！'],
  husky: ['嗷呜！居然没难倒你！', '二哈的智商甘拜下风~', '不拆家了，专心给你鼓掌！'],
  corgi: ['小短腿为你疯狂打Call！', '这波操作圆润又丝滑~', '扭扭小屁股庆祝你过关！'],
  golden: ['大金毛送你一个暖暖抱抱！', '聪明又温柔，满分通关~', '情绪价值拉满，脑力也拉满！'],
  samoyed: ['微笑天使为你开心转圈！', '每一步都像雪球一样干净~', '被你的聪明暖到啦！'],
  border_collie: ['学霸边牧认证：逻辑满分！', '这推理速度可以提前毕业啦~', '遇到对手了，你比我还卷！'],
  french_bulldog: ['法斗点点头：确实有点东西~', '淡定通关，气场全开！', '稳如老狗，拿捏得死死的~'],
  malamute: ['大毛球为你欢呼汪！', '稳稳拿下，毫不费力~', '这波操作太有排面啦！'],
  pomeranian: ['小棉花糖为你鼓掌啦~', '又快又准，超可爱的过关！', '蓬松好运全部送给你！'],
  bear: ['憨憨小熊给你比个心~', '蜂蜜都没这波通关甜！', '抱抱你，这关太丝滑啦！'],
  bunny: ['奶糖兔兔蹦起来庆祝啦！', '竖起长耳朵听你赢啦~', '软萌暴击，连胜停不下来！'],
  panda: ['国宝滚滚认证：天才脑瓜！', '本 SP 宣布你今天最聪明！', '竹子都惊掉了，这也太快了！'],
  red_panda: ['小熊猫举起双爪投降啦~', '被你轻松拿捏，毫无脾气！', '吓得我站起来给你鼓掌！'],
  fox: ['小狐狸的迷阵都被你看穿了~', '机灵鬼非你莫属！', '狡猾如我都藏不住啦~'],
  koala: ['刚睡醒你就通关啦？好快！', '抱紧桉树为你默默点赞~', '主打一个佛系围观你乱杀！'],
  raccoon: ['干脆面大侠佩服佩服！', '这波推理干脆利落~', '洗干净小爪爪为你喝彩！'],
  deer: ['林间小鹿为你送来好运~', '温柔又聪明的完美通关！', '一路生花，连胜不断！'],
  hedgehog: ['小刺猬收起刺刺给你抱抱~', '一点没扎手，完美过关！', '害羞缩成一团为你点赞~'],
  hamster: ['小仓鼠塞满瓜子为你加油！', '腮帮子鼓起来为你开心~', '吱吱！这脑速我也想要！'],
  capybara: ['卡皮巴拉表示：稳得很~', '情绪稳定，轻松拿捏全场！', '天塌下来也不影响你过关~'],
  alpaca: ['软萌羊驼嚼着草给你点赞~', '这关走得也太顺畅啦！', '自带主角光环，稳稳的！'],
  pig: ['小猪猪哼哼着庆祝通关！', '快乐加倍，好运连连~', '吃饱喝足看你一路连胜！'],
  sheep: ['软绵绵小羊为你打Call~', '思路清晰得像白云一样！', '咩咩！这波操作太治愈啦~'],
  chick: ['叽叽！你简直太聪明啦！', '小小鸡为你拍拍翅膀~', '元气满满，下关继续冲！'],
  duck: ['嘎嘎嘎，这关轻松拿捏！', '小黄鸭水上漂丝滑过关~', '冲鸭！连胜根本停不下来！'],
  frog: ['呱！一眼看穿太厉害啦！', '青蛙王子给你鼓掌~', '跳出好运，每关必胜！'],
  owl: ['夜猫子博士认证：满分推理！', '火眼金睛一找一个准~', '猫头鹰看了都直呼内行！'],
  otter: ['小水獭牵着小手为你欢呼！', '这波逻辑丝滑顺水~', '漂浮在幸福里为你喝彩！'],
  seal: ['白海豹拍拍肚皮庆祝通关！', '圆滚滚的好运全送给你~', '海豹式鼓掌，啪啪啪！'],
  penguin: ['小企鹅摇摇摆摆来祝贺！', '冷静推理，一击必中~', '南极最酷的掌声送给你！'],
  dolphin: ['海豚跃出水面为你喝彩！', '聪明宝宝和聪明玩家绝配~', '海豚音欢呼：太棒啦！'],
  whale: ['小蓝鲸喷出幸运水花啦~', '大气稳重，轻松通关！', '深海巨佬为你保驾护航！'],
  octopus: ['八条触手同时给你点赞！', '这关被你安排得明明白白~', '八倍快乐，八倍好评！'],
  pufferfish: ['小河豚气鼓鼓：又被找到了！', '胖嘟嘟地祝你连胜不停~', '再找我我就变圆给你看！'],
  turtle: ['元气小螃蟹横着走来贺喜！', '夹住好运，下关继续赢！', '横行霸道的实力，服气！'],
  beluga: ['粉嫩小水母发光为你庆祝~', '果冻一样丝滑的通关！', '闪闪发光，萌化全场！'],
  dino: ['小恐龙嗷呜一声：太强啦！', '史前级大聪明认证~', '霸王龙看了都要喊大佬！'],
  unicorn: ['星梦独角兽降下闪耀星光！', '本 SP 认证：完美通关！', '魔法都算不过你的神逻辑！'],
  loong: ['小金龙腾云送福，大吉大利！', '神龙认证：智商全服顶尖！', '金光闪闪，一路长虹连胜！'],
};

/** 42 条全萌宠共享流行语 & 网络热梗池（清新有趣、100% 过审安全） */
export const SHARED_VICTORY_QUOTES: string[] = [
  '尊嘟假嘟，这也太快了吧！',
  '小小迷阵，拿捏得死死的~',
  '主打一个丝滑，根本拦不住！',
  '这波操作，纯纯降维打击~',
  '泰裤辣！一眼看穿全场！',
  '什么实力不用我多说了吧~',
  '今天的你，强得有点离谱！',
  '建议直接保送最强脑力~',
  '脑子：已就绪！手：过关了！',
  '我宣布，这关被你秒了！',
  '绝绝子，丝滑得像果冻！',
  '这手速，简直开了倍速吧！',
  '已老实，求放过小萌宠~',
  '稳稳的幸福，稳稳的通关！',
  '遥遥领先！脑速拉满啦~',
  '优雅，实在是太优雅了！',
  '这就是传说中的神级直觉吗？',
  '别藏了，你其实就是侦探吧！',
  '全场最佳，实至名归~',
  '这波我给满分，不怕你骄傲！',
  '一通操作猛如虎，秒速过关！',
  '摸鱼顺手破个案，爽翻了~',
  '大脑按摩成功，极度舒适！',
  '今天也是被自己聪明到的一天~',
  '猫猫们连夜打包行李认输了！',
  '你的眼睛是自带透视挂吗？',
  '根本难不倒你，下关安排！',
  '太解压了，再来亿关！',
  '逻辑鬼才，名不虚传~',
  '轻轻松松，有手就行（才怪）！',
  '这波连胜气势直接拉满！',
  '好家伙，一秒都不带犹豫的~',
  '聪明的脑袋瓜闪闪发光！',
  '实力摆在这，想输都难~',
  '通关如喝水，丝滑到飞起！',
  '这关太简单？下关让你见识下！',
  '萌宠全员起立为你鼓掌！',
  '状态火热，手感滚烫~',
  '简直是人间清醒逻辑大师！',
  '又赢一局，快乐加倍！',
  '这波推理我愿称之为艺术~',
  '好运和实力今天全站你这边！',
];

/**
 * 智能挑选下一条语录（结算弹窗初始弹出 & 点击大萌宠轮播共用）
 * - 60% 概率从当前萌宠专属语录池抽，40% 概率从共享热梗池抽；
 * - 严格避免与上一条重复。
 */
export function pickNextVictoryQuote(petId: string, prevQuote?: string): string {
  const own = PET_VICTORY_QUOTES[petId] || ['又被你一眼识破啦~'];
  const useOwn = Math.random() < 0.6;
  const primaryPool = useOwn ? own : SHARED_VICTORY_QUOTES;
  const fallbackPool = useOwn ? SHARED_VICTORY_QUOTES : own;

  const candidates = primaryPool.filter((q) => q !== prevQuote);
  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  const fb = fallbackPool.filter((q) => q !== prevQuote);
  return fb.length > 0 ? fb[Math.floor(Math.random() * fb.length)] : own[0];
}

/** 兼容旧函数名 */
export function pickVictoryPetQuote(petId: string): string {
  return pickNextVictoryQuote(petId);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * 绘制绝不遮挡「获得胜利」横幅的软萌短台词气泡
 * @param cx 气泡中心 X
 * @param bottomY 气泡尖角指向的期望 Y（萌宠头顶上方）
 * @param text 台词内容
 * @param popProgress 0~1 入场弹性进度
 * @param minTopY 顶部防遮挡安全线（传入「获得胜利」红条底边 Y + 8px，气泡顶部绝不会越过该线！）
 */
export function drawVictoryPetSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  text: string,
  popProgress: number = 1,
  minTopY?: number
): void {
  if (!text) return;
  const t = Math.max(0, Math.min(1, popProgress));
  const scale = t < 0.7 ? (t / 0.7) * 1.06 : 1.06 - ((t - 0.7) / 0.3) * 0.06;

  ctx.save();
  ctx.font = `700 12.5px ${FONT_FAMILY}`;
  const textW = Math.min(238, ctx.measureText(text).width);
  const padX = 14;
  const pillW = textW + padX * 2;
  const pillH = 28;
  const triH = 6;

  // 防遮挡安全线钳制：确保气泡顶部永远在「获得胜利」横幅底边下方至少 8px！
  let safeBottomY = bottomY;
  if (typeof minTopY === 'number') {
    const minBottomY = minTopY + pillH + triH;
    if (safeBottomY < minBottomY) {
      safeBottomY = minBottomY;
    }
  }

  ctx.translate(cx, safeBottomY);
  ctx.scale(scale, scale);

  const left = -pillW / 2;
  const top = -triH - pillH;

  ctx.shadowColor = 'rgba(15, 23, 42, 0.10)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#fffdf7';
  roundRectPath(ctx, left, top, pillW, pillH, pillH / 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.moveTo(-6, top + pillH - 1);
  ctx.lineTo(6, top + pillH - 1);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 1.3;
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.48)';
  roundRectPath(ctx, left, top, pillW, pillH, pillH / 2);
  ctx.stroke();

  ctx.fillStyle = '#7c2d12';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, top + pillH / 2 + 0.5, pillW - padX * 1.3);

  ctx.restore();
}
