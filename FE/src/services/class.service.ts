import api from './api';
import { ApiResponse, Class, CreateClassDto, DayOfWeek } from '../types';

export const classService = {
  create: async (data: CreateClassDto): Promise<Class> => {
    const res = await api.post<ApiResponse<Class>>('/api/classes', data);
    return res.data.data;
  },
  getAll: async (): Promise<Class[]> => {
    const res = await api.get<ApiResponse<Class[]>>('/api/classes');
    return res.data.data;
  },
  getByDay: async (day: DayOfWeek): Promise<Class[]> => {
    const res = await api.get<ApiResponse<Class[]>>(`/api/classes?day=${day}`);
    return res.data.data;
  },
  getById: async (id: string): Promise<Class> => {
    const res = await api.get<ApiResponse<Class>>(`/api/classes/${id}`);
    return res.data.data;
  },
};
