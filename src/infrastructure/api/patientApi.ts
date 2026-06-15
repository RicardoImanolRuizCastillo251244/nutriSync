import type { Patient } from '../../core/entities/Patient';

const STORAGE_KEY = 'nutrisync_patients';

const loadPatients = (): Patient[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  // Datos iniciales vacíos, pero podríamos poner algunos de ejemplo con nutritionistId 'n1'
  return [];
};

const savePatients = (patients: Patient[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
};

export const patientApi = {
  getAll: async (nutritionistId: string): Promise<Patient[]> => {
    const all = loadPatients();
    return new Promise((resolve) =>
      setTimeout(() => resolve(all.filter((p) => p.nutritionistId === nutritionistId)), 200)
    );
  },
  getById: async (id: string, nutritionistId: string): Promise<Patient | undefined> => {
    const patients = await patientApi.getAll(nutritionistId);
    return patients.find((p) => p.id === id);
  },
  create: async (
    patient: Omit<Patient, 'id' | 'createdAt' | 'nutritionistId'>,
    nutritionistId: string
  ): Promise<Patient> => {
    const patients = loadPatients();
    const newPatient: Patient = {
      ...patient,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      nutritionistId,
    };
    patients.push(newPatient);
    savePatients(patients);
    return newPatient;
  },
  update: async (
    id: string,
    updates: Partial<Patient>,
    nutritionistId: string
  ): Promise<Patient> => {
    const patients = loadPatients();
    const index = patients.findIndex((p) => p.id === id && p.nutritionistId === nutritionistId);
    if (index === -1) throw new Error('Paciente no encontrado o no autorizado');
    const updated = { ...patients[index], ...updates };
    patients[index] = updated;
    savePatients(patients);
    return updated;
  },
  delete: async (id: string, nutritionistId: string): Promise<void> => {
    const patients = loadPatients();
    const filtered = patients.filter((p) => !(p.id === id && p.nutritionistId === nutritionistId));
    savePatients(filtered);
  },
};
