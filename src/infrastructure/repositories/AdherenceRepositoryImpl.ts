import type { AdherenceRecord } from '../../core/entities/AdherenceRecord';
import type { AdherenceRepository } from '../../core/ports/AdherenceRepository';
import { loadFromLocalStorage, saveToLocalStorage } from '../storage/localStorageService';
import { STORAGE_KEYS } from '../storage/storageKeys';

const generateMockData = (patientId: string, days = 30): AdherenceRecord[] => {
  const records: AdherenceRecord[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const randomFactor = (base: number) => Math.min(1, Math.max(0.3, base + (Math.random() - 0.5) * 0.3));
    const mealFactor = randomFactor(date.getDay() === 0 || date.getDay() === 6 ? 0.6 : 0.8);
    const waterFactor = randomFactor(0.7);
    const moodFactor = randomFactor(0.8);
    records.push({
      id: `${patientId}_${dateStr}`,
      patientId,
      date: dateStr,
      mealCompliance: Math.round(5 * mealFactor),
      waterIntake: Math.round(8 * waterFactor),
      mood: Math.floor(1 + 4 * moodFactor),
      medicationsTaken: Math.random() > 0.2,
    });
  }
  return records;
};

const loadAdherence = (): AdherenceRecord[] => {
  const stored = loadFromLocalStorage<AdherenceRecord[]>(STORAGE_KEYS.adherence, []);
  if (stored.length > 0) return stored;
  const initial = [...generateMockData('1', 30), ...generateMockData('2', 30)];
  saveToLocalStorage(STORAGE_KEYS.adherence, initial);
  return initial;
};

export const adherenceRepository: AdherenceRepository = {
  async getByPatient(patientId) {
    const all = loadAdherence();
    return all.filter((record) => record.patientId === patientId);
  },

  async update(record) {
    const all = loadAdherence();
    const index = all.findIndex((item) => item.id === record.id);
    if (index !== -1) {
      all[index] = record;
    } else {
      all.push(record);
    }
    saveToLocalStorage(STORAGE_KEYS.adherence, all);
    return record;
  },
};
