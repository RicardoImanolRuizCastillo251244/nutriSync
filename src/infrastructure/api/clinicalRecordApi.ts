import type { ClinicalRecord } from '../../core/entities/ClinicalRecord';

// Clave con la que guardaremos los datos en localStorage
const STORAGE_KEY = 'nutrisync_clinical_records';

// Función para cargar todos los registros desde localStorage
const loadRecords = (): ClinicalRecord[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
};

// Función para guardar todos los registros en localStorage
const saveRecords = (records: ClinicalRecord[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

export const clinicalRecordApi = {
  // Obtener todos los registros de un paciente (por su ID)
  getByPatientId: async (patientId: string): Promise<ClinicalRecord[]> => {
    const records = loadRecords();
    const patientRecords = records.filter((r) => r.patientId === patientId);
    // Simulamos una respuesta de API con un pequeño retraso
    return new Promise((resolve) => {
      setTimeout(() => resolve(patientRecords), 500);
    });
  },

  // Obtener un registro específico por su ID
  getById: async (id: string): Promise<ClinicalRecord | null> => {
    const records = loadRecords();
    const record = records.find((r) => r.id === id);
    return new Promise((resolve) => {
      setTimeout(() => resolve(record || null), 300);
    });
  },

  // Crear un nuevo registro de historia clínica
  create: async (
    record: Omit<ClinicalRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ClinicalRecord> => {
    const records = loadRecords();
    const now = new Date().toISOString();
    const newRecord: ClinicalRecord = {
      ...record,
      id: crypto.randomUUID(), // genera un ID único
      createdAt: now,
      updatedAt: now,
    };
    records.push(newRecord);
    saveRecords(records);
    return new Promise((resolve) => {
      setTimeout(() => resolve(newRecord), 500);
    });
  },

  // Actualizar un registro existente
  update: async (
    id: string,
    updates: Partial<Omit<ClinicalRecord, 'id' | 'createdAt'>>
  ): Promise<ClinicalRecord> => {
    const records = loadRecords();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Registro no encontrado');

    const updatedRecord = {
      ...records[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    records[index] = updatedRecord;
    saveRecords(records);
    return new Promise((resolve) => {
      setTimeout(() => resolve(updatedRecord), 500);
    });
  },

  // Eliminar un registro (opcional, por si lo necesitas)
  delete: async (id: string): Promise<void> => {
    const records = loadRecords();
    const filtered = records.filter((r) => r.id !== id);
    saveRecords(filtered);
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 300);
    });
  },
};
