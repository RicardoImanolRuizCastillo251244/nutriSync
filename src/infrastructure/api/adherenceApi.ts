import type { AdherenceRecord } from '../../core/entities/AdherenceRecord';

// Genera datos simulados para los últimos 7 días para un paciente
const generateMockData = (patientId: string, days = 7): AdherenceRecord[] => {
  const records: AdherenceRecord[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    // Simular variación aleatoria pero realista
    const randomFactor = () => {
      // Hacemos que los fines de semana tengan menor adherencia
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const base = isWeekend ? 0.6 : 0.8;
      return Math.min(1, Math.max(0.3, base + (Math.random() - 0.5) * 0.3));
    };
    const mealFactor = randomFactor();
    const waterFactor = randomFactor();
    const moodFactor = randomFactor();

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

// Almacenamiento simulado en localStorage (para persistir si se edita)
const STORAGE_KEY = 'nutrisync_adherence';

const loadAllRecords = (): AdherenceRecord[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  // Datos iniciales para pacientes con IDs 1 y 2 (los que tenemos por defecto)
  const initialRecords = [...generateMockData('1', 14), ...generateMockData('2', 14)];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialRecords));
  return initialRecords;
};

export const adherenceApi = {
  getByPatient: async (patientId: string): Promise<AdherenceRecord[]> => {
    const all = loadAllRecords();
    return all.filter((r) => r.patientId === patientId);
  },
  // Opcional: actualizar un registro (si se permite edición manual)
  update: async (record: AdherenceRecord): Promise<AdherenceRecord> => {
    const all = loadAllRecords();
    const index = all.findIndex((r) => r.id === record.id);
    if (index !== -1) all[index] = record;
    else all.push(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return record;
  },
};
