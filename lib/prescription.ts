// ============================================================
// 科学化游泳训练处方生成器 — 训练处方逻辑
// ============================================================
import type { Athlete, TrainingPrescription, WorkoutBlock, Stroke, Distance, TrainingZone, CustomPreset } from './types';
import { generateId, secondsToTime, timeToSeconds } from './utils';
import { SHORTCUT_PRESETS, DEFAULT_WARMUP, DEFAULT_COOLDOWN } from './constants';
import { estimateT30Pace, generateAerobicPaceTable, generateSpeedPaceTable } from './calculations';
import type { ShortcutPreset } from './constants';
import { loadCustomPresets } from './storage';

/**
 * 获取所有短板预设（内置 + 自定义）
 */
export function getShortcutPresets(): ShortcutPreset[] {
  const customPresets = loadCustomPresets();
  const custom: ShortcutPreset[] = customPresets.map((cp) => ({
    problem: cp.problem,
    mainSet: {
      distance: cp.distance,
      reps: cp.reps,
      zone: cp.zone,
      description: cp.description,
    },
  }));
  return [...SHORTCUT_PRESETS, ...custom];
}

/**
 * 根据短板 + 目标泳姿 + 比赛距离 + 运动员档案生成训练处方
 */
export function generatePrescription(
  athlete: Athlete,
  problem: string,
  targetStroke: Stroke,
  competitionDistance: Distance
): TrainingPrescription {
  // 查找匹配的预设
  const preset = SHORTCUT_PRESETS.find((p) => p.problem === problem);

  if (!preset) {
    // 自定义问题：生成通用 EN-2 训练
    return createGenericPrescription(athlete, problem, targetStroke, competitionDistance);
  }

  return createPrescriptionFromPreset(athlete, preset, targetStroke, competitionDistance);
}

function createPrescriptionFromPreset(
  athlete: Athlete,
  preset: ShortcutPreset,
  targetStroke: Stroke,
  competitionDistance: Distance
): TrainingPrescription {
  const mainSet: WorkoutBlock[] = [];

  const t30Pace = estimateT30Pace(athlete);
  const speedTests = athlete.speedTests[targetStroke];

  // 计算目标时间
  let targetTime = '—';
  const { distance, reps, zone, description } = preset.mainSet;

  if (['EN-1', 'EN-2', 'EN-3'].includes(zone) && t30Pace) {
    // 有氧区：基于 T-30
    const paceTable = generateAerobicPaceTable(t30Pace);
    const row = paceTable.find((r) => r.distance === (distance as Distance));
    if (row) {
      targetTime = row.zones[zone as TrainingZone] || '—';
    }
  } else if (['SP-1', 'SP-2', 'SP-3'].includes(zone)) {
    // 速度区：基于 PB
    const speedTable = generateSpeedPaceTable(speedTests?.['50'], speedTests?.['100']);
    const row = speedTable.find((r) => r.distance === (distance as Distance));
    if (row) {
      targetTime = row.zones[zone as TrainingZone] || '—';
    }
  }

  // 计算心率和 RPE（依据 USA Swimming 标准）
  let heartRate: string | undefined;
  let rpe: string | undefined;
  const maxHR = athlete.maxHR || (220 - athlete.age);
  if (zone === 'EN-1') {
    heartRate = `${Math.round(maxHR * 0.60)}-${Math.round(maxHR * 0.75)}`;
    rpe = '11-13';
  } else if (zone === 'EN-2') {
    heartRate = `${Math.round(maxHR * 0.75)}-${Math.round(maxHR * 0.85)}`;
    rpe = '14-16';
  } else if (zone === 'EN-3') {
    heartRate = `${Math.round(maxHR * 0.85)}-${Math.round(maxHR * 0.95)}`;
    rpe = '17-20';
  } else if (zone === 'SP-1') {
    heartRate = `${Math.round(maxHR * 0.92)}-${Math.round(maxHR * 1.0)}`;
    rpe = '17-20';
  }

  mainSet.push({
    id: generateId(),
    distance,
    reps,
    zone: zone as TrainingZone,
    stroke: targetStroke,
    targetTime,
    heartRate,
    rpe,
    verification: zone === 'EN-2' ? `乳酸3-5 mmol/L，心率${heartRate}` : undefined,
  });

  return {
    id: generateId(),
    athleteId: athlete.id,
    problem: preset.problem,
    targetStroke,
    competitionDistance,
    mainSet,
    notes: description,
    createdAt: Date.now(),
  };
}

function createGenericPrescription(
  athlete: Athlete,
  problem: string,
  targetStroke: Stroke,
  competitionDistance: Distance
): TrainingPrescription {
  // 通用处方：根据比赛距离生成 EN-2 主项
  const t30Pace = estimateT30Pace(athlete);
  const maxHR = athlete.maxHR || (220 - athlete.age);

  let reps = 10;
  let workDistance = 100;
  if (competitionDistance <= 100) {
    workDistance = 50;
    reps = 8;
  } else if (competitionDistance <= 200) {
    workDistance = 100;
    reps = 15;
  } else if (competitionDistance <= 400) {
    workDistance = 100;
    reps = 20;
  } else {
    workDistance = 200;
    reps = 10;
  }

  let targetTime = '—';
  if (t30Pace) {
    const paceTable = generateAerobicPaceTable(t30Pace);
    const row = paceTable.find((r) => r.distance === (workDistance as Distance));
    if (row) {
      targetTime = row.zones['EN-2'] || '—';
    }
  }

  const mainSet: WorkoutBlock[] = [
    {
      id: generateId(),
      distance: workDistance,
      reps,
      zone: 'EN-2',
      stroke: targetStroke,
      targetTime,
      heartRate: `${Math.round(maxHR * 0.75)}-${Math.round(maxHR * 0.85)}`,
      rpe: '14-16',
    },
  ];

  return {
    id: generateId(),
    athleteId: athlete.id,
    problem,
    targetStroke,
    competitionDistance,
    mainSet,
    notes: `通用${targetStroke}有氧训练`,
    createdAt: Date.now(),
  };
}

/**
 * 生成默认的训练课表
 */
export interface FullWorkout {
  warmup: WorkoutBlock;
  mainSets: WorkoutBlock[];
  cooldown: WorkoutBlock;
  totalDistance: number;
}

export function buildWorkoutSession(
  athlete: Athlete,
  prescriptions: TrainingPrescription[]
): FullWorkout | null {
  if (prescriptions.length === 0) return null;

  const maxHR = athlete.maxHR || (220 - athlete.age);

  const warmup: WorkoutBlock = {
    id: generateId(),
    distance: DEFAULT_WARMUP.distance,
    reps: 1,
    zone: 'EN-1',
    stroke: '自由泳',
    targetTime: '—',
  };

  const cooldown: WorkoutBlock = {
    id: generateId(),
    distance: DEFAULT_COOLDOWN.distance,
    reps: 1,
    zone: 'EN-1',
    stroke: '自由泳',
    targetTime: '—',
  };

  // 合并所有处方的主项
  const mainSets = prescriptions.flatMap((p) => p.mainSet);

  const totalDistance =
    warmup.distance * warmup.reps +
    mainSets.reduce((sum, b) => sum + b.distance * b.reps, 0) +
    cooldown.distance * cooldown.reps;

  return { warmup, mainSets, cooldown, totalDistance };
}
