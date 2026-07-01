// ============================================================
// 科学化游泳训练处方生成器 — 核心配速计算引擎
// ============================================================
import type {
  Athlete,
  PaceRow,
  IMPaceBreakdown,
  HeartRateZone,
  TrainingZone,
  Distance,
  Stroke,
  GoalReverseInput,
  GoalReverseResult,
} from './types';
import { timeToSeconds, secondsToTime, secondsToPacePer100, pacePer100ToTime } from './utils';
import {
  AEROBIC_PACE_FACTORS,
  SPEED_PACE_FACTORS,
  IM_PROPORTIONS,
  HEART_RATE_ZONES,
  ZONE_PERCENT_RANGES,
  estimateMaxHR,
} from './constants';

// ============================================================
// 1. 估算 T-30 阈值配速（/100m）
// ============================================================

/**
 * 从运动员的有氧成绩估算 T-30 配速
 * 优先使用 T-30 实测值，否则用自400或自200反推
 */
export function estimateT30Pace(athlete: Athlete): number | null {
  // 优先使用实测 T-30
  if (athlete.t30Pace) {
    return timeToSeconds(athlete.t30Pace);
  }

  // 其次用 自400 估算（最可靠）
  if (athlete.free400) {
    const sec400 = timeToSeconds(athlete.free400);
    // T-30 配速 ≈ 自400 每100m平均 × 1.02（略慢于400比赛配速）
    return (sec400 / 400) * 100 * 1.02;
  }

  // 再用 自200 + 自800 联合估算
  if (athlete.free200 && athlete.free800) {
    const pace200 = timeToSeconds(athlete.free200) / 200 * 100;
    const pace800 = timeToSeconds(athlete.free800) / 800 * 100;
    // T-30 配速介于 200配速 和 800配速 之间
    return pace200 * 0.6 + pace800 * 0.4;
  }

  // 暂无有效数据
  return null;
}

// ============================================================
// 2. 距离疲劳因子（非线性的 per-50 配速衰减）
// ============================================================

/**
 * 游泳距离疲劳因子
 * 基于对数模型：每加倍距离，per-50 配速下降约 1.56%
 * factor = 1 + 0.0156 × log₂(distance/50)
 */
function distanceFatigueFactor(distance: Distance): number {
  if (distance <= 50) return 1.0;
  return 1 + 0.0156 * Math.log2(distance / 50);
}

// ============================================================
// 3. 生成有氧区配速表（EN-1/EN-2/EN-3）
// ============================================================

/**
 * 基于 T-30 配速生成有氧区配速表（含非线性距离衰减）
 */
export function generateAerobicPaceTable(t30PacePer100: number): PaceRow[] {
  const distances: Distance[] = [50, 100, 200, 400, 800, 1500];
  const basePer50 = t30PacePer100 / 2; // T-30 per 50m

  return distances.map((distance) => {
    const zones: Partial<Record<TrainingZone, string>> = {};
    const fatigue = distanceFatigueFactor(distance);

    for (const zone of ['EN-1', 'EN-2', 'EN-3'] as TrainingZone[]) {
      const zoneFactor = AEROBIC_PACE_FACTORS[zone];
      // 应用区间因子 + 距离疲劳因子
      const per50Pace = basePer50 * zoneFactor * fatigue;
      const totalSec = per50Pace * (distance / 50);
      zones[zone] = secondsToTime(totalSec);
    }

    return { distance, zones };
  });
}

// ============================================================
// 3. 生成速度区配速表（SP-1/SP-2/SP-3）
// ============================================================

/**
 * 基于泳姿 50m/100m PB 生成速度区配速表
 */
export function generateSpeedPaceTable(
  pb50: string | undefined,
  pb100: string | undefined
): PaceRow[] {
  const pace50 = pb50 ? timeToSeconds(pb50) : null;
  const pace100 = pb100 ? timeToSeconds(pb100) : null;

  // SP-x 只在短距离有效：25, 50, 100, 200
  const distances: Distance[] = [25, 50, 100, 200];

  return distances.map((distance) => {
    const zones: Partial<Record<TrainingZone, string>> = {};

    // 选择合适的基准配速
    const basePace = distance <= 50 ? pace50 : pace100 || pace50;
    if (!basePace) return { distance, zones };

    for (const zone of ['SP-1', 'SP-2', 'SP-3'] as TrainingZone[]) {
      const factor = SPEED_PACE_FACTORS[zone];
      // 对于SP区，使用PB配速换算
      const perUnitPace = basePace / (distance <= 50 ? 50 : 100);
      const totalSec = perUnitPace * distance * factor;
      zones[zone] = secondsToTime(totalSec);
    }

    return { distance, zones };
  });
}

// ============================================================
// 4. 生成完整四泳姿速度区表（含 P:100 / P:200）
// ============================================================

/**
 * 泳姿完整速度表：含 P:100/P:200 比赛配速 + SP-1/SP-2/SP-3
 */
export interface FullSpeedTableRow {
  distance: Distance;
  p100?: string;
  p200?: string;
  sp1?: string;
  sp2?: string;
  sp3?: string;
}

