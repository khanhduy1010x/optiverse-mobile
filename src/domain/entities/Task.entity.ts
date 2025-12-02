import { Tag } from './Tag.entity';

export enum TaskStatusType {
  pending = 'pending',
  completed = 'completed',
  overdue = 'overdue'
}

export enum TaskPriorityType {
  low = 'low',
  medium = 'medium',
  high = 'high'
}

export enum EventRepeatType {
  none = 'none',
  daily = 'daily',
  weekly = 'weekly',
  monthly = 'monthly',
  yearly = 'yearly'
}

export type Task = {
  id: string; 
  title: string;
  description: string;
  status: TaskStatusType;
  priority: TaskPriorityType;
  createdAt: number;
  updatedAt: number;

  taskEvents: TaskEvent[];
  tags?: Tag[];
};

export type TaskEvent = {
  id: string;
  taskId: string;
  startTime: number;
  endTime: number;
  repeatType: EventRepeatType;
  repeatDays: number[];
  updatedAt: number;
}

export type TaskInput = {
  title: string;
  description?: string;
  status: TaskStatusType;
  priority: TaskPriorityType;
  startTime?: number;
  endTime?: number;
  repeatType?: EventRepeatType;
  repeatDays?: number[];
  tags?: string[]; // tag ids
}