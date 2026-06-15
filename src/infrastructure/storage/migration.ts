import type { DietPlan } from '../../core/entities/DietPlan';
import type { PatientPlanAssignment } from '../../core/entities/PatientPlanAssignment';
import { loadFromLocalStorage, saveToLocalStorage } from './localStorageService';
import { STORAGE_KEYS } from './storageKeys';

/**
 * Migra los planes existentes que tengan `patientId` (campo obsoleto)
 * a asignaciones formales en `PatientPlanAssignment`.
 *
 * - Recorre todos los planes con `patientId`.
 * - Crea una `PatientPlanAssignment` activa por cada uno.
 * - Elimina el campo `patientId` del plan.
 * - Guarda ambas colecciones actualizadas.
 *
 * Esta función es idempotente: si ya se ejecutó, no hace nada.
 * Solo se ejecuta si hay planes con el campo `patientId` presente.
 */
export function migrateDeprecatedPatientId(): void {
  const MIGRATION_KEY = 'nutrisync_migration_patientid_v1';
  const alreadyMigrated = localStorage.getItem(MIGRATION_KEY);
  if (alreadyMigrated === 'done') return;

  const plans = loadFromLocalStorage<DietPlan[]>(STORAGE_KEYS.dietPlans, []);
  const assignments = loadFromLocalStorage<PatientPlanAssignment[]>(
    STORAGE_KEYS.planAssignments,
    []
  );

  // Detectar si hay planes con `patientId` (campo obsoleto)
  type LegacyPlan = DietPlan & { patientId?: string };
  const hasLegacyPlans = plans.some((p) => {
    const legacy = p as LegacyPlan;
    return legacy.patientId && legacy.patientId.length > 0;
  });

  if (!hasLegacyPlans) {
    localStorage.setItem(MIGRATION_KEY, 'done');
    return;
  }

  const updatedPlans: DietPlan[] = [];
  const newAssignments: PatientPlanAssignment[] = [...assignments];

  for (const plan of plans) {
    const legacy = plan as LegacyPlan;

    if (legacy.patientId && legacy.patientId.length > 0) {
      // Crear asignación activa
      const alreadyAssigned = newAssignments.some(
        (a) => a.planId === plan.id && a.patientId === legacy.patientId && a.active
      );

      if (!alreadyAssigned) {
        newAssignments.push({
          id: crypto.randomUUID(),
          planId: plan.id,
          patientId: legacy.patientId!,
          nutritionistId: plan.nutritionistId,
          assignedAt: plan.createdAt,
          active: true,
          endedAt: null,
        });
      }

      // Eliminar el campo patientId del plan
      const { ...cleanPlan } = legacy;
      delete (cleanPlan as Record<string, unknown>).patientId;
      updatedPlans.push(cleanPlan as DietPlan);
    } else {
      // Si ya no tiene patientId, asegurarse de que esté limpio
      const clean = { ...plan };
      delete (clean as Record<string, unknown>).patientId;
      updatedPlans.push(clean as DietPlan);
    }
  }

  saveToLocalStorage(STORAGE_KEYS.dietPlans, updatedPlans);
  saveToLocalStorage(STORAGE_KEYS.planAssignments, newAssignments);
  localStorage.setItem(MIGRATION_KEY, 'done');
}
