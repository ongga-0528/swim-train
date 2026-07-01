'use client';

import { useState } from 'react';
import type { Athlete, TrainingPrescription, WorkoutBlock, TrainingRecord } from '@/lib/types';
import { buildWorkoutSession } from '@/lib/prescription';
import type { FullWorkout } from '@/lib/prescription';
import { formatTime, generateId } from '@/lib/utils';
import { addTrainingRecord } from '@/lib/storage';

interface Props {
  athlete: Athlete;
  prescriptions: TrainingPrescription[];
  onRecordsChanged?: () => void;
}

export default function WorkoutBuilder({ athlete, prescriptions, onRecordsChanged }: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [workout, setWorkout] = useState<FullWorkout | null>(null);
  const [customWarmup, setCustomWarmup] = useState('400');
  const [customCooldown, setCustomCooldown] = useState('200');

  const togglePrescription = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBuild = () => {
    const selected = prescriptions.filter((p) => selectedIds.has(p.id));
    if (selected.length === 0) return;
    const w = buildWorkoutSession(athlete, selected);
    setWorkout(w);

    // 自动记录到训练历史
    for (const p of selected) {
      const record: TrainingRecord = {
        id: generateId(),
        athleteId: athlete.id,
        date: new Date().toISOString().slice(0, 10),
        prescription: p,
        completed: false,
      };
      addTrainingRecord(record);
    }
    onRecordsChanged?.();
  };

  const handlePrint = () => {
    window.print();
  };

  const athletePrescriptions = prescriptions.filter((p) => p.athleteId === athlete.id);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      <h3 className="text-lg font-bold text-gray-800">📋 计划工作台</h3>

      {/* 处方选择 */}
      {athletePrescriptions.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-2">
          暂无训练处方，请先在"处方"标签页中生成
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-gray-500">勾选要加入课表的训练处方：</p>
          {athletePrescriptions.map((p) => (
            <label
              key={p.id}
              className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                selectedIds.has(p.id)
                  ? 'bg-blue-50 border-blue-300'
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedIds.has(p.id)}
                onChange={() => togglePrescription(p.id)}
                className="rounded"
              />
              <span className="text-sm flex-1">
                {p.targetStroke} {p.competitionDistance}m — {p.problem}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(p.createdAt).toLocaleDateString('zh-CN')}
              </span>
            </label>
          ))}
        </div>
      )}

      {/* 自定义热身/放松 */}
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="block text-xs text-gray-500 mb-1">热身距离 (m)</label>
          <input
            type="text"
            value={customWarmup}
            onChange={(e) => setCustomWarmup(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs text-gray-500 mb-1">放松距离 (m)</label>
          <input
            type="text"
            value={customCooldown}
            onChange={(e) => setCustomCooldown(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleBuild}
          className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
          disabled={selectedIds.size === 0}
        >
          🏗️ 生成训练课表
        </button>
        {workout && (
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
          >
            🖨️ 打印/导出PDF
          </button>
        )}
        <button
          onClick={() => {
            setSelectedIds(new Set());
            setWorkout(null);
          }}
          className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-colors text-sm"
        >
          清空
        </button>
      </div>

      {/* 课表展示 */}
      {workout && (
        <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg space-y-3">
          {/* 热身 */}
          <div className="bg-green-50 rounded-lg p-3 border border-green-200">
            <div className="text-xs text-green-600 font-medium">🏊 热身</div>
            <div className="text-sm font-mono">{customWarmup}m 自由泳</div>
          </div>

          {/* 主项 */}
          <div className="bg-white rounded-lg p-3 border border-gray-200 space-y-2">
            <div className="text-xs text-blue-600 font-medium">🔥 主项训练</div>
            {workout.mainSets.map((block) => (
              <WorkoutBlockRow key={block.id} block={block} />
            ))}
          </div>

          {/* 放松 */}
          <div className="bg-green-50 rounded-lg p-3 border border-green-200">
            <div className="text-xs text-green-600 font-medium">🧘 放松</div>
            <div className="text-sm font-mono">{customCooldown}m 自由泳</div>
          </div>

          {/* 总计 */}
          <div className="text-center py-2 bg-blue-50 rounded-lg">
            <span className="text-sm text-gray-500">🏁 总距离：</span>
            <span className="text-lg font-bold text-blue-700">{workout.totalDistance.toLocaleString()}m</span>
          </div>
        </div>
      )}
    </div>
  );
}

function WorkoutBlockRow({ block }: { block: WorkoutBlock }) {
  return (
    <div className="flex items-center gap-3 text-sm py-1 border-b border-gray-100 last:border-0">
      <span className="font-bold text-blue-600">
        {block.reps}×{block.distance}
      </span>
      <span className="text-gray-600">{block.stroke}</span>
      <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs font-bold">
        {block.zone}
      </span>
      <span className="font-mono text-gray-700">{formatTime(block.targetTime)}</span>
      {block.heartRate && (
        <span className="text-xs text-gray-400">❤️ {block.heartRate}</span>
      )}
      {block.rpe && <span className="text-xs text-gray-400">RPE {block.rpe}</span>}
    </div>
  );
}
