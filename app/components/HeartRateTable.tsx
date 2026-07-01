'use client';

import type { HeartRateZone } from '@/lib/types';

interface Props {
  zones: HeartRateZone[];
  maxHR: number;
}

export default function HeartRateTable({ zones, maxHR }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-lg font-bold text-gray-800 mb-3">
        ❤️ 心率 / 主观用力
        <span className="text-xs text-gray-400 font-normal ml-2">最大心率: {maxHR} bpm</span>
      </h3>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-2 px-3 text-gray-500 font-medium">训练区</th>
              <th className="text-center py-2 px-3 text-gray-500 font-medium">% 最大心率</th>
              <th className="text-center py-2 px-3 text-gray-500 font-medium">心率 (bpm)</th>
              <th className="text-center py-2 px-3 text-gray-500 font-medium">RPE</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">备注</th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => (
              <tr key={z.zone} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-3 font-bold text-gray-700">{z.zone}</td>
                <td className="text-center py-2 px-3 text-gray-600">{z.percentRange}</td>
                <td className="text-center py-2 px-3 font-mono text-gray-700">
                  {z.bpmRange ? `${z.bpmRange[0]}-${z.bpmRange[1]}` : '—'}
                </td>
                <td className="text-center py-2 px-3 font-mono text-gray-700">
                  {z.rpeRange ? `${z.rpeRange[0]}-${z.rpeRange[1]}` : '—'}
                </td>
                <td className="py-2 px-3 text-xs text-gray-400">{z.note || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
