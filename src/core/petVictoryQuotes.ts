/**
 * 猫猫藏哪啦 v1.3.0 — 全部 48 只萌宠专属通关短台词 + 软萌气泡渲染器
 *
 * 零额外美术体积、零 Emoji 缺字风险、全端手写圆角兼容。
 */

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

export const PET_VICTORY_QUOTES: Record<string, string[]> = {
  cat: ['又被你一眼识破啦~', '藏得这么好都被找到！'],
  cow_cat: ['本猫界哈士奇认输了！', '下次藏得更刁钻一点~'],
  british_blue: ['优雅过关，赏你摸摸头', '不愧是我看中的铲屎官'],
  calico: ['三花好运加持，稳稳过！', '这么快？奖励你小鱼干~'],
  ragdoll: ['被你找到啦，好开心呀~', '这波推理颜值和实力并存！'],
  lucky_cat: ['招财金猫认证，好运爆棚！', '财运和脑力一起拉满啦~'],
  scottish_fold: ['扁脸加菲宣布：躺赢通关！', '脑子转得比我吃面还快~'],
  american_shorthair: ['美短大队长给你点赞！', '这关丝滑得像踩奶一样~'],
  siamese: ['挖煤小暹罗服气啦~', '你的逻辑比我还黑亮！'],
  shiba: ['阿柴表示：太厉害汪！', '本柴已经摇成螺旋桨啦~'],
  husky: ['嗷呜！居然没难倒你！', '二哈的智商甘拜下风~'],
  corgi: ['小短腿为你疯狂打Call！', '这波操作圆润又丝滑~'],
  golden: ['大金毛送你一个暖暖抱抱！', '聪明又温柔，满分通关~'],
  samoyed: ['微笑天使为你开心转圈！', '每一步都像雪球一样干净~'],
  border_collie: ['学霸边牧认证：逻辑满分！', '这推理速度可以毕业啦~'],
  french_bulldog: ['法斗点点头：确实有点东西', '淡定通关，气场拉满~'],
  malamute: ['大毛球为你欢呼汪！', '稳稳拿下，毫不费力~'],
  pomeranian: ['小棉花糖为你鼓掌啦~', '又快又准，超可爱的过关！'],
  bear: ['憨憨小熊给你比个心~', '蜂蜜都没这波通关甜！'],
  bunny: ['奶糖兔兔蹦起来庆祝啦！', '竖起长耳朵听你赢啦~'],
  panda: ['国宝滚滚认证：天才脑瓜！', '本 SP 宣布你今天最聪明！'],
  red_panda: ['小浣熊举起小爪子投降~', '被你轻松拿捏啦！'],
  fox: ['小狐狸的迷阵都被你看穿了', '机灵鬼非你莫属~'],
  koala: ['刚睡醒你就通关啦？好快！', '抱紧桉树为你点赞~'],
  raccoon: ['干脆面大侠佩服佩服！', '这波推理干脆利落~'],
  deer: ['林间小鹿为你送来好运~', '温柔又聪明的通关！'],
  hedgehog: ['小刺猬收起刺刺给你抱抱~', '一点没扎手，完美过关！'],
  hamster: ['小仓鼠塞满瓜子为你加油！', '腮帮子都鼓起来为你开心~'],
  capybara: ['卡皮巴拉表示：稳得很~', '情绪稳定，轻松通关！'],
  alpaca: ['草泥马嚼着草给你点赞~', '这关走得太顺啦！'],
  pig: ['小猪猪哼哼着庆祝通关！', '快乐加倍，好运连连~'],
  sheep: ['软绵绵小羊为你打Call~', '思路清晰得像白云一样！'],
  chick: ['叽叽！你简直太聪明啦！', '小小鸡为你拍拍翅膀~'],
  duck: ['嘎嘎嘎，这关轻松拿捏！', '小黄鸭水上漂过关~'],
  frog: ['呱！一眼看穿太厉害啦！', '青蛙王子给你鼓掌~'],
  owl: ['夜猫子博士认证：满分推理！', '火眼金睛一找一个准~'],
  otter: ['小水獭牵着小手为你欢呼！', '这波逻辑丝滑顺水~'],
  seal: ['白海豹拍拍肚皮庆祝通关！', '圆滚滚的好运送给你~'],
  penguin: ['小企鹅摇摇摆摆来祝贺！', '冷静推理，一击必中~'],
  dolphin: ['海豚跃出水面为你喝彩！', '聪明宝宝和聪明玩家绝配~'],
  whale: ['小蓝鲸喷出幸运水花啦~', '大气稳重，轻松通关！'],
  octopus: ['八条触手同时给你点赞！', '这关被你安排得明明白白~'],
  pufferfish: ['小河豚气鼓鼓：又被找到了！', '胖嘟嘟地祝你连胜不停~'],
  turtle: ['元气小螃蟹横着走来贺喜！', '夹住好运，下关继续赢！'],
  beluga: ['粉嫩小水母发光为你庆祝~', '果冻一样丝滑的通关！'],
  dino: ['小恐龙嗷呜一声：太强啦！', '史前级智慧认证~'],
  unicorn: ['星梦独角兽降下闪耀星光！', '本 SP 认证：完美通关！'],
  loong: ['小金龙腾云送福，大吉大利！', '龙年智商拉满，所向披靡！'],
};

export function pickVictoryPetQuote(petId: string): string {
  const list = PET_VICTORY_QUOTES[petId];
  if (!list || list.length === 0) return '又被你一眼识破啦~';
  return list[Math.floor(Math.random() * list.length)];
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
 * 在通关弹窗萌宠头顶绘制软萌短台词气泡
 * @param cx 气泡中心 X（一般与萌宠中心对齐）
 * @param bottomY 气泡底部尖角指向的 Y 坐标（放在萌宠头顶上方 6~10px 处）
 * @param text 台词文本
 * @param popProgress 0~1 入场弹性进度（可直接传 1）
 */
export function drawVictoryPetSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  text: string,
  popProgress: number = 1
): void {
  if (!text) return;
  const t = Math.max(0, Math.min(1, popProgress));
  const scale = t < 0.7 ? (t / 0.7) * 1.06 : 1.06 - ((t - 0.7) / 0.3) * 0.06;

  ctx.save();
  ctx.font = `700 12.5px ${FONT_FAMILY}`;
  const textW = Math.min(230, ctx.measureText(text).width);
  const padX = 13;
  const pillW = textW + padX * 2;
  const pillH = 28;
  const triH = 6;

  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);

  const left = -pillW / 2;
  const top = -triH - pillH;

  // 柔和阴影 + 暖白气泡底
  ctx.shadowColor = 'rgba(15, 23, 42, 0.10)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#fffdf7';
  roundRectPath(ctx, left, top, pillW, pillH, pillH / 2);
  ctx.fill();

  // 底部指向萌宠的小三角
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.moveTo(-6, top + pillH - 1);
  ctx.lineTo(6, top + pillH - 1);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  // 暖杏金细边
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
  roundRectPath(ctx, left, top, pillW, pillH, pillH / 2);
  ctx.stroke();

  // 清晰暖深棕文字
  ctx.fillStyle = '#7c2d12';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, top + pillH / 2 + 0.5, pillW - padX * 1.4);

  ctx.restore();
}
