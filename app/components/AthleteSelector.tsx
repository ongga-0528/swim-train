'use client';

import type { Athlete } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { loadAthletes, saveAthletes, deleteAthlete } from '@/lib/storage';
import { useState, useEffect, useCallback } from 'react';

/** 创建示例运动员数据（来自视频中的"张三"） */
function createDemoAthlete(): Athlete {
  return {
    id: generateId(),
    name: '张三（示例）',
    gender: 'male',
    age: 12,
    poolLength: 50,
    trainingPoolLength: 50,
    free400: '4:48',
    free100: '1:05.15',
    free200: '2:22',
    free800: '10:10',
    free1500: '19:05',
    im200: '2:38',
    t30Pace: '1:18.0',
    speedTests: {
      '自由泳': { '25': '14.3', '50': '30.1', '100': '1:05.15' },
      '仰泳': { '50': '35.5' },
      '蛙泳': { '50': '38.0' },
      '蝶泳': { '50': '32.0' },
    },
  };
}

interface Props {
  selectedId: string | null;
  onSelect: (athlete: Athlete | null) => void;
}

export default function AthleteSelector({ selectedId, onSelect }: Props) {
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<'male' | 'female'>('male');
  const [newAge, setNewAge] = useState(12);

  useEffect(() => {
    setAthletes(loadAthletes());
  }, []);

  const refresh = useCallback(() => {
    setAthletes(loadAthletes());
  }, []);

  const handleSelect = (id: string) => {
    const a = athletes.find((a) => a.id === id);
    if (a) onSelect(a);
  };

  const handleCreate = () => {
    if (!newName.trim()) return;
    const athlete: Athlete = {
      id: generateId(),
      name: newName.trim(),
      gender: newGender,
      age: newAge,
      poolLength: 50,
      trainingPoolLength: 50,
      speedTests: {},
    };
    const updated = [...athletes, athlete];
    saveAthletes(updated);
    setAthletes(updated);
    onSelect(athlete);
    setShowNew(false);
    setNewName('');
  };

  const handleDelete = (id: string) => {
    if (!confirm('确定删除该运动员及其所有训练数据？')) return;
    const updated = deleteAthlete(id);
    setAthletes(updated);
    if (selectedId === id) onSelect(null);
  };

  const handleLoadDemo = () => {
    const demo = createDemoAthlete();
    const updated = [...athletes, demo];
    saveAthletes(updated);
    setAthletes(updated);
    onSelect(demo);
  };

  const selected = athletes.find((a) => a.id === selectedId);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-gray-800">🏊 运动员档案</h2>
        <div className="flex gap-2">
          <button
            onClick={handleLoadDemo}
            className="px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg text-xs hover:bg-amber-200 transition-colors border border-amber-300"
          >
            📥 加载示例
          </button>
          <button
            onClick={() => setShowNew(!showNew)}
            className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
          >
            + 新建
          </button>
        </div>
      </div>

      {/* 新建表单 */}
      {showNew && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="姓名"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm"
            />
            <select
              value={newGender}
              onChange={(e) => setNewGender(e.target.value as 'male' | 'female')}
              className="px-3 py-1.5 border border-gray-300 rounded text-sm"
            >
              <option value="male">男</option>
              <option value="female">女</option>
            </select>
            <input
              type="number"
              placeholder="年龄"
              value={newAge}
              onChange={(e) => setNewAge(Number(e.target.value))}
              className="w-20 px-3 py-1.5 border border-gray-300 rounded text-sm"
              min={5}
              max={100}
            />
            <button
              onClick={handleCreate}
              className="px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            >
              保存
            </button>
          </div>
        </div>
      )}

      {/* 已有运动员列表 */}
      {athletes.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-2">暂无运动员，点击"+ 新建"添加</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {athletes.map((a) => (
            <div
              key={a.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                selectedId === a.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <span
                className="flex-1"
                onClick={() => handleSelect(a.id)}
              >
                {a.name} {a.gender === 'male' ? '♂' : '♀'} {a.age}岁
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(a.id);
                }}
                className="text-xs opacity-50 hover:opacity-100"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 当前选中运动员概要 */}
      {selected && (
        <div className="mt-3 text-xs text-gray-500">
          已选中：<strong>{selected.name}</strong> | 池长 {selected.poolLength}m |
          {selected.free400 ? ` 自400: ${selected.free400}` : ' 暂无有氧成绩'}
        </div>
      )}
    </div>
  );
}
