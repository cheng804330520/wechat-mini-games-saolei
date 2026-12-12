/**
 * 《猫猫藏哪啦》7步互动式新手引导状态机（零废话、手把手实操版）
 * -----------------------------------------------------------------
 * 借鉴竞品极丝滑的“边玩边学”节奏：
 *   - 首次进游戏（isFirstTimeUser && completedLevels === 0）直接进入 4×4 互动教学盘；
 *   - 步骤 1：单格粉区，小手双击涟漪 -> 「连点两下，把萌宠放到格子里」
 *   - 步骤 2：规则①「一种颜色只准放一只萌宠」+ 底部【明白了】按钮
 *   - 步骤 3：规则②「萌宠四周不能有另一只萌宠」-> 高亮周围 4 格，玩家亲手点击标 ×
 *   - 步骤 4：规则③「萌宠不能在同一行或同一列出现」-> 高亮同行同列剩余格，玩家亲手标 ×
 *   - 步骤 5：唯余锁定 -> 红区只剩最后 1 格，小手引导「连点两下放萌宠吧」
 *   - 步骤 6：放手独立完成最后 2 只 -> 「最后两只萌宠藏哪了，你找到了吗？」（底部附免费引导提示）
 *   - 步骤 7：无缝进入第 1 关，预放 1 只萌宠，小手示范「按住划动格子，快速排除四周位置」
 */

export type TutorialStepId =
  | 'STEP1_DOUBLE_TAP_SINGLE'
  | 'STEP2_COLOR_RULE_ACK'
  | 'STEP3_TAP_NEIGHBORS'
  | 'STEP4_TAP_ROW_COL'
  | 'STEP5_DOUBLE_TAP_LAST_RED'
  | 'STEP6_FREE_FINISH_TWO'
  | 'STEP7_SWIPE_CROSS_DEMO'
  | 'DONE';

export interface CellCoord {
  r: number;
  c: number;
}

export interface TutorialStepConfig {
  id: TutorialStepId;
  /** 顶部气泡文案（支持 **关键词** 高亮为醒目橙红色） */
  topBannerText: string;
  /** 棋盘中间/下方辅助短提示（可选） */
  subTipText?: string;
  /** 是否显示底部【明白了】确认按钮 */
  showAckButton?: boolean;
  /** 允许玩家操作的受限格子（空数组表示不限制，如 STEP6） */
  allowedCells: CellCoord[];
  /** 需要呼吸发光高亮的格子 */
  highlightCells: CellCoord[];
  /** 小手动画类型 */
  handAnim?: {
    type: 'double_tap' | 'swipe_path';
    path: CellCoord[];
  };
  /** 允许的手势类型 */
  expectedAction: 'double_tap' | 'ack' | 'mark_x' | 'free_solve' | 'swipe_x';
}

/**
 * 教学专用 4×4 唯一解棋盘（与竞品同款直观布局）
 * 区域 ID：0=橙黄, 1=樱花粉(单格!), 2=草莓红, 3=抹茶绿
 * 唯一解：
 *   - 樱花粉(1): (0, 1)
 *   - 草莓红(2): (3, 2)
 *   - 橙黄(0):   (2, 0)
 *   - 抹茶绿(3): (1, 3)
 */
export const TUTORIAL_4X4_REGIONS: number[][] = [
  [0, 1, 3, 3],
  [0, 3, 3, 3],
  [0, 2, 3, 3],
  [0, 2, 2, 3],
];

export const TUTORIAL_4X4_SOLUTION: CellCoord[] = [
  { r: 0, c: 1 }, // 樱花粉（步骤 1）
  { r: 3, c: 2 }, // 草莓红（步骤 5）
  { r: 2, c: 0 }, // 橙黄（步骤 6）
  { r: 1, c: 3 }, // 抹茶绿（步骤 6）
];

