'use client';

import { useState } from 'react';
import type { Athlete, Stroke, GoalReverseInput } from '@/lib/types';
import { STROKES } from '@/lib/types';
import { reverseGoalPaces } from '@/lib/calculations';
import AerobicZoneTable from './AerobicZoneTable';
import SpeedZoneTable from './SpeedZoneTable';
import { generateFullSpeedTable } from '@/lib/calculations';
import { formatTime, timeToSeconds } from '@/lib/utils';

interface Props {
  athlete: Athlete;
}

export default function GoalReverseCalc({ athlete }: Props) {
  const [targetFree400, setTargetFree400] = useState('');
  const [targetFree50, setTargetFree50] = useState('');
  const [targetFree100, setTargetFree100] = useState('');
  const [targetStroke, setTargetStroke] = useState<Stroke>('自由泳');
  const [result, setResult] = useState<ReturnType<typeof reverseGoalPaces>>(null);

  const handleCalculate = () => {
    const input: GoalReverseInput = {};
    if (targetFree400) input.targetFree400 = targetFree400;
    if (targetFree50) input.targetFree50 = targetFree50;
    if (targetFree100) input.targetFree100 = targetFree100;
    input.targetStroke = targetStroke;

    const r = reverseGoalPaces(input, athlete);
    setResult(r);
  };

  // 生成目标对应的速度区表
  const targetSpeedTable = result
    ? generateFullSpeedTable(targetFree50 || undefined, targetFree100 || undefined, undefined)
    : null;

  // 构建兼容新 SpeedZoneTable 的 strokeData 格式
  const targetStrokeData: Partial<Record<Stroke, typeof targetSpeedTable>> = {};
  if (targetSpeedTable) {
    targetStrokeData[targetStroke] = targetSpeedTable;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      <h3 className="text-lg font-bold text-gray-800">🎯 目标成绩反推</h3>
      <p className="text-xs text-gray-500">
        输入比赛目标成绩，系统自动反推所需的训练配速和心率区间
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">目标自400</label>
          <input
            type="text"
            placeholder="如 4:38"
            value={targetFree400}
            onChange={(e) => setTargetFree400(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">目标自50</label>
          <input
            type="text"
            placeholder="如 29.50"
            value={targetFree50}
            onChange={(e) => setTargetFree50(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">目标自100</label>
          <input
            type="text"
            placeholder="如 1:02"
            value={targetFree100}
            onChange={(e) => setTargetFree100(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm font-mono"
          />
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
      </div>

      <button
        onClick={handleCalculate}
        className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
      >
        反推训练配速
      </button>

      {result && (
        <div className="space-y-3 mt-3">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="text-sm">
              估算阈值配速：<span className="font-bold font-mono text-lg">{result.thresholdPace}</span>/100m
              <span className="text-xs text-gray-400 ml-2">
                (置信度: {result.confidence === 'medium' ? '中' : '低'})
              </span>
            </div>
          </div>

          <AerobicZoneTable data={result.paceTable} zoneType="aerobic" />
          <SpeedZoneTable strokeData={targetStrokeData} />
        </div>
      )}
    </div>
  );
}
