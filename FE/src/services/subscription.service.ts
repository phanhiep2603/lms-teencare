import api from './api';
import { ApiResponse, CreateSubscriptionDto, Subscription } from '../types';

export const subscriptionService = {
  create: async (data: CreateSubscriptionDto): Promise<Subscription> => {
    const res = await api.post<ApiResponse<Subscription>>('/api/subscriptions', data);
    return res.data.data;
  },
  getById: async (id: string): Promise<Subscription> => {
    const res = await api.get<ApiResponse<Subscription>>(`/api/subscriptions/${id}`);
    return res.data.data;
  },
  useSession: async (id: string): Promise<Subscription> => {
    const res = await api.patch<ApiResponse<Subscription>>(`/api/subscriptions/${id}/use`);
    return res.data.data;
  },
  getByStudent: async (studentId: string): Promise<Subscription[]> => {
    const res = await api.get<ApiResponse<Subscription[]>>(`/api/students/${studentId}/subscriptions`);
    return res.data.data;
  },
};
