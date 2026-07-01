'use client';

import { useState, useEffect } from 'react';
import type { CustomPreset, TrainingZone } from '@/lib/types';
import { TRAINING_ZONES } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { loadCustomPresets, addCustomPreset, deleteCustomPreset } from '@/lib/storage';

export default function CustomPresetManager() {
  const [presets, setPresets] = useState<CustomPreset[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [problem, setProblem] = useState('');
  const [distance, setDistance] = useState(100);
  const [reps, setReps] = useState(10);
  const [zone, setZone] = useState<TrainingZone>('EN-2');
  const [description, setDescription] = useState('');

  useEffect(() => {
    setPresets(loadCustomPresets());
  }, []);

  const handleAdd = () => {
    if (!problem.trim()) return;
    const preset: CustomPreset = {
      id: generateId(),
      problem: problem.trim(),
      distance,
      reps,
      zone,
      description: description.trim(),
      createdAt: Date.now(),
    };
    const updated = addCustomPreset(preset);
    setPresets(updated);
    setProblem('');
    setDescription('');
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    const updated = deleteCustomPreset(id);
    setPresets(updated);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold text-gray-800">🔧 自定义处方模板</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors"
        >
          + 新增模板
        </button>
      </div>

      {showForm && (
        <div className="mb-4 p-3 bg-purple-50 rounded-lg border border-purple-200 space-y-2">
          <input
            type="text"
            placeholder="问题描述，如: 1500米配速策略差"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          />
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs text-gray-500">训练距离 (m)</label>
              <input
                type="number"
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                min={25}
                step={25}
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500">趟数</label>
              <input
                type="number"
                value={reps}
                onChange={(e) => setReps(Number(e.target.value))}
                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                min={1}
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500">训练区</label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value as TrainingZone)}
                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
              >
                {TRAINING_ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>
          </div>
          <input
            type="text"
            placeholder="备注说明（可选）"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="px-4 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            >
              保存模板
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-1.5 bg-gray-200 text-gray-600 rounded text-sm hover:bg-gray-300"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {presets.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-2">暂无自定义模板</p>
      ) : (
        <div className="space-y-1">
          {presets.map((p) => (
            <div key={p.id} className="flex items-center gap-3 text-sm p-2 rounded-lg bg-gray-50 hover:bg-gray-100">
              <span className="flex-1 font-medium">{p.problem}</span>
              <span className="font-mono text-gray-500">
                {p.reps}×{p.distance}m
              </span>
              <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs font-bold">
                {p.zone}
              </span>
              <button
                onClick={() => handleDelete(p.id)}
                className="text-red-400 hover:text-red-600 text-xs"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
