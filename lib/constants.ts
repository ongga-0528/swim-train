// ============================================================
// 科学化游泳训练处方生成器 — 常量定义
// ============================================================
import type { HeartRateZone } from './types';

// ---------- 心率区间 ----------
// 注意：bpm 基于 (220 - age) 公式计算，这里给出百分比范围
export const HEART_RATE_ZONES: Omit<HeartRateZone, 'bpmRange'>[] = [
  {
    zone: 'EN-1',
    percentRange: '60-75%',
    rpeRange: [11, 13],
  },
  {
    zone: 'EN-2',
    percentRange: '75-85%',
    rpeRange: [14, 16],
  },
  {
    zone: 'EN-3',
    percentRange: '85-95%',
    rpeRange: [17, 20],
  },
  {
    zone: 'SP-1',
    percentRange: '92-100%',
    rpeRange: [17, 20],
  },
  {
    zone: 'SP-2',
    percentRange: '—',
    rpeRange: null,
    note: '心率无效，以计时为准',
  },
  {
    zone: 'SP-3',
    percentRange: '—',
    rpeRange: null,
    note: '心率无效，以计时为准',
  },
];

// 心率百分比映射（用于计算 bpm）
// 依据：USA Swimming 训练区标准 + 2025 Frontiers 运动科学文献
export const ZONE_PERCENT_RANGES: Record<string, [number, number]> = {
  'EN-1': [0.60, 0.75],
  'EN-2': [0.75, 0.85],
  'EN-3': [0.85, 0.95],
  'SP-1': [0.92, 1.00],
};

// ---------- 200混分段比例 ----------
// 依据：Lochte/Hosszú 世界纪录分析 + 锦标赛数据
// Age-Group 标准：Fly ~21.5% / Back ~25% / Breast ~29.5% / Free ~24%
export const IM_PROPORTIONS = {
  butterfly: 0.215, // 21.5%
  backstroke: 0.250, // 25.0%
  breaststroke: 0.295, // 29.5%
  freestyle: 0.240, // 24.0%
};

// ---------- 有氧区配速偏移系数（相对于 T-30 阈值配速）----------
// 依据：Maglischo Swimming Fastest + 2025 文献验证
// EN-2 = 阈值配速（基准）
// EN-1 = 阈值 + 5s/100m ≈ 阈值 × 1.06
// EN-3 = 阈值 - 2s/100m ≈ 阈值 × 0.974
export const AEROBIC_PACE_FACTORS: Record<string, number> = {
  'EN-1': 1.064,
  'EN-2': 1.000,
  'EN-3': 0.974,
};

// ---------- 速度区配速偏移系数（相对于 50m/100m PB）----------
export const SPEED_PACE_FACTORS: Record<string, number> = {
  'SP-1': 1.05, // 耐乳酸
  'SP-2': 1.02, // 乳酸峰值
  'SP-3': 0.98, // 极速
};

// ---------- 泳姿中文名映射 ----------
export const STROKE_LABELS: Record<string, string> = {
  '自由泳': '自',
  '仰泳': '仰',
  '蛙泳': '蛙',
  '蝶泳': '蝶',
};

// ---------- 训练距离显示标签 ----------
export const DISTANCE_LABELS: Record<number, string> = {
  25: '25m',
  50: '50m',
  100: '100m',
  200: '200m',
  400: '400m',
  800: '800m',
  1500: '1500m',
};

// ---------- 短板→训练处方映射 ----------
export interface ShortcutPreset {
  problem: string;
  mainSet: {
    distance: number;
    reps: number;
    zone: 'EN-1' | 'EN-2' | 'EN-3' | 'SP-1' | 'SP-2' | 'SP-3';
    description: string;
  };
}

export const SHORTCUT_PRESETS: ShortcutPreset[] = [
  {
    problem: '200米后半程能力不足',
    mainSet: { distance: 100, reps: 20, zone: 'EN-2', description: '包干时间逐步缩短' },
  },
  {
    problem: '速度不够',
    mainSet: { distance: 50, reps: 8, zone: 'SP-1', description: '充分休息，保证质量' },
  },
  {
    problem: '出发/转身慢',
    mainSet: { distance: 25, reps: 12, zone: 'SP-3', description: '专注出发+出水动作' },
  },
  {
    problem: '配速不稳',
    mainSet: { distance: 200, reps: 10, zone: 'EN-1', description: '±2秒控制，练配速感' },
  },
  {
    problem: '蛙泳弱项',
    mainSet: { distance: 50, reps: 16, zone: 'EN-2', description: '蛙泳技术+耐力' },
  },
  {
    problem: '仰泳弱项',
    mainSet: { distance: 50, reps: 16, zone: 'EN-2', description: '仰泳技术+耐力' },
  },
  {
    problem: '蝶泳弱项',
    mainSet: { distance: 50, reps: 12, zone: 'EN-2', description: '蝶泳技术+耐力' },
  },
  {
    problem: '心肺耐力不足',
    mainSet: { distance: 400, reps: 5, zone: 'EN-1', description: 'EN-1→EN-2 递进' },
  },
  {
    problem: '冲刺能力弱',
    mainSet: { distance: 25, reps: 6, zone: 'SP-3', description: '全力冲刺' },
  },
  {
    problem: '自由泳配速技术差',
    mainSet: { distance: 100, reps: 15, zone: 'EN-2', description: '配速控制+技术纠正' },
  },
];

// ---------- 默认热身/放松 ----------
export const DEFAULT_WARMUP = { distance: 400, stroke: '自由泳' as const };
export const DEFAULT_COOLDOWN = { distance: 200, stroke: '自由泳' as const };

// ---------- 最大心率估算 ----------
export function estimateMaxHR(age: number): number {
  return 220 - age;
}
