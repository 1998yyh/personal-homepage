import api from './api';
import type { CreateWeeklyGoalPayload, WeeklyGoal, WeeklyGoalStatus } from '../types/weekly-goal';

export const weeklyGoalsApi = {
  /** 列表（需登录）：active 按截止日升序，completed 按完成时间倒序 */
  getAll: async (status: WeeklyGoalStatus) => {
    const { data } = await api.get<WeeklyGoal[]>('/weekly-goals', { params: { status } });
    return data;
  },

  /** 创建（需登录）：截止日期由后端生成（创建时间 + 7 天） */
  create: async (payload: CreateWeeklyGoalPayload) => {
    const { data } = await api.post<WeeklyGoal>('/weekly-goals', payload);
    return data;
  },

  /** 完成并归档（需登录） */
  complete: async (id: string) => {
    const { data } = await api.patch<WeeklyGoal>(`/weekly-goals/${id}/complete`);
    return data;
  },

  /** 撤销完成，退回进行中（需登录） */
  uncomplete: async (id: string) => {
    const { data } = await api.patch<WeeklyGoal>(`/weekly-goals/${id}/uncomplete`);
    return data;
  },

  /** 软删除（需登录）：进行中与已归档的均可删 */
  remove: async (id: string) => {
    await api.delete(`/weekly-goals/${id}`);
  },
};

export default weeklyGoalsApi;
