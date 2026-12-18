export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string; // ISO
  tags: string[];
  createdAt: string;
  completedAt?: string;
}

export type Theme = 'light' | 'dark';

export interface FilterState {
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
  search: string;
}