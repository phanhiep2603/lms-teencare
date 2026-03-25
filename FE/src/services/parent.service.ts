import api from './api';
import { ApiResponse, CreateParentDto, Parent } from '../types';

export const parentService = {
  create: async (data: CreateParentDto): Promise<Parent> => {
    const res = await api.post<ApiResponse<Parent>>('/api/parents', data);
    return res.data.data;
  },
  getAll: async (): Promise<Parent[]> => {
    const res = await api.get<ApiResponse<Parent[]>>('/api/parents');
    return res.data.data;
  },
  getById: async (id: string): Promise<Parent> => {
    const res = await api.get<ApiResponse<Parent>>(`/api/parents/${id}`);
    return res.data.data;
  },
};
