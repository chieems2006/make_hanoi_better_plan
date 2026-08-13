import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys.constants';
import { categoryService } from '@/services/category.service';

export function useCategories() {
  return useQuery({
    queryKey: QUERY_KEYS.categories.all,
    queryFn: categoryService.getActive,
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });
}
