import type { DietPlan } from '../entities/DietPlan';
import type { PatientPlanAssignment } from '../entities/PatientPlanAssignment';

export interface DietPlanRepository {
  getAllByNutritionist(nutritionistId: string): Promise<DietPlan[]>;
  getById(id: string, nutritionistId: string): Promise<DietPlan | null>;
  create(
    plan: Omit<DietPlan, 'id' | 'createdAt' | 'nutritionistId'>,
    nutritionistId: string
  ): Promise<DietPlan>;
  update(id: string, updates: Partial<DietPlan>, nutritionistId: string): Promise<DietPlan>;
  delete(id: string, nutritionistId: string): Promise<void>;
  /**
   * Asigna un plan a un paciente. Si el paciente ya tiene un plan activo, lo desactiva.
   * No modifica el plan en sí, solo crea/actualiza asignaciones.
   */
  assignToPatient(
    planId: string,
    patientId: string,
    nutritionistId: string
  ): Promise<PatientPlanAssignment>;
  /** Obtiene todas las asignaciones de un paciente (activas e inactivas) */
  getAssignmentsByPatient(
    patientId: string,
    nutritionistId: string
  ): Promise<PatientPlanAssignment[]>;
  /** Obtiene todas las asignaciones activas de un plan específico */
  getActiveAssignmentsByPlan(
    planId: string,
    nutritionistId: string
  ): Promise<PatientPlanAssignment[]>;
  /** Obtiene el plan activo de un paciente, o null si no tiene */
  getActivePlanByPatient(patientId: string, nutritionistId: string): Promise<DietPlan | null>;
}
