import type { Medication } from '../../core/entities/Medication';
import type { MedicationRepository } from '../../core/ports/MedicationRepository';
import { loadFromLocalStorage, saveToLocalStorage } from '../storage/localStorageService';
import { STORAGE_KEYS } from '../storage/storageKeys';

const loadMedications = (): Medication[] =>
  loadFromLocalStorage<Medication[]>(STORAGE_KEYS.medications, []);
const saveMedications = (items: Medication[]): void =>
  saveToLocalStorage(STORAGE_KEYS.medications, items);

export const medicationRepository: MedicationRepository = {
  async getAllByNutritionist(nutritionistId) {
    return loadMedications().filter((item) => item.nutritionistId === nutritionistId);
  },

  async getAllByPatient(patientId, nutritionistId) {
    return loadMedications().filter(
      (item) => item.patientId === patientId && item.nutritionistId === nutritionistId
    );
  },

  async create(medication, nutritionistId) {
    const items = loadMedications();
    const created: Medication = {
      ...medication,
      id: crypto.randomUUID(),
      nutritionistId,
      active: true,
      createdAt: new Date().toISOString(),
    };
    saveMedications([...items, created]);
    return created;
  },

  async update(id, updates, nutritionistId) {
    const items = loadMedications();
    const index = items.findIndex(
      (item) => item.id === id && item.nutritionistId === nutritionistId
    );
    if (index === -1) {
      throw new Error('Medicamento no encontrado o no autorizado.');
    }
    const updated = { ...items[index], ...updates };
    items[index] = updated;
    saveMedications(items);
    return updated;
  },

  async delete(id, nutritionistId) {
    const items = loadMedications();
    saveMedications(
      items.filter((item) => !(item.id === id && item.nutritionistId === nutritionistId))
    );
  },
};
