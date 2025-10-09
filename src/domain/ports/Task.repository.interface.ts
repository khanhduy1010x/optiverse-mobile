import { Task, TaskInput } from '../entities/Task.entity';
export interface ITaskRepository {
  observeAll?(): any;
  list(): Promise<Task[]>;
  get(id: string): Promise<Task>;
  create(input: TaskInput): Promise<{ taskId: string, eventId: string }>;
  update(id: string, input: TaskInput): Promise<{ taskId: string, eventId: string }>;
  delete(id: string): Promise<void>;
}