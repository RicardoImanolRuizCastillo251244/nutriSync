import type { Patient } from '../../core/entities/Patient';
import type { PatientRepository } from '../../core/ports/PatientRepository';
import { loadFromLocalStorage, saveToLocalStorage } from '../storage/localStorageService';
import { STORAGE_KEYS } from '../storage/storageKeys';
import type { PatientPlanAssignment } from '../../core/entities/PatientPlanAssignment';

const loadAssignments = (): PatientPlanAssignment[] =>
  loadFromLocalStorage<PatientPlanAssignment[]>(STORAGE_KEYS.planAssignments, []);

export const patientRepository: PatientRepository = {
  async getAllByNutritionist(nutritionistId) {
    const patients = loadFromLocalStorage<Patient[]>(STORAGE_KEYS.patients, []);
    return patients.filter((patient) => patient.nutritionistId === nutritionistId);
  },

  async getById(id, nutritionistId) {
    const patients = await this.getAllByNutritionist(nutritionistId);
    return patients.find((patient) => patient.id === id);
  },

  async create(patient, nutritionistId) {
    const patients = loadFromLocalStorage<Patient[]>(STORAGE_KEYS.patients, []);
    const newPatient: Patient = {
      ...patient,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      nutritionistId,
    };
    saveToLocalStorage(STORAGE_KEYS.patients, [...patients, newPatient]);
    return newPatient;
  },

  async update(id, updates, nutritionistId) {
    const patients = loadFromLocalStorage<Patient[]>(STORAGE_KEYS.patients, []);
    const index = patients.findIndex(
      (patient) => patient.id === id && patient.nutritionistId === nutritionistId
    );
    if (index === -1) {
      throw new Error('Paciente no encontrado o no autorizado.');
    }
    const updated = { ...patients[index], ...updates };
    patients[index] = updated;
    saveToLocalStorage(STORAGE_KEYS.patients, patients);
    return updated;
  },

  async delete(id, nutritionistId) {
    const patients = loadFromLocalStorage<Patient[]>(STORAGE_KEYS.patients, []);
    const activeAssignments = loadAssignments().filter(
      (assignment) => assignment.patientId === id && assignment.nutritionistId === nutritionistId && assignment.active
    );
    if (activeAssignments.length > 0) {
      throw new Error('No se puede eliminar el paciente mientras tenga planes activos.');
    }
    saveToLocalStorage(
      STORAGE_KEYS.patients,
      patients.filter((patient) => !(patient.id === id && patient.nutritionistId === nutritionistId))
    );
  },
};
