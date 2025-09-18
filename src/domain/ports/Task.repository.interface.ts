import { Task } from '../entities/Task.entity';
export interface ITaskRepository {
  observeAll?(): any;
  list(): Promise<Task[]>;
  add(title: string): Promise<string>;
  toggle(id: string, done: boolean): Promise<void>;
  remove(id: string): Promise<void>;
}