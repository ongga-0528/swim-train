'use client';

import { useState, useEffect } from 'react';
import type { Athlete, TrainingRecord } from '@/lib/types';
import { generateId } from '@/lib/utils';
import {
  getRecordsForAthlete,
  updateTrainingRecord,
  addTrainingRecord,
} from '@/lib/storage';
import { formatTime } from '@/lib/utils';

interface Props {
  athlete: Athlete;
  onRecordsChanged?: () => void;
}

export default function TrainingHistory({ athlete, onRecordsChanged }: Props) {
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editResult, setEditResult] = useState('');
  const [editNotes, setEditNotes] = useState('');

  useEffect(() => {
    setRecords(getRecordsForAthlete(athlete.id));
  }, [athlete.id]);

  const handleToggleComplete = (id: string, completed: boolean) => {
    const updated = updateTrainingRecord(id, { completed: !completed });
    setRecords(getRecordsForAthlete(athlete.id));
    onRecordsChanged?.();
  };

  const handleSaveEdit = (id: string) => {
    updateTrainingRecord(id, {
      actualResult: editResult || undefined,
      notes: editNotes || undefined,
    });
    setRecords(getRecordsForAthlete(athlete.id));
    setEditingId(null);
    onRecordsChanged?.();
  };

  const startEdit = (record: TrainingRecord) => {
    setEditingId(record.id);
    setEditResult(record.actualResult || '');
    setEditNotes(record.notes || '');
  };

  if (records.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="text-lg font-bold text-gray-800 mb-2">📜 训练历史</h3>
        <p className="text-gray-400 text-sm text-center py-4">
          暂无训练记录，生成处方后会自动记录
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-lg font-bold text-gray-800 mb-3">
        📜 训练历史
        <span className="text-sm text-gray-400 font-normal ml-2">
          共 {records.length} 条记录
        </span>
      </h3>

      <div className="space-y-2">
        {records.map((record) => (
          <div
            key={record.id}
            className={`p-3 rounded-lg border ${
              record.completed ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleComplete(record.id, record.completed)}
                  className={`text-lg ${record.completed ? 'text-green-600' : 'text-gray-300'}`}
                  title={record.completed ? '标记未完成' : '标记完成'}
                >
                  {record.completed ? '✅' : '⬜'}
                </button>
                <span className="text-sm font-medium">
                  {record.prescription.targetStroke} {record.prescription.competitionDistance}m
                </span>
                <span className="text-xs text-gray-400">{record.date}</span>
              </div>
              <button
                onClick={() => (editingId === record.id ? setEditingId(null) : startEdit(record))}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                {editingId === record.id ? '收起' : '备注'}
              </button>
            </div>

            <div className="text-sm text-gray-600 ml-7">
              {record.prescription.mainSet.map((b) => (
                <span key={b.id} className="mr-3">
                  {b.reps}×{b.distance}m {b.stroke} @{b.zone}
                </span>
              ))}
            </div>

            {editingId === record.id && (
              <div className="mt-2 ml-7 space-y-2">
                <input
                  type="text"
                  placeholder="实际执行结果"
                  value={editResult}
                  onChange={(e) => setEditResult(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                />
                <textarea
                  placeholder="教练备注"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                  rows={2}
                />
                <button
                  onClick={() => handleSaveEdit(record.id)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                >
                  保存备注
                </button>
              </div>
            )}

            {(record.actualResult || record.notes) && editingId !== record.id && (
              <div className="mt-1 ml-7 text-xs text-gray-500">
                {record.actualResult && <span>🏁 {record.actualResult}</span>}
                {record.notes && <span className="ml-3">📝 {record.notes}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
