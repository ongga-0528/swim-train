// ============================================================
// 科学化游泳训练处方生成器 — localStorage 数据层
// ============================================================
import type {
  Athlete,
  TrainingPrescription,
  CustomPreset,
  TrainingRecord,
  ExportData,
} from './types';

const ATHLETES_KEY = 'swim-train-athletes';
const PRESCRIPTIONS_KEY = 'swim-train-prescriptions';
const CUSTOM_PRESETS_KEY = 'swim-train-custom-presets';
const TRAINING_RECORDS_KEY = 'swim-train-records';

// ---------- Athletes ----------

export function loadAthletes(): Athlete[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ATHLETES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAthletes(athletes: Athlete[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ATHLETES_KEY, JSON.stringify(athletes));
}

export function addAthlete(athlete: Athlete): Athlete[] {
  const athletes = loadAthletes();
  athletes.push(athlete);
  saveAthletes(athletes);
  return athletes;
}

export function updateAthlete(id: string, updates: Partial<Athlete>): Athlete[] {
  const athletes = loadAthletes();
  const idx = athletes.findIndex((a) => a.id === id);
  if (idx !== -1) {
    athletes[idx] = { ...athletes[idx], ...updates };
    saveAthletes(athletes);
  }
  return athletes;
}

export function deleteAthlete(id: string): Athlete[] {
  let athletes = loadAthletes();
  athletes = athletes.filter((a) => a.id !== id);
  saveAthletes(athletes);
  const prescriptions = loadPrescriptions().filter((p) => p.athleteId !== id);
  savePrescriptions(prescriptions);
  const records = loadTrainingRecords().filter((r) => r.athleteId !== id);
  saveTrainingRecords(records);
  return athletes;
}

// ---------- Prescriptions ----------

export function loadPrescriptions(): TrainingPrescription[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PRESCRIPTIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function savePrescriptions(prescriptions: TrainingPrescription[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PRESCRIPTIONS_KEY, JSON.stringify(prescriptions));
}

export function addPrescription(prescription: TrainingPrescription): TrainingPrescription[] {
  const prescriptions = loadPrescriptions();
  prescriptions.push(prescription);
  savePrescriptions(prescriptions);
  return prescriptions;
}

export function getPrescriptionsForAthlete(athleteId: string): TrainingPrescription[] {
  return loadPrescriptions().filter((p) => p.athleteId === athleteId);
}

// ---------- Custom Presets ----------

export function loadCustomPresets(): CustomPreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomPresets(presets: CustomPreset[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(presets));
}

export function addCustomPreset(preset: CustomPreset): CustomPreset[] {
  const presets = loadCustomPresets();
  presets.push(preset);
  saveCustomPresets(presets);
  return presets;
}

export function deleteCustomPreset(id: string): CustomPreset[] {
  const presets = loadCustomPresets().filter((p) => p.id !== id);
  saveCustomPresets(presets);
  return presets;
}

// ---------- Training Records (History) ----------

export function loadTrainingRecords(): TrainingRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(TRAINING_RECORDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTrainingRecords(records: TrainingRecord[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TRAINING_RECORDS_KEY, JSON.stringify(records));
}

export function addTrainingRecord(record: TrainingRecord): TrainingRecord[] {
  const records = loadTrainingRecords();
  records.push(record);
  saveTrainingRecords(records);
  return records;
}

export function updateTrainingRecord(id: string, updates: Partial<TrainingRecord>): TrainingRecord[] {
  const records = loadTrainingRecords();
  const idx = records.findIndex((r) => r.id === id);
  if (idx !== -1) {
    records[idx] = { ...records[idx], ...updates };
    saveTrainingRecords(records);
  }
  return records;
}

export function getRecordsForAthlete(athleteId: string): TrainingRecord[] {
  return loadTrainingRecords()
    .filter((r) => r.athleteId === athleteId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// ---------- Import / Export ----------

export function exportAllData(): ExportData {
  return {
    version: 1,
    exportedAt: Date.now(),
    athletes: loadAthletes(),
    prescriptions: loadPrescriptions(),
    customPresets: loadCustomPresets(),
    trainingRecords: loadTrainingRecords(),
  };
}

export function importAllData(data: ExportData): { athletes: number; prescriptions: number; presets: number; records: number } {
  if (data.version !== 1) {
    throw new Error('不支持的数据格式版本');
  }

  // 合并而不是覆盖
  const existingAthletes = loadAthletes();
  const existingIds = new Set(existingAthletes.map((a) => a.id));
  const newAthletes = data.athletes.filter((a) => !existingIds.has(a.id));
  saveAthletes([...existingAthletes, ...newAthletes]);

  const existingPrescriptions = loadPrescriptions();
  const existingPIds = new Set(existingPrescriptions.map((p) => p.id));
  const newPrescriptions = data.prescriptions.filter((p) => !existingPIds.has(p.id));
  savePrescriptions([...existingPrescriptions, ...newPrescriptions]);

  const existingPresets = loadCustomPresets();
  const existingPrIds = new Set(existingPresets.map((p) => p.id));
  const newPresets = data.customPresets.filter((p) => !existingPrIds.has(p.id));
  saveCustomPresets([...existingPresets, ...newPresets]);

  const existingRecords = loadTrainingRecords();
  const existingRIds = new Set(existingRecords.map((r) => r.id));
  const newRecords = data.trainingRecords.filter((r) => !existingRIds.has(r.id));
  saveTrainingRecords([...existingRecords, ...newRecords]);

  return {
    athletes: newAthletes.length,
    prescriptions: newPrescriptions.length,
    presets: newPresets.length,
    records: newRecords.length,
  };
}
