import type { DietPlan } from '../../core/entities/DietPlan';
import type { PatientPlanAssignment } from '../../core/entities/PatientPlanAssignment';
import type { DietPlanRepository } from '../../core/ports/DietPlanRepository';
import { loadFromLocalStorage, saveToLocalStorage } from '../storage/localStorageService';
import { STORAGE_KEYS } from '../storage/storageKeys';

const loadPlans = (): DietPlan[] => {
  const plans = loadFromLocalStorage<DietPlan[]>(STORAGE_KEYS.dietPlans, []);
  return plans.map((p) => {
    const clean = { ...p };
    delete (clean as Record<string, unknown>).patientId;
    return clean;
  });
};
const savePlans = (plans: DietPlan[]): void => saveToLocalStorage(STORAGE_KEYS.dietPlans, plans);

const loadAssignments = (): PatientPlanAssignment[] =>
  loadFromLocalStorage<PatientPlanAssignment[]>(STORAGE_KEYS.planAssignments, []);

const saveAssignments = (assignments: PatientPlanAssignment[]): void =>
  saveToLocalStorage(STORAGE_KEYS.planAssignments, assignments);

export const dietPlanRepository: DietPlanRepository = {
  async getAllByNutritionist(nutritionistId) {
    return loadPlans().filter((plan) => plan.nutritionistId === nutritionistId && !plan.deletedAt);
  },

  async getById(id, nutritionistId) {
    const plans = await this.getAllByNutritionist(nutritionistId);
    return plans.find((plan) => plan.id === id) ?? null;
  },

  async create(plan, nutritionistId) {
    const plans = loadPlans();
    const newPlan: DietPlan = {
      name: plan.name,
      meals: plan.meals,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      nutritionistId,
      deletedAt: null,
    };
    savePlans([...plans, newPlan]);
    return newPlan;
  },

  async update(id, updates, nutritionistId) {
    const plans = loadPlans();
    const index = plans.findIndex(
      (p) => p.id === id && p.nutritionistId === nutritionistId && !p.deletedAt
    );
    if (index === -1) throw new Error('Plan no encontrado o no autorizado.');

    const safeUpdates = { ...updates };
    delete (safeUpdates as Record<string, unknown>).patientId;
    plans[index] = { ...plans[index], ...safeUpdates };
    savePlans(plans);
    return plans[index];
  },

  async delete(id, nutritionistId) {
    const plans = loadPlans();
    const index = plans.findIndex(
      (p) => p.id === id && p.nutritionistId === nutritionistId && !p.deletedAt
    );
    if (index === -1) throw new Error('Plan no encontrado o no autorizado.');

    plans[index] = { ...plans[index], deletedAt: new Date().toISOString() };
    savePlans(plans);

    // RN-080: desactivar asignaciones activas relacionadas
    const assignments = loadAssignments();
    let changed = false;
    for (const a of assignments) {
      if (a.planId === id && a.active) {
        a.active = false;
        a.endedAt = new Date().toISOString();
        changed = true;
      }
    }
    if (changed) saveAssignments(assignments);
  },

  async assignToPatient(planId, patientId, nutritionistId) {
    const plans = loadPlans();
    const planExists = plans.some(
      (p) => p.id === planId && p.nutritionistId === nutritionistId && !p.deletedAt
    );
    if (!planExists) throw new Error('Plan no encontrado o no autorizado.');

    const assignments = loadAssignments();

    // RN-030: desactivar plan activo previo del paciente
    for (const a of assignments) {
      if (a.patientId === patientId && a.nutritionistId === nutritionistId && a.active) {
        a.active = false;
        a.endedAt = new Date().toISOString();
      }
    }

    const newAssignment: PatientPlanAssignment = {
      id: crypto.randomUUID(),
      planId,
      patientId,
      nutritionistId,
      assignedAt: new Date().toISOString(),
      active: true,
      endedAt: null,
    };
    assignments.push(newAssignment);
    saveAssignments(assignments);
    return newAssignment;
  },

  async getAssignmentsByPatient(patientId, nutritionistId) {
    return loadAssignments().filter(
      (a) => a.patientId === patientId && a.nutritionistId === nutritionistId
    );
  },

  async getActiveAssignmentsByPlan(planId, nutritionistId) {
    return loadAssignments().filter(
      (a) => a.planId === planId && a.nutritionistId === nutritionistId && a.active
    );
  },

  async getActivePlanByPatient(patientId, nutritionistId) {
    const assignments = loadAssignments();
    const active = assignments.find(
      (a) => a.patientId === patientId && a.nutritionistId === nutritionistId && a.active
    );
    if (!active) return null;
    return (await this.getById(active.planId, nutritionistId)) ?? null;
  },
};
