import api from './api';
import { ApiResponse, CreateStudentDto, Student } from '../types';

export const studentService = {
  create: async (data: CreateStudentDto): Promise<Student> => {
    const res = await api.post<ApiResponse<Student>>('/api/students', data);
    return res.data.data;
  },
  getAll: async (): Promise<Student[]> => {
    const res = await api.get<ApiResponse<Student[]>>('/api/students');
    return res.data.data;
  },
  getById: async (id: string): Promise<Student> => {
    const res = await api.get<ApiResponse<Student>>(`/api/students/${id}`);
    return res.data.data;
  },
};
