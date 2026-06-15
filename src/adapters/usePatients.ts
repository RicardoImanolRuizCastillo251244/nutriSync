import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientRepository } from '../infrastructure/repositories/PatientRepositoryImpl';
import type { Patient } from '../core/entities/Patient';
import { useAuth } from '../presentation/contexts/AuthContext';

export const usePatients = () => {
  const { user } = useAuth();
  const nutritionistId = user?.id ?? '';
  const queryClient = useQueryClient();

  const {
    data: patients = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['patients', nutritionistId],
    queryFn: async () => {
      if (!nutritionistId) return [];
      return patientRepository.getAllByNutritionist(nutritionistId);
    },
    enabled: !!nutritionistId,
  });

  const createPatientMutation = useMutation({
    mutationFn: (newPatient: Omit<Patient, 'id' | 'createdAt' | 'nutritionistId'>) =>
      patientRepository.create(newPatient, nutritionistId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients', nutritionistId] }),
  });

  const updatePatient = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Patient> }) =>
      patientRepository.update(id, updates, nutritionistId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients', nutritionistId] }),
  });

  const deletePatient = useMutation({
    mutationFn: (id: string) => patientRepository.delete(id, nutritionistId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients', nutritionistId] }),
  });

  return {
    patients,
    isLoading,
    error,
    createPatient: createPatientMutation.mutateAsync,
    createPatientMutation,
    updatePatient,
    deletePatient,
  };
};
