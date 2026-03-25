import api from './api';
import { ApiResponse, RegisterResponse, Registration } from '../types';

export const registrationService = {
  register: async (classId: string, studentId: string): Promise<RegisterResponse> => {
    const res = await api.post<ApiResponse<RegisterResponse>>(`/api/classes/${classId}/register`, {
      student_id: studentId,
    });
    return res.data.data;
  },
  cancel: async (id: string): Promise<{ message: string; refunded: boolean }> => {
    const res = await api.delete<ApiResponse<{ message: string; refunded: boolean }>>(`/api/registrations/${id}`);
    return res.data.data;
  },
  getByStudent: async (studentId: string): Promise<Registration[]> => {
    const res = await api.get<ApiResponse<Registration[]>>(`/api/students/${studentId}/registrations`);
    return res.data.data;
  },
  getByClass: async (classId: string): Promise<Registration[]> => {
    const res = await api.get<ApiResponse<Registration[]>>(`/api/classes/${classId}/registrations`);
    return res.data.data;
  },
};
