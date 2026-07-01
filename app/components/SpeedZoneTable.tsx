'use client';

import { useState } from 'react';
import type { FullSpeedTableRow } from '@/lib/calculations';
import type { Stroke } from '@/lib/types';
import { STROKES } from '@/lib/types';
import { formatTime } from '@/lib/utils';

interface Props {
  /** 所有泳姿的速度表数据，key 为泳姿名 */
  strokeData: Partial<Record<Stroke, FullSpeedTableRow[] | null>>;
}

export default function SpeedZoneTable({ strokeData }: Props) {
  const [selectedStroke, setSelectedStroke] = useState<Stroke>('自由泳');

  const data = strokeData[selectedStroke] || null;
  const hasAnyData = Object.values(strokeData).some((d) => d && d.length > 0);

  if (!hasAnyData) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-gray-800">⚡ 四泳姿速度区</h3>
          <StrokeSwitcher selected={selectedStroke} onChange={setSelectedStroke} />
        </div>
        <p className="text-gray-400 text-sm text-center py-4">
          请先填写泳姿 50m/100m 实测成绩
        </p>
      </div>
    );
  }

  const cols = [
    { key: 'distance', label: '距离', headerClass: 'text-gray-500 font-medium' },
    { key: 'p100', label: 'P:100', headerClass: 'text-blue-600' },
    { key: 'p200', label: 'P:200', headerClass: 'text-indigo-600' },
    { key: 'sp1', label: 'SP-1', headerClass: 'text-red-600' },
    { key: 'sp2', label: 'SP-2', headerClass: 'text-purple-600' },
    { key: 'sp3', label: 'SP-3', headerClass: 'text-pink-600' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold text-gray-800">
          ⚡ 四泳姿速度区 — {selectedStroke}
        </h3>
        <StrokeSwitcher selected={selectedStroke} onChange={setSelectedStroke} />
      </div>

      {!data || data.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-4">
          {selectedStroke}暂无速度实测数据，请在档案中填写
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-200">
                {cols.map((c) => (
                  <th key={c.key} className={`text-center py-2 px-3 ${c.headerClass}`}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.distance} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="text-center py-2 px-3 font-bold text-gray-700">{row.distance}m</td>
                  <td className="text-center py-2 px-3 font-mono text-blue-700">{formatTime(row.p100)}</td>
                  <td className="text-center py-2 px-3 font-mono text-indigo-700">{formatTime(row.p200)}</td>
                  <td className="text-center py-2 px-3 font-mono text-red-700">{formatTime(row.sp1)}</td>
                  <td className="text-center py-2 px-3 font-mono text-purple-700">{formatTime(row.sp2)}</td>
                  <td className="text-center py-2 px-3 font-mono text-pink-700">{formatTime(row.sp3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 各泳姿数据可用性指示 */}
      <div className="mt-3 flex gap-2">
        {STROKES.map((s) => {
          const hasData = strokeData[s] && strokeData[s]!.length > 0;
          return (
            <span
              key={s}
              className={`text-xs px-2 py-0.5 rounded ${
                s === selectedStroke
                  ? 'bg-blue-100 text-blue-700 font-medium'
                  : hasData
                  ? 'bg-gray-100 text-gray-500 cursor-pointer hover:bg-gray-200'
                  : 'bg-gray-50 text-gray-300'
              }`}
              onClick={() => hasData && setSelectedStroke(s)}
            >
              {s} {hasData ? '✓' : '—'}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function StrokeSwitcher({
  selected,
  onChange,
}: {
  selected: Stroke;
  onChange: (s: Stroke) => void;
}) {
  return (
    <select
      value={selected}
      onChange={(e) => onChange(e.target.value as Stroke)}
      className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg bg-white"
    >
      {STROKES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
