'use client';

import { useState, useCallback } from 'react';
import type { Athlete, Stroke, SpeedTestDistance } from '@/lib/types';
import { STROKES, SPEED_TEST_DISTANCES } from '@/lib/types';
import { updateAthlete } from '@/lib/storage';

/** 安全地获取运动员成绩字段值 */
function getAthleteField(athlete: Athlete, field: string): string {
  const key = field as keyof Athlete;
  const val = athlete[key];
  return typeof val === 'string' ? val : '';
}

interface Props {
  athlete: Athlete;
  onUpdate: (athlete: Athlete) => void;
}

export default function AthleteForm({ athlete, onUpdate }: Props) {
  const [form, setForm] = useState<Athlete>({ ...athlete });
  const [saved, setSaved] = useState(false);

  const update = (updates: Partial<Athlete>) => {
    const next = { ...form, ...updates };
    setForm(next);
    updateAthlete(athlete.id, updates);
    onUpdate(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const updateField = (field: keyof Athlete, value: string | number) => {
    update({ [field]: value });
  };

  const updateSpeedTest = (stroke: Stroke, distance: SpeedTestDistance, value: string) => {
    const speedTests = { ...form.speedTests };
    if (!speedTests[stroke]) speedTests[stroke] = {};
    speedTests[stroke] = { ...speedTests[stroke], [distance]: value || undefined };
    update({ speedTests });
  };

  const getSpeedValue = (stroke: Stroke, distance: SpeedTestDistance): string => {
    return form.speedTests[stroke]?.[distance] || '';
  };

  const inputClass =
    'w-full px-2 py-1.5 border border-gray-300 rounded text-sm font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none';

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">📝 成绩输入</h2>
        {saved && <span className="text-xs text-green-600">✓ 已保存</span>}
      </div>

      {/* 基本信息 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">姓名</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">性别</label>
          <select
            value={form.gender}
            onChange={(e) => updateField('gender', e.target.value)}
            className={inputClass}
          >
            <option value="male">男</option>
            <option value="female">女</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">年龄</label>
          <input
            type="number"
            value={form.age}
            onChange={(e) => updateField('age', Number(e.target.value))}
            className={inputClass}
            min={5}
            max={100}
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">池长</label>
          <select
            value={form.poolLength}
            onChange={(e) => updateField('poolLength', Number(e.target.value))}
            className={inputClass}
          >
            <option value={50}>50m</option>
            <option value={25}>25m</option>
          </select>
        </div>
      </div>

      {/* 有氧耐力成绩 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          🫁 有氧耐力与混合泳成绩（自由泳）
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {[
            ['free50', '自50'],
            ['free100', '自100'],
            ['free200', '自200'],
            ['free400', '自400'],
            ['free800', '自800'],
            ['free1500', '自1500'],
            ['im200', '200混'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs text-gray-500 mb-1">{label}</label>
              <input
                type="text"
                placeholder="m:ss.t"
                value={getAthleteField(form, key)}
                onChange={(e) => updateField(key as keyof Athlete, e.target.value)}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 四泳姿速度实测 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          ⚡ 四泳姿专项实测（15/25/50/100m）
        </h3>
        <div className="space-y-2">
          {STROKES.map((stroke) => (
            <div key={stroke} className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600 w-16">{stroke}</span>
              <div className="flex gap-2 flex-1">
                {SPEED_TEST_DISTANCES.map((d) => (
                  <div key={d} className="flex-1">
                    <input
                      type="text"
                      placeholder={`${d}m`}
                      value={getSpeedValue(stroke, d)}
                      onChange={(e) => updateSpeedTest(stroke, d, e.target.value)}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 高级校准 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">🔧 高级校准</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">T-30实测配速 (/100m)</label>
            <input
              type="text"
              placeholder="如 1:18.0"
              value={form.t30Pace || ''}
              onChange={(e) => updateField('t30Pace', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">最大心率 (bpm)</label>
            <input
              type="number"
              placeholder={`估算: ${220 - form.age}`}
              value={form.maxHR || ''}
              onChange={(e) => update({ maxHR: e.target.value ? Number(e.target.value) : undefined })}
              className={inputClass}
              min={100}
              max={250}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">训练池长</label>
            <select
              value={form.trainingPoolLength}
              onChange={(e) => updateField('trainingPoolLength', Number(e.target.value))}
              className={inputClass}
            >
              <option value={50}>50m</option>
              <option value={25}>25m</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
