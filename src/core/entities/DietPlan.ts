import type { Meal } from './Meal';

/**
 * Representa un plan de dieta (plantilla) creado por un nutriólogo.
 * La asignación a pacientes se gestiona exclusivamente mediante `PatientPlanAssignment`.
 */
export interface DietPlan {
  id: string;
  name: string;
  createdAt: string;
  nutritionistId: string;
  deletedAt?: string | null; // soft delete
  meals: Meal[];
}
