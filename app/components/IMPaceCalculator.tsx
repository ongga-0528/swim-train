'use client';

import type { IMPaceBreakdown } from '@/lib/types';
import { formatTime } from '@/lib/utils';

interface Props {
  data: IMPaceBreakdown | null;
}

export default function IMPaceCalculator({ data }: Props) {
  if (!data) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="text-lg font-bold text-gray-800 mb-2">🏊‍♂️ 200混 比赛配速</h3>
        <p className="text-gray-400 text-sm text-center py-4">请填写"200混"成绩以查看拆分</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-lg font-bold text-gray-800 mb-3">🏊‍♂️ 200混 比赛配速</h3>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-blue-50 rounded-lg p-3 text-center">
          <div className="text-xs text-gray-500">整程目标</div>
          <div className="text-2xl font-bold font-mono text-blue-700">{data.totalTime}</div>
        </div>
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <div className="text-xs text-gray-500">每50m 平均</div>
          <div className="text-2xl font-bold font-mono text-green-700">{data.avgPer50}</div>
        </div>
      </div>

      <h4 className="text-sm font-semibold text-gray-600 mb-2">典型分段估算（比赛配速）</h4>
      <div className="grid grid-cols-4 gap-2 mb-3">
        {[
          { label: '蝶泳', value: data.segments.butterfly, color: 'text-red-600 bg-red-50', pct: '22.5%' },
          { label: '仰泳', value: data.segments.backstroke, color: 'text-blue-600 bg-blue-50', pct: '25.2%' },
          { label: '蛙泳', value: data.segments.breaststroke, color: 'text-green-600 bg-green-50', pct: '28.3%' },
          { label: '自由泳', value: data.segments.freestyle, color: 'text-purple-600 bg-purple-50', pct: '24.0%' },
        ].map((s) => (
          <div key={s.label} className={`rounded-lg p-2 text-center ${s.color.split(' ')[1]}`}>
            <div className="text-xs opacity-70">{s.label} ({s.pct})</div>
            <div className={`text-lg font-bold font-mono ${s.color.split(' ')[0]}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {data.aerobicEstimates['EN-1'] && (
        <div>
          <h4 className="text-sm font-semibold text-gray-600 mb-1">有氧（混）估算 /100m</h4>
          <div className="flex gap-3 text-sm">
            <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded font-mono">
              EN-1: {formatTime(data.aerobicEstimates['EN-1'])}
            </span>
            <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono">
              EN-2: {formatTime(data.aerobicEstimates['EN-2'])}
            </span>
            <span className="bg-orange-100 text-orange-800 px-2 py-0.5 rounded font-mono">
              EN-3: {formatTime(data.aerobicEstimates['EN-3'])}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
