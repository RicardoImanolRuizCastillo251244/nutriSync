import { useQuery } from '@tanstack/react-query';
import { dietPlanRepository } from '../infrastructure/repositories/DietPlanRepositoryImpl';
import { useAuth } from '../presentation/contexts/AuthContext';

/**
 * Obtiene el plan de dieta activo asignado a un paciente.
 * Según RN-030: Un paciente solo puede tener UN plan activo a la vez.
 *
 * @param patientId ID del paciente para consultar su plan activo
 * @returns Query con el plan activo del paciente, o null si no tiene ninguno
 */
export const usePatientActivePlan = (patientId: string) => {
  const { user } = useAuth();
  const nutritionistId = user?.id ?? '';

  return useQuery({
    queryKey: ['activePlan', patientId, nutritionistId],
    queryFn: async () => {
      if (!nutritionistId || !patientId) return null;
      return dietPlanRepository.getActivePlanByPatient(patientId, nutritionistId);
    },
    enabled: !!nutritionistId && !!patientId,
  });
};
