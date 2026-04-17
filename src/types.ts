export type Priority = 'low' | 'medium' | 'high';

export type Category = 'Work' | 'Personal' | 'Aura' | 'Urgent' | 'Health';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate?: string;
  createdAt: string;
  subtasks?: Subtask[];
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface UserStats {
  completedToday: number;
  totalTasks: number;
  streak: number;
}
