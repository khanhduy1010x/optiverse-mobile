import { Q } from '@nozbe/watermelondb';
import { v4 as uuidv4 } from 'uuid';
import { ITaskRepository } from '@/domain/ports/Task.repository.interface';
import { EventRepeatType, Task, TaskInput, TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';
import { wmelonDb } from './database';
import TaskModel, { TaskEventModel } from './models/Task.model';

export class TaskRepository implements ITaskRepository {
  private col = wmelonDb.get<TaskModel>('tasks');
  private eventCol = wmelonDb.get<TaskEventModel>('task_events');

  observeAll() {
    return this.col.query(Q.sortBy('updated_at', Q.desc)).observeWithColumns(['updated_at']);
  }

  async list(): Promise<Task[]> {
    const rows = await this.col.query(Q.sortBy('updated_at', Q.desc)).fetch();

    const results = await Promise.all(
      rows.map(async (m) => {
        const events = await m.taskEvents.fetch();
        return {
          id: m.id,
          title: m.title,
          description: m.description,
          status: m.status,
          priority: m.priority,
          updatedAt: m.updatedAt,
          taskEvents: events.map((ev: TaskEventModel) => ({
            id: ev.id,
            startTime: ev.startTime,
            endTime: ev.endTime,
            repeatType: ev.repeatType,
            repeatDays: ev.repeatDays,
            taskId: ev.taskId,
            updatedAt: ev.updatedAt
          }))
        }
      })
    )

    return results;
  }

  async get(id: string): Promise<Task> {
    const task = await this.col.find(id);
    const taskEvents = await this.eventCol.query(
      Q.sortBy('updated_at', Q.desc),
      Q.where('task_id', id)
    ).fetch();

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      taskEvents: taskEvents.map((ev) => ({
        id: ev.id,
        taskId: ev.taskId,
        startTime: ev.startTime,
        endTime: ev.endTime,
        repeatType: ev.repeatType,
        repeatDays: ev.repeatDays,
        updatedAt: ev.updatedAt
      })),
      updatedAt: task.updatedAt
    }
  }

  async create(input: TaskInput): Promise<{ taskId: string; eventId: string }> {
    const taskId = uuidv4();
    const eventId = uuidv4();
    const now = Date.now();

    const taskRec = this.col.prepareCreate((rec: TaskModel) => {
      (rec as any)._raw.id = taskId;
      rec.title = input.title;
      rec.description = input.description ?? '';
      rec.priority = input.priority;
      rec.status = input.status;
      rec.updatedAt = now;
    })


    const eventRec = this.eventCol.prepareCreate((rec: TaskEventModel) => {
      (rec as any)._raw.id = eventId;
      rec.startTime = input.startTime ?? now;
      rec.endTime = input.endTime ?? now + 7 * 24 * 60 * 60 * 1000;
      rec.repeatType = input.repeatType ?? EventRepeatType.none;
      rec.repeatDaysRaw = JSON.stringify(input.repeatDays ?? []);
      rec.updatedAt = now;

      (rec as any)._raw.task_id = taskId;
    })

    await wmelonDb.write(async () => {
      await wmelonDb.batch(taskRec, eventRec);
    });

    return { taskId, eventId };
  }

  async update(id: string, input: TaskInput): Promise<{ taskId: string; eventId: string }> {
    const now = Date.now();

    const task = await this.col.find(id);
    const existingEvent = await this.eventCol
      .query(Q.where('task_id', id))
      .fetch()
      .then(rows => rows[0] ?? null)

    let eventId = existingEvent?.id ?? uuidv4();

    const taskPatch = task.prepareUpdate((rec: TaskModel) => {
      rec.title = input.title;
      rec.description = input.description ?? '';
      rec.priority = input.priority;
      rec.status = input.status;
      rec.updatedAt = now;
    })

    let eventRec;
    if (existingEvent) {
      eventRec = existingEvent.prepareUpdate((rec: TaskEventModel) => {
        rec.startTime = input.startTime ?? 0;
        rec.endTime = input.endTime ?? 0;
        rec.repeatType = input.repeatType ?? EventRepeatType.none;
        rec.repeatDaysRaw = JSON.stringify(input.repeatDays ?? []);
        rec.updatedAt = now;
      })

      eventId = existingEvent.id;
    } else {
      eventRec = this.eventCol.prepareCreate((rec: TaskEventModel) => {
        (rec as any)._raw.id = eventId;
        rec.startTime = input.startTime ?? 0;
        rec.endTime = input.endTime ?? 0;
        rec.repeatType = input.repeatType ?? EventRepeatType.none;
        rec.repeatDaysRaw = JSON.stringify(input.repeatDays ?? []);
        rec.updatedAt = now;

        (rec as any)._raw.task_id = id;
      })
    }

    await wmelonDb.write(async () => {
      await wmelonDb.batch(taskPatch, eventRec);
    })

    return { taskId: id, eventId };
  }

  async delete(id: string): Promise<void> {
    const task = await this.col.find(id);
    const events = await this.eventCol.query(Q.where('task_id', id)).fetch();

    await wmelonDb.write(async () => {
      const deletions = [
        ...events.map(ev => ev.prepareDestroyPermanently()),
        task.prepareDestroyPermanently(),
      ];
      await wmelonDb.batch(...deletions);
    });
  }
}