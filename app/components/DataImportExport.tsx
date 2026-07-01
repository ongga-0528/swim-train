'use client';

import { useState, useRef } from 'react';
import type { ExportData } from '@/lib/types';
import { exportAllData, importAllData } from '@/lib/storage';

interface Props {
  onDataChanged: () => void;
}

export default function DataImportExport({ onDataChanged }: Props) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    try {
      const data = exportAllData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `游泳训练数据_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage(
        `已导出 ${data.athletes.length} 名运动员、${data.prescriptions.length} 条处方、${data.customPresets.length} 个自定义模板、${data.trainingRecords.length} 条训练记录`
      );
      setError('');
    } catch {
      setError('导出失败');
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data: ExportData = JSON.parse(evt.target?.result as string);
        const result = importAllData(data);
        setMessage(
          `导入成功！运动员 +${result.athletes}，处方 +${result.prescriptions}，模板 +${result.presets}，记录 +${result.records}`
        );
        setError('');
        onDataChanged();
      } catch (err) {
        setError('导入失败：' + (err instanceof Error ? err.message : '文件格式错误'));
        setMessage('');
      }
    };
    reader.readAsText(file);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-lg font-bold text-gray-800 mb-3">💾 数据管理</h3>

      <div className="flex gap-2 mb-3">
        <button
          onClick={handleExport}
          className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          📤 导出全部数据
        </button>
        <label className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm text-center cursor-pointer">
          📥 导入数据
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </label>
      </div>

      {message && (
        <div className="p-2 bg-green-50 text-green-700 rounded text-xs">{message}</div>
      )}
      {error && (
        <div className="p-2 bg-red-50 text-red-700 rounded text-xs">{error}</div>
      )}

      <p className="text-xs text-gray-400 mt-2">
        导出为 JSON 文件，可跨设备迁移或备份全部数据
      </p>
    </div>
  );
}
