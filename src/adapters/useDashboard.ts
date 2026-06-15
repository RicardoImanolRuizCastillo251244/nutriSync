import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../infrastructure/api/dashboardApi';

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardApi.getStats,
  });
};

export const useRecentPatients = () => {
  return useQuery({
    queryKey: ['recentPatients'],
    queryFn: dashboardApi.getRecentPatients,
  });
};
