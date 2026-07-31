import { api } from './api';
import type { ApiResponse } from '@/types/api.types';

export interface CategoryDTO {
  id: string;
  code: string;
  name: string;
  color: string;
  icon?: string;
}

export const categoryService = {
  async getActive() {
    const response = await api.get<ApiResponse<CategoryDTO[]>>('/categories');
    return response.data.data;
  },
};
