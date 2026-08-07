/** 周目标（对应后端 weekly_goals 表） */
export interface WeeklyGoal {
  id: string;
  userId: string;
  title: string;
  note: string | null;
  /** 截止日期：创建时后端生成（+7 天），不可修改 */
  dueDate: string;
  /** 完成时间：null 表示进行中，非 null 即已归档 */
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type WeeklyGoalStatus = 'active' | 'completed';

export interface CreateWeeklyGoalPayload {
  title: string;
  note?: string;
}
