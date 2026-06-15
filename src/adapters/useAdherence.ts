import { useQuery } from '@tanstack/react-query';
import { adherenceApi } from '../infrastructure/api/adherenceApi';

export const useAdherence = (patientId: string) => {
  const {
    data: records = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['adherence', patientId],
    queryFn: () => adherenceApi.getByPatient(patientId),
    enabled: !!patientId,
  });
  return { records, isLoading, error, refetch };
};
