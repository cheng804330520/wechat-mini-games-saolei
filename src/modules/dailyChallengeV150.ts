/**
 * Daily Challenge v1.5.0 Drop-in Module
 * - 60s countdown + 30s rewarded video extend (adunit-7f7ff56d8e700b55)
 * - +150 base coins, 2x (+300) video reward (NO 10x)
 * - Once per day clear state ("已挑战") & check-in state helper ("已签到")
 * - Cumulative days milestones (3d / 7d / 15d)
 * - Deterministic fake global leaderboard with time-based rank decay (zero backend, zero new images)
 * - Strictly compliant: NO ctx.roundRect(), NO Canvas Emoji, NO leading '/'.
 */

export const DAILY_CHALLENGE_CONFIG = {
  TIME_LIMIT_SEC: 60,
  AD_EXTEND_SEC: 30,
  BASE_REWARD_COINS: 150,
  DOUBLE_REWARD_COINS: 300,
  REWARDED_AD_UNIT: 'adunit-7f7ff56d8e700b55',
  MILESTONES: [
    { days: 3, rewardType: 'coins' as const, coins: 300, label: '累计3天 +300币' },
    { days: 7, rewardType: 'pet_sr' as const, coinsFallback: 600, label: '累计7天送SR萌宠' },
    { days: 15, rewardType: 'pet_ssr' as const, coinsFallback: 1200, label: '累计15天送SSR萌宠' },
  ],
};

const STORAGE_KEY = 'maomao_daily_v150_state';

export interface DailyChallengeState {
  clearedDate: string;          // YYYY-MM-DD
  clearSeconds: number;
  clearTimestamp: number;
  totalClearedDays: number;
  claimedMilestoneDays: number[];
}

export interface LeaderboardRow {
  rank: number;
  nickname: string;
  petId: string;
  seconds: number;
  isPlayer: boolean;
}

const NICKNAME_POOL = [
  '橘猫不吃鱼', '布偶铲屎官', '摸鱼小能手', '晚安打工人', '酥脆小饼干',
  '草莓奶昔控', '熬夜冠军', '可乐加冰', '芝士焗红薯', '今天不加班',
  '奶牛猫大王', '糯米糍团子', '晴天小猪', '焦糖玛奇朵', '快乐水续命',
  '咸鱼翻个身', '芋泥波波', '小熊软糖', '午后红茶', '云朵棉花糖',
  '暴躁小浣熊', '温柔的晚风', '半糖去冰', '干饭第一名', '早睡失败',
  '柴犬笑哈哈', '水蜜桃味', '星河滚烫', '懒羊羊本人', '火锅配冰粉',
  '卡皮巴拉躺', '抹茶千层', '发呆爱好者', '小狗勾贴贴', '周末去哪玩',
  '冰美式续命', '荔枝气泡水', '芝士就是力量', '猫爪印记', '软萌小团子',
  '烤冷面加蛋', '月亮不睡', '奶油泡芙', '追剧小达人', '快乐小狗',
  '薄荷巧克力', '橘子汽水', '睡到自然醒', '小猫钓鱼', '海盐奥利奥',
  '烤红薯真香', '樱花落满地', '甜筒第二支', '珍珠奶茶', '蛋挞刚出炉',
  '青提啵啵', '小确幸日常', '暖阳微风', '可颂面包', '豆乳盒子',
];

