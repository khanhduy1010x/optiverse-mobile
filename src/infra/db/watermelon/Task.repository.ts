import { Q } from '@nozbe/watermelondb';
import { v4 as uuidv4 } from 'uuid';
import { ITaskRepository } from '@/domain/ports/Task.repository.interface';
import { Task } from '@/domain/entities/Task.entity';
import { wmelonDb } from './database';
import TaskModel from './models/Task.model';

export class TaskRepository implements ITaskRepository {
  private col = wmelonDb.get<TaskModel>('tasks');

  observeAll() {
    return this.col.query(Q.sortBy('updated_at', Q.desc)).observeWithColumns(['status', 'updated_at']);
  }

  async list(): Promise<Task[]> {
    const rows = await this.col.query(Q.sortBy('updated_at', Q.desc)).fetch();
    return rows.map(m => ({ id: m.id, title: m.title, status: m.status, updatedAt: m.updatedAt }));
  }

  async add(title: string): Promise<string> {
    const id = uuidv4();
    const now = Date.now();

    await wmelonDb.write(async () => {
      await this.col.create((rec: any) => {
        rec._raw.id = id;              
        rec.title = title;
        rec.status = 'pending';
        rec.updatedAt = now;
      });
    });

    return id;
  }

  async toggle(id: string, done: boolean): Promise<void> {
    const rec = await this.col.find(id);

    await wmelonDb.write(async () => {
      await rec.update((r: any) => {
        r.status = done ? 'completed' : 'pending';
        r.updatedAt = Date.now();
      });
    });
  }

  async remove(id: string): Promise<void> {
    const rec = await this.col.find(id);

    await wmelonDb.write(async () => {
      await rec.destroyPermanently();
    });
  }
}