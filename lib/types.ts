// ============================================================
// 科学化游泳训练处方生成器 — 核心类型定义
// ============================================================

// 泳姿
export type Stroke = '自由泳' | '仰泳' | '蛙泳' | '蝶泳';

export const STROKES: Stroke[] = ['自由泳', '仰泳', '蛙泳', '蝶泳'];

// 比赛/训练距离（米）
export const DISTANCES = [25, 50, 100, 200, 400, 800, 1500] as const;
export type Distance = (typeof DISTANCES)[number];

// 训练强度区间
export type TrainingZone = 'EN-1' | 'EN-2' | 'EN-3' | 'SP-1' | 'SP-2' | 'SP-3';
export const TRAINING_ZONES: TrainingZone[] = ['EN-1', 'EN-2', 'EN-3', 'SP-1', 'SP-2', 'SP-3'];

// 速度实测距离
export type SpeedTestDistance = '15' | '25' | '50' | '100';
export const SPEED_TEST_DISTANCES: SpeedTestDistance[] = ['15', '25', '50', '100'];

// 时间格式: "m:ss.t" 如 "4:48.0", "1:05.15"
export type SwimTime = string;

// 四泳姿速度实测分数
export type SpeedScores = Partial<Record<SpeedTestDistance, SwimTime>>;

// 运动员档案
export interface Athlete {
  id: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  poolLength: 25 | 50;
  trainingPoolLength: 25 | 50;

  // 有氧耐力成绩（自由泳）
  free50?: SwimTime;
  free100?: SwimTime;
  free200?: SwimTime;
  free400?: SwimTime;
  free800?: SwimTime;
  free1500?: SwimTime;
  im200?: SwimTime; // 200米混合泳

  // 四泳姿速度实测
  speedTests: Partial<Record<Stroke, SpeedScores>>;

  // 高级校准
  t30Pace?: SwimTime; // T-30 实测配速 "/100m"
  maxHR?: number; // 用户设定的最大心率（覆盖公式计算值）
}

// 训练配速表行
export interface PaceRow {
  distance: Distance;
  zones: Partial<Record<TrainingZone, SwimTime>>;
}

// 200混比赛配速拆解
export interface IMPaceBreakdown {
  totalTime: SwimTime;
  avgPer50: SwimTime;
  segments: {
    butterfly: SwimTime;
    backstroke: SwimTime;
    breaststroke: SwimTime;
    freestyle: SwimTime;
  };
  proportions: {
    butterfly: number; // 22.5%
    backstroke: number; // 25.2%
    breaststroke: number; // 28.3%
    freestyle: number; // 24.0%
  };
  aerobicEstimates: Partial<Record<TrainingZone, SwimTime>>; // 有氧混/100m估算
}

// 心率区间
export interface HeartRateZone {
  zone: TrainingZone;
  percentRange: string;
  bpmRange: [number, number] | null; // null 表示心率无效
  rpeRange: [number, number] | null;
  note?: string;
}

// 训练处方块
export interface WorkoutBlock {
  id: string;
  distance: number;
  reps: number;
  zone: TrainingZone;
  stroke: Stroke;
  targetTime: SwimTime;
  interval?: SwimTime; // 包干时间
  heartRate?: string;
  rpe?: string;
  verification?: string; // 验收标准
}

// 训练处方
export interface TrainingPrescription {
  id: string;
  athleteId: string;
  problem: string;
  targetStroke: Stroke;
  competitionDistance: Distance;
  mainSet: WorkoutBlock[];
  notes?: string;
  createdAt: number;
}

// 训练课表
export interface WorkoutSession {
  warmup: WorkoutBlock[];
  mainSet: WorkoutBlock[];
  cooldown: WorkoutBlock[];
}

// 自定义处方模板
export interface CustomPreset {
  id: string;
  problem: string;
  distance: number;
  reps: number;
  zone: TrainingZone;
  description: string;
  createdAt: number;
}

// 训练历史记录
export interface TrainingRecord {
  id: string;
  athleteId: string;
  date: string; // ISO date
  prescription: TrainingPrescription;
  actualResult?: string; // 实际执行结果
  notes?: string; // 教练备注
  completed: boolean;
}

// 导出/导入数据格式
export interface ExportData {
  version: 1;
  exportedAt: number;
  athletes: Athlete[];
  prescriptions: TrainingPrescription[];
  customPresets: CustomPreset[];
  trainingRecords: TrainingRecord[];
}

// 目标反推
export interface GoalReverseInput {
  targetFree400?: SwimTime;
  targetFree50?: SwimTime;
  targetFree100?: SwimTime;
  targetStroke?: Stroke; // 选择的泳姿
}

export interface GoalReverseResult {
  thresholdPace: SwimTime; // 估算阈值配速/100m
  confidence: 'low' | 'medium' | 'high';
  paceTable: PaceRow[]; // 反推后的完整配速表
  speedTable: PaceRow[]; // 反推后的速度区表
}
