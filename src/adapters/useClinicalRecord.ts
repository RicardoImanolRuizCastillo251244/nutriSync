import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clinicalRecordApi } from '../infrastructure/api/clinicalRecordApi';
import type { ClinicalRecord } from '../core/entities/ClinicalRecord';

export const useClinicalRecord = (patientId: string) => {
  const queryClient = useQueryClient();

  // Cargar los registros del paciente (puede tener múltiples consultas)
  const {
    data: records,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['clinicalRecords', patientId],
    queryFn: () => clinicalRecordApi.getByPatientId(patientId),
    enabled: !!patientId, // solo se ejecuta si hay patientId
  });

  // Mutación para crear un nuevo registro
  const createRecord = useMutation({
    mutationFn: (newRecord: Omit<ClinicalRecord, 'id' | 'createdAt' | 'updatedAt'>) =>
      clinicalRecordApi.create(newRecord),
    onSuccess: () => {
      // Invalida la consulta para refrescar los datos
      queryClient.invalidateQueries({ queryKey: ['clinicalRecords', patientId] });
    },
  });

  // Mutación para actualizar un registro existente
  const updateRecord = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ClinicalRecord> }) =>
      clinicalRecordApi.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clinicalRecords', patientId] });
    },
  });

  // El registro más reciente (asumimos que quieres trabajar con la última consulta)
  const latestRecord = records?.[0] ?? null;

  return {
    latestRecord,
    isLoading,
    error,
    createRecord: createRecord.mutate,
    updateRecord: updateRecord.mutate,
    isCreating: createRecord.isPending,
    isUpdating: updateRecord.isPending,
  };
};