export const TUTORIAL_STEPS: Record<Exclude<TutorialStepId, 'DONE'>, TutorialStepConfig> = {
  STEP1_DOUBLE_TAP_SINGLE: {
    id: 'STEP1_DOUBLE_TAP_SINGLE',
    topBannerText: '**连点两下**，把萌宠放到格子里',
    subTipText: '单击标 × 排除 · 双击放萌宠',
    allowedCells: [{ r: 0, c: 1 }],
    highlightCells: [{ r: 0, c: 1 }],
    handAnim: { type: 'double_tap', path: [{ r: 0, c: 1 }] },
    expectedAction: 'double_tap',
  },
  STEP2_COLOR_RULE_ACK: {
    id: 'STEP2_COLOR_RULE_ACK',
    topBannerText: '一种**颜色**只准放一只萌宠',
    showAckButton: true,
    allowedCells: [],
    highlightCells: [{ r: 0, c: 1 }],
    expectedAction: 'ack',
  },
  STEP3_TAP_NEIGHBORS: {
    id: 'STEP3_TAP_NEIGHBORS',
    topBannerText: '萌宠**四周**与**同行同列**都不能再藏萌宠',
    subTipText: '单击标 × 排除任意 2 格试试',
    allowedCells: [
      { r: 0, c: 0 },
      { r: 0, c: 2 },
      { r: 1, c: 0 },
      { r: 1, c: 1 },
      { r: 1, c: 2 },
    ],
    highlightCells: [
      { r: 0, c: 0 },
      { r: 0, c: 2 },
      { r: 1, c: 0 },
      { r: 1, c: 1 },
      { r: 1, c: 2 },
    ],
    expectedAction: 'mark_x',
  },
  STEP4_TAP_ROW_COL: {
    id: 'STEP4_TAP_ROW_COL',
    topBannerText: '萌宠不能在**同一行或同一列**出现',
    subTipText: '继续点击同排同列空格排除',
    allowedCells: [
      { r: 0, c: 3 },
      { r: 2, c: 1 },
      { r: 3, c: 1 },
    ],
    highlightCells: [
      { r: 0, c: 3 },
      { r: 2, c: 1 },
      { r: 3, c: 1 },
    ],
    expectedAction: 'mark_x',
  },
  STEP5_DOUBLE_TAP_LAST_RED: {
    id: 'STEP5_DOUBLE_TAP_LAST_RED',
    topBannerText: '只剩最后 1 格==蓝色==了，**连点两下**放萌宠！',
    allowedCells: [{ r: 3, c: 2 }],
    highlightCells: [{ r: 3, c: 2 }],
    handAnim: { type: 'double_tap', path: [{ r: 3, c: 2 }] },
    expectedAction: 'double_tap',
  },
  STEP6_FREE_FINISH_TWO: {
    id: 'STEP6_FREE_FINISH_TWO',
    topBannerText: '最后 1 只萌宠藏哪了，**连点两下**找到它！',
    subTipText: '单击标 × 排除 · 双击放萌宠',
    allowedCells: [],
    highlightCells: [],
    expectedAction: 'free_solve',
  },
  STEP7_SWIPE_CROSS_DEMO: {
    id: 'STEP7_SWIPE_CROSS_DEMO',
    topBannerText: '萌宠四周不能有萌宠 · **划动格子**快速排除',
    subTipText: '按住手指连续划过四周空格试试！',
    // 在第 1 关首步触发：具体格子由当前第 1 关已翻出的首只萌宠周围 8 格动态传入
    allowedCells: [],
    highlightCells: [],
    handAnim: { type: 'swipe_path', path: [] },
    expectedAction: 'swipe_x',
  },
};

export function isCellInList(r: number, c: number, list: CellCoord[]): boolean {
  return list.some((p) => p.r === r && p.c === c);
}

/**
 * 检查步骤 3 / 步骤 4 中要求标 × 的目标格是否已全部标完
 */
export function areAllTargetsCrossed(
  targets: CellCoord[],
  isCrossed: (r: number, c: number) => boolean
): boolean {
  return targets.every((p) => isCrossed(p.r, p.c));
}
