import { useQuery } from '@tanstack/react-query';
import { foodApi } from '../infrastructure/api/foodApi';

export const useFoods = () => {
  const {
    data: foods = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['foods'],
    queryFn: foodApi.getAll,
  });
  return { foods, isLoading, error };
};