export function generateFullSpeedTable(
  pb50: string | undefined,
  pb100: string | undefined,
  pb200: string | undefined
): FullSpeedTableRow[] {
  const p50 = pb50 ? timeToSeconds(pb50) : null;
  const p100 = pb100 ? timeToSeconds(pb100) : null;
  const p200 = pb200 ? timeToSeconds(pb200) : null;

  const distances: Distance[] = [25, 50, 100, 200];

  return distances.map((distance) => {
    const row: FullSpeedTableRow = { distance };

    // P:100 - 100m比赛配速按距离展开
    if (p100 && distance <= 200) {
      row.p100 = secondsToTime((p100 / 100) * distance);
    }

    // P:200 - 200m比赛配速按距离展开
    if (p200 && distance <= 200) {
      row.p200 = secondsToTime((p200 / 200) * distance);
    }

    // SP-x 基于最近的PB
    const basePace = distance <= 50 ? p50 : p100 || p50;
    if (basePace) {
      const perUnit = basePace / (distance <= 50 ? 50 : 100);
      row.sp1 = secondsToTime(perUnit * distance * SPEED_PACE_FACTORS['SP-1']);
      row.sp2 = secondsToTime(perUnit * distance * SPEED_PACE_FACTORS['SP-2']);
      row.sp3 = secondsToTime(perUnit * distance * SPEED_PACE_FACTORS['SP-3']);
    }

    return row;
  });
}

// ============================================================
// 5. 200混比赛配速拆解
// ============================================================

export function calculateIMPace(im200Time: string | undefined): IMPaceBreakdown | null {
  if (!im200Time) return null;

  const totalSec = timeToSeconds(im200Time);
  const avgPer50 = totalSec / 4;

  const butterfly = totalSec * IM_PROPORTIONS.butterfly;
  const backstroke = totalSec * IM_PROPORTIONS.backstroke;
  const breaststroke = totalSec * IM_PROPORTIONS.breaststroke;
  const freestyle = totalSec * IM_PROPORTIONS.freestyle;

  // 有氧混估算/100m：基于200混pace偏移
  const pacePer100 = totalSec / 2; // 200m → 100m
  const aerobicEstimates: Partial<Record<TrainingZone, string>> = {};
  for (const zone of ['EN-1', 'EN-2', 'EN-3'] as TrainingZone[]) {
    const factor = AEROBIC_PACE_FACTORS[zone];
    aerobicEstimates[zone] = secondsToTime(pacePer100 * factor);
  }

  return {
    totalTime: im200Time,
    avgPer50: secondsToTime(avgPer50),
    segments: {
      butterfly: secondsToTime(butterfly),
      backstroke: secondsToTime(backstroke),
      breaststroke: secondsToTime(breaststroke),
      freestyle: secondsToTime(freestyle),
    },
    proportions: { ...IM_PROPORTIONS },
    aerobicEstimates,
  };
}

// ============================================================
// 6. 心率区间计算
// ============================================================

export function calculateHeartRateZones(age: number, customMaxHR?: number): HeartRateZone[] {
  const maxHR = customMaxHR || estimateMaxHR(age);

  return HEART_RATE_ZONES.map((base) => {
    const range = ZONE_PERCENT_RANGES[base.zone];
    const bpmRange: [number, number] | null = range
      ? [Math.round(maxHR * range[0]), Math.round(maxHR * range[1])]
      : null;

    return {
      ...base,
      bpmRange,
    };
  });
}

// ============================================================
// 7. 目标成绩反推
// ============================================================

/**
 * 输入目标成绩，反推所需训练配速
 */
export function reverseGoalPaces(input: GoalReverseInput, athlete: Athlete): GoalReverseResult | null {
  let targetPacePer100: number | null = null;
  let confidence: 'low' | 'medium' | 'high' = 'low';

  // 策略1: 用目标自400反推（中等置信度）
  if (input.targetFree400) {
    const sec400 = timeToSeconds(input.targetFree400);
    targetPacePer100 = (sec400 / 400) * 100 * 0.98; // 阈值略快于目标比赛配速
    confidence = 'medium';
  }

  // 策略2: 用目标50m + 100m 联合估算
  if (input.targetFree50 && input.targetFree100 && !targetPacePer100) {
    const sec50 = timeToSeconds(input.targetFree50);
    const sec100 = timeToSeconds(input.targetFree100);
    // 从50和100推算阈值配速
    const pace50 = sec50 / 50 * 100;
    const pace100_ = sec100; // per 100
    targetPacePer100 = (pace50 + pace100_) / 2 * 1.10; // 训练配速慢于比赛配速
    confidence = 'low';
  }

  if (!targetPacePer100) return null;

  // 生成反推配速表
  const paceTable = generateAerobicPaceTable(targetPacePer100);

  // 速度表基于运动员原始PB
  const freestyleScores = athlete.speedTests['自由泳'];
  const speedTable = generateSpeedPaceTable(
    freestyleScores?.['50'],
    freestyleScores?.['100']
  );

  return {
    thresholdPace: secondsToTime(targetPacePer100),
    confidence,
    paceTable,
    speedTable,
  };
}

// ============================================================
// 8. 综合计算 — 为运动员生成全部训练数据
// ============================================================

export interface AthleteTrainingData {
  athlete: Athlete;
  t30Pace: number | null;
  aerobicTable: PaceRow[] | null;
  fullSpeedTable: FullSpeedTableRow[] | null;
  imPace: IMPaceBreakdown | null;
  heartRateZones: HeartRateZone[];
}

/**
 * 根据运动员档案，生成所有训练配速数据
 */
export function calculateAllTrainingData(athlete: Athlete): AthleteTrainingData {
  const t30Pace = estimateT30Pace(athlete);
  const aerobicTable = t30Pace ? generateAerobicPaceTable(t30Pace) : null;
  const fullSpeedTable = athlete.speedTests['自由泳']
    ? generateFullSpeedTable(
        athlete.speedTests['自由泳']?.['50'],
        athlete.speedTests['自由泳']?.['100'],
        athlete.free200
      )
    : null;
  const imPace = calculateIMPace(athlete.im200);
  const heartRateZones = calculateHeartRateZones(athlete.age, athlete.maxHR);

  return {
    athlete,
    t30Pace,
    aerobicTable,
    fullSpeedTable,
    imPace,
    heartRateZones,
  };
}
