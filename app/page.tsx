'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Athlete, TrainingPrescription, Stroke } from '@/lib/types';
import { STROKES } from '@/lib/types';
import { loadPrescriptions } from '@/lib/storage';
import { calculateAllTrainingData, generateFullSpeedTable } from '@/lib/calculations';
import type { AthleteTrainingData, FullSpeedTableRow } from '@/lib/calculations';
import AthleteSelector from './components/AthleteSelector';
import AthleteForm from './components/AthleteForm';
import AerobicZoneTable from './components/AerobicZoneTable';
import SpeedZoneTable from './components/SpeedZoneTable';
import IMPaceCalculator from './components/IMPaceCalculator';
import HeartRateTable from './components/HeartRateTable';
import GoalReverseCalc from './components/GoalReverseCalc';
import PrescriptionForm from './components/PrescriptionForm';
import WorkoutBuilder from './components/WorkoutBuilder';
import CustomPresetManager from './components/CustomPresetManager';
import TrainingHistory from './components/TrainingHistory';
import DataImportExport from './components/DataImportExport';

type Tab = 'profile' | 'paces' | 'prescription' | 'workout' | 'history';

export default function Home() {
  const [athlete, setAthlete] = useState<Athlete | null>(null);
  const [trainingData, setTrainingData] = useState<AthleteTrainingData | null>(null);
  const [prescriptions, setPrescriptions] = useState<TrainingPrescription[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [recordsVersion, setRecordsVersion] = useState(0); // 用于刷新历史

  useEffect(() => {
    setPrescriptions(loadPrescriptions());
  }, []);

  useEffect(() => {
    if (athlete) {
      const data = calculateAllTrainingData(athlete);
      setTrainingData(data);
    } else {
      setTrainingData(null);
    }
  }, [athlete]);

  const handleSelectAthlete = useCallback((a: Athlete | null) => {
    setAthlete(a);
    if (a) setActiveTab('profile');
  }, []);

  const handleAthleteUpdate = useCallback((updated: Athlete) => {
    setAthlete(updated);
    const data = calculateAllTrainingData(updated);
    setTrainingData(data);
  }, []);

  const handlePrescriptionCreated = useCallback((p: TrainingPrescription) => {
    setPrescriptions((prev) => [...prev, p]);
  }, []);

  const handleRecordsChanged = useCallback(() => {
    setRecordsVersion((v) => v + 1);
  }, []);

  // 为所有泳姿计算速度区数据
  const allStrokeSpeedData = useMemo(() => {
    if (!athlete) return {};
    const result: Partial<Record<Stroke, FullSpeedTableRow[] | null>> = {};
    for (const stroke of STROKES) {
      const scores = athlete.speedTests[stroke];
      if (scores?.['50'] || scores?.['100']) {
        result[stroke] = generateFullSpeedTable(
          scores['50'],
          scores['100'],
          stroke === '自由泳' ? athlete.free200 : undefined
        );
      } else {
        result[stroke] = null;
      }
    }
    return result;
  }, [athlete]);

  const tabs: { key: Tab; label: string; shortLabel: string; icon: string }[] = [
    { key: 'profile', label: '档案', shortLabel: '档案', icon: '👤' },
    { key: 'paces', label: '配速表', shortLabel: '配速', icon: '📊' },
    { key: 'prescription', label: '处方', shortLabel: '处方', icon: '💊' },
    { key: 'workout', label: '课表', shortLabel: '课表', icon: '📋' },
    { key: 'history', label: '历史', shortLabel: '历史', icon: '📜' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between">
          <div>
            <h1 className="text-base sm:text-xl font-bold text-gray-800">🏊 科学化游泳训练处方生成器</h1>
            <p className="text-[10px] sm:text-xs text-gray-500 hidden sm:block">
              输入成绩 → 自动生成训练配速表 → 智能处方 → 拼接课表
            </p>
          </div>
          <div className="text-[10px] sm:text-xs text-gray-400 hidden sm:block">数据存储在本地浏览器</div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        <AthleteSelector selectedId={athlete?.id || null} onSelect={handleSelectAthlete} />

        {!athlete ? (
          <>
            <div className="text-center py-10 text-gray-400">
              <div className="text-6xl mb-4">🏊‍♂️</div>
              <p className="text-lg">请先选择或新建运动员</p>
              <p className="text-sm">点击"+ 新建"创建运动员档案，或选择已有运动员</p>
            </div>
            <DataImportExport onDataChanged={handleRecordsChanged} />
          </>
        ) : (
          <>
            <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.key
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon} <span className="hidden sm:inline">{tab.label}</span><span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              ))}
            </div>

            {activeTab === 'profile' && (
              <AthleteForm athlete={athlete} onUpdate={handleAthleteUpdate} />
            )}

            {activeTab === 'paces' && trainingData && (
              <div className="space-y-4">
                <AerobicZoneTable data={trainingData.aerobicTable} zoneType="aerobic" />
                <SpeedZoneTable strokeData={allStrokeSpeedData} />
                <IMPaceCalculator data={trainingData.imPace} />
                <HeartRateTable
                  zones={trainingData.heartRateZones}
                  maxHR={athlete.maxHR || (220 - athlete.age)}
                />
                <GoalReverseCalc athlete={athlete} />
              </div>
            )}

            {activeTab === 'prescription' && (
              <div className="space-y-4">
                <PrescriptionForm athlete={athlete} onPrescriptionCreated={handlePrescriptionCreated} />
                <CustomPresetManager />
              </div>
            )}

            {activeTab === 'workout' && (
              <div className="space-y-4">
                <WorkoutBuilder
                  athlete={athlete}
                  prescriptions={prescriptions}
                  onRecordsChanged={handleRecordsChanged}
                />
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                <TrainingHistory
                  key={recordsVersion}
                  athlete={athlete}
                  onRecordsChanged={handleRecordsChanged}
                />
                <DataImportExport onDataChanged={handleRecordsChanged} />
              </div>
            )}
          </>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-gray-400">
        科学化游泳训练处方生成器 — 数据安全存储在本地浏览器
      </footer>
    </div>
  );
}
