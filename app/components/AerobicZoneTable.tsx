'use client';

import type { PaceRow } from '@/lib/types';
import { formatTime } from '@/lib/utils';

interface Props {
  data: PaceRow[] | null;
  zoneType: 'aerobic' | 'speed';
  strokeLabel?: string;
}

export default function AerobicZoneTable({ data, zoneType, strokeLabel }: Props) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="text-lg font-bold text-gray-800 mb-2">
          {zoneType === 'aerobic' ? '🫁 有氧区配速表' : '⚡ 速度区配速表'}
        </h3>
        <p className="text-gray-400 text-sm text-center py-4">
          请先填写有氧耐力成绩（自400/自200等）或 T-30 实测值
        </p>
      </div>
    );
  }

  const isAerobic = zoneType === 'aerobic';
  const zoneColors: Record<string, string> = {
    'EN-1': 'bg-green-50 text-green-800',
    'EN-2': 'bg-blue-50 text-blue-800',
    'EN-3': 'bg-orange-50 text-orange-800',
    'SP-1': 'bg-red-50 text-red-800',
    'SP-2': 'bg-purple-50 text-purple-800',
    'SP-3': 'bg-pink-50 text-pink-800',
  };

  const zones = isAerobic
    ? (['EN-1', 'EN-2', 'EN-3'] as const)
    : (['SP-1', 'SP-2', 'SP-3'] as const);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-lg font-bold text-gray-800 mb-3">
        {isAerobic ? '🫁 有氧区配速表' : `⚡ 四泳姿速度区${strokeLabel ? ` — ${strokeLabel}` : ''}`}
        <span className="text-xs text-gray-400 font-normal ml-2">@50m 每趟目标</span>
      </h3>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-2 px-3 text-gray-500 font-medium w-16">距离</th>
              {zones.map((z) => (
                <th key={z} className={`text-center py-2 px-3 font-medium rounded-t ${zoneColors[z]}`}>
                  {z}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.distance} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-3 font-bold text-gray-700">{row.distance}m</td>
                {zones.map((z) => (
                  <td key={z} className="text-center py-2 px-3 font-mono text-gray-700">
                    {formatTime(row.zones[z])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