const PET_ID_POOL = [
  'orange_cat', 'cow_cat', 'ragdoll', 'siamese', 'british_shorthair',
  'garfield', 'calico', 'black_cat', 'husky', 'corgi', 'shiba',
  'capybara', 'panda', 'red_panda', 'bunny', 'hamster',
];

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readStorage(): DailyChallengeState {
  const fallback: DailyChallengeState = {
    clearedDate: '',
    clearSeconds: 0,
    clearTimestamp: 0,
    totalClearedDays: 0,
    claimedMilestoneDays: [],
  };
  try {
    const raw =
      typeof (globalThis as any).wx !== 'undefined' && (globalThis as any).wx.getStorageSync
        ? (globalThis as any).wx.getStorageSync(STORAGE_KEY)
        : typeof localStorage !== 'undefined'
        ? localStorage.getItem(STORAGE_KEY)
        : '';
    if (!raw) return fallback;
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function writeStorage(state: DailyChallengeState): void {
  try {
    const str = JSON.stringify(state);
    if (typeof (globalThis as any).wx !== 'undefined' && (globalThis as any).wx.setStorageSync) {
      (globalThis as any).wx.setStorageSync(STORAGE_KEY, str);
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, str);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function getDailyChallengeState(): DailyChallengeState {
  return readStorage();
}

export function isDailyChallengeClearedToday(): boolean {
  return readStorage().clearedDate === getTodayDateKey();
}

export function recordDailyChallengeClear(clearSeconds: number): DailyChallengeState {
  const today = getTodayDateKey();
  const prev = readStorage();
  if (prev.clearedDate === today) {
    return prev; // Already cleared today
  }
  const next: DailyChallengeState = {
    ...prev,
    clearedDate: today,
    clearSeconds: Math.max(1, Math.round(clearSeconds)),
    clearTimestamp: Date.now(),
    totalClearedDays: prev.totalClearedDays + 1,
  };
  writeStorage(next);
  return next;
}

export function claimDailyMilestoneIfEligible(): (typeof DAILY_CHALLENGE_CONFIG.MILESTONES)[number] | null {
  const st = readStorage();
  for (const m of DAILY_CHALLENGE_CONFIG.MILESTONES) {
    if (st.totalClearedDays >= m.days && !st.claimedMilestoneDays.includes(m.days)) {
      st.claimedMilestoneDays = [...st.claimedMilestoneDays, m.days];
      writeStorage(st);
      return m;
    }
  }
  return null;
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function buildDailyLeaderboardView(
  clearSeconds: number,
  clearTimestamp: number,
  dateKey = getTodayDateKey(),
  nowMs = Date.now()
): { playerRank: number; rows: LeaderboardRow[] } {
  const sec = Math.max(1, Math.round(clearSeconds));
  const seed = hashStr(`${dateKey}_${sec}`);

  let minR = 682;
  let maxR = 890;
  if (sec < 25) {
    minR = 18;
    maxR = 95;
  } else if (sec <= 40) {
    minR = 120;
    maxR = 360;
  } else if (sec <= 55) {
    minR = 365;
    maxR = 680;
  }

  const baseRank = minR + (seed % (maxR - minR + 1));

  // Every 40 minutes elapsed, rank deterministically drops 1..3 (max 28 per day)
  const elapsedSlots = Math.max(0, Math.floor((nowMs - clearTimestamp) / (40 * 60 * 1000)));
  let totalDrop = 0;
  for (let i = 1; i <= elapsedSlots; i++) {
    totalDrop += 1 + (hashStr(`${dateKey}_drop_${i}`) % 3);
    if (totalDrop >= 28) {
      totalDrop = 28;
      break;
    }
  }
  const playerRank = baseRank + totalDrop;

  const makeNpc = (rank: number, seconds: number): LeaderboardRow => {
    const h = hashStr(`${dateKey}_npc_${rank}`);
    return {
      rank,
      nickname: NICKNAME_POOL[h % NICKNAME_POOL.length],
      petId: PET_ID_POOL[(h >>> 8) % PET_ID_POOL.length],
      seconds,
      isPlayer: false,
    };
  };

  // Strictly monotonic times around player: rank-2 <= rank-1 <= player < rank+1 < rank+2
  const rM1 = Math.max(1, playerRank - 1);
  const rM2 = Math.max(1, playerRank - 2);
  const rP1 = playerRank + 1;
  const rP2 = playerRank + 2;

  const hM1 = hashStr(`${dateKey}_npc_${rM1}`);
  const hM2 = hashStr(`${dateKey}_npc_${rM2}`);
  const hP1 = hashStr(`${dateKey}_npc_${rP1}`);
  const hP2 = hashStr(`${dateKey}_npc_${rP2}`);

  const secM1 = Math.max(1, sec - (1 + (hM1 % 2)));
  const secM2 = Math.max(1, secM1 - (1 + (hM2 % 2)));
  const secP1 = sec + 1 + (hP1 % 2);
  const secP2 = secP1 + 1 + (hP2 % 2);

  const rows: LeaderboardRow[] = [
    makeNpc(rM2, secM2),
    makeNpc(rM1, secM1),
    {
      rank: playerRank,
      nickname: '我',
      petId: 'orange_cat',
      seconds: sec,
      isPlayer: true,
    },
    makeNpc(rP1, secP1),
    makeNpc(rP2, secP2),
  ];

  return { playerRank, rows };
}

/** Manual rounded rectangle path (strictly NO ctx.roundRect). */
function traceRoundedRect(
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
 * Pure Canvas 2D renderer for the 5-row Daily Challenge Leaderboard card.
 * Pass `getPetAvatar` callback to draw existing 48-pet sprites (0 extra assets).
 */
export function drawDailyLeaderboardCard(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  rows: LeaderboardRow[],
  getPetAvatar?: (petId: string) => HTMLImageElement | null
): void {
  ctx.save();
  traceRoundedRect(ctx, box.x, box.y, box.w, box.h, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 180, 120, 0.45)';
  ctx.stroke();

  const headerH = 34;
  ctx.fillStyle = '#5A3E2B';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('今日全服同题实时榜', box.x + box.w / 2, box.y + headerH / 2 + 2);

  const rowH = (box.h - headerH - 12) / rows.length;
  rows.forEach((row, idx) => {
    const ry = box.y + headerH + idx * rowH;
    if (row.isPlayer) {
      traceRoundedRect(ctx, box.x + 8, ry + 2, box.w - 16, rowH - 4, 10);
      ctx.fillStyle = 'rgba(255, 232, 198, 0.95)';
      ctx.fill();
    }

    const cy = ry + rowH / 2;
    // Rank
    ctx.fillStyle = row.isPlayer ? '#D95D24' : '#7A6855';
    ctx.font = row.isPlayer ? 'bold 13px sans-serif' : '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`#${row.rank}`, box.x + 16, cy);

    // Avatar circle
    const avX = box.x + 74;
    const avR = Math.min(13, rowH * 0.36);
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX, cy, avR, 0, Math.PI * 2);
    ctx.clip();
    const img = getPetAvatar ? getPetAvatar(row.petId) : null;
    if (img && img.width > 0) {
      ctx.drawImage(img, avX - avR, cy - avR, avR * 2, avR * 2);
    } else {
      ctx.fillStyle = row.isPlayer ? '#FFB36B' : '#E6D8C8';
      ctx.fillRect(avX - avR, cy - avR, avR * 2, avR * 2);
    }
    ctx.restore();

    // Nickname
    ctx.fillStyle = row.isPlayer ? '#3D2618' : '#5E4E42';
    ctx.font = row.isPlayer ? 'bold 13px sans-serif' : '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row.nickname, avX + avR + 10, cy);

    // Time
    ctx.fillStyle = row.isPlayer ? '#D95D24' : '#8C7A6B';
    ctx.textAlign = 'right';
    ctx.fillText(`${row.seconds}秒`, box.x + box.w - 16, cy);
  });

  ctx.restore();
}
