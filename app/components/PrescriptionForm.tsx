'use client';

import { useState } from 'react';
import type { Athlete, Stroke, Distance, TrainingPrescription } from '@/lib/types';
import { STROKES } from '@/lib/types';
import { getShortcutPresets, generatePrescription } from '@/lib/prescription';
import { addPrescription } from '@/lib/storage';
import { formatTime } from '@/lib/utils';

interface Props {
  athlete: Athlete;
  onPrescriptionCreated: (p: TrainingPrescription) => void;
}

export default function PrescriptionForm({ athlete, onPrescriptionCreated }: Props) {
  const [problem, setProblem] = useState('200米后半程能力不足');
  const [targetStroke, setTargetStroke] = useState<Stroke>('自由泳');
  const [compDistance, setCompDistance] = useState<Distance>(200);
  const [prescription, setPrescription] = useState<TrainingPrescription | null>(null);

  const presets = getShortcutPresets();

  const handleGenerate = () => {
    const p = generatePrescription(athlete, problem, targetStroke, compDistance);
    addPrescription(p);
    setPrescription(p);
    onPrescriptionCreated(p);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      <h3 className="text-lg font-bold text-gray-800">💊 按比赛短板选择训练手段</h3>
      <p className="text-xs text-gray-500">
        选择短板、泳姿和比赛距离，系统会结合运动员档案生成带逻辑与出处的训练处方
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">需要解决的问题</label>
          <select
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          >
            {presets.map((p) => (
              <option key={p.problem} value={p.problem}>{p.problem}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">目标泳姿</label>
          <select
            value={targetStroke}
            onChange={(e) => setTargetStroke(e.target.value as Stroke)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          >
            {STROKES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">比赛距离</label>
          <select
            value={compDistance}
            onChange={(e) => setCompDistance(Number(e.target.value) as Distance)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          >
            {[50, 100, 200, 400, 800, 1500].map((d) => (
              <option key={d} value={d}>{d}米</option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={handleGenerate}
        className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
      >
        生成训练处方
      </button>

      {prescription && (
        <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <h4 className="text-sm font-bold text-gray-700 mb-2">
            📋 {prescription.targetStroke} {prescription.competitionDistance}米 — {prescription.problem}
          </h4>
          <div className="space-y-2">
            {prescription.mainSet.map((block) => (
              <div key={block.id} className="bg-white rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-bold text-lg text-blue-600">
                    {block.reps}×{block.distance}
                  </span>
                  <span className="text-gray-600">{block.stroke}</span>
                  <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs font-bold">
                    {block.zone}
                  </span>
                  <span className="font-mono text-gray-700">
                    目标: {formatTime(block.targetTime)}
                  </span>
                </div>
                <div className="mt-1 flex gap-3 text-xs text-gray-500">
                  {block.heartRate && <span>❤️ {block.heartRate} bpm</span>}
                  {block.rpe && <span>💪 RPE {block.rpe}</span>}
                  {block.verification && <span>✅ 验收: {block.verification}</span>}
                </div>
              </div>
            ))}
          </div>
          {prescription.notes && (
            <p className="text-xs text-gray-400 mt-2">💡 {prescription.notes}</p>
          )}
        </div>
      )}
    </div>
  );
}
