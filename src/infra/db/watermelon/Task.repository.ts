import { Q } from '@nozbe/watermelondb';
import { v4 as uuidv4 } from 'uuid';
import { ITaskRepository } from '@/domain/ports/Task.repository.interface';
import { EventRepeatType, Task, TaskInput, TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';
import { wmelonDb } from './database';
import TaskModel, { TaskEventModel } from './models/Task.model';
import TagModel from './models/Tag.model';
import TaskTagModel from './models/TaskTag.model';

export class TaskRepository implements ITaskRepository {
  private col = wmelonDb.get<TaskModel>('tasks');
  private eventCol = wmelonDb.get<TaskEventModel>('task_events');
  private tagCol = wmelonDb.get<TagModel>('tags');
  private pivotCol = wmelonDb.get<TaskTagModel>('task_tags');

  observeAll() {
    return this.col.query(Q.sortBy('updated_at', Q.desc)).observeWithColumns(['updated_at']);
  }

  async list(): Promise<Task[]> {
    const rows = await this.col.query(Q.sortBy('created_at', Q.desc)).fetch();

    const results = await Promise.all(
      rows.map(async (m) => {
        const events = await m.taskEvents.fetch();
        // fetch tags via pivot
        const pivots = await this.pivotCol.query(Q.where('task_id', m.id)).fetch();
        const tagIds = pivots.map(p => p.tagId);
        const tags = await Promise.all(tagIds.map(async (tid) => {
          try { const t = await this.tagCol.find(tid); return { id: t.id, title: t.title, color: (t as any).color, updatedAt: t.updatedAt }; } catch { return null; }
        }));

        return {
          id: m.id,
          title: m.title,
          description: m.description,
          status: m.status,
          priority: m.priority,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
          taskEvents: events.map((ev: TaskEventModel) => ({
            id: ev.id,
            startTime: ev.startTime,
            endTime: ev.endTime,
            repeatType: ev.repeatType,
            repeatDays: ev.repeatDays,
            taskId: ev.taskId,
            updatedAt: ev.updatedAt
          })),
          tags: tags.filter(Boolean) as any,
        }
      })
    )

    // Sort by latest (max) event endTime ascending: soonest deadline first.
    results.sort((a, b) => {
      const maxEndA = (a.taskEvents && a.taskEvents.length)
        ? Math.max(...a.taskEvents.map((ev: any) => typeof ev.endTime === 'number' ? ev.endTime : Number.NEGATIVE_INFINITY))
        : Number.POSITIVE_INFINITY;

      const maxEndB = (b.taskEvents && b.taskEvents.length)
        ? Math.max(...b.taskEvents.map((ev: any) => typeof ev.endTime === 'number' ? ev.endTime : Number.NEGATIVE_INFINITY))
        : Number.POSITIVE_INFINITY;

      return maxEndA - maxEndB;
    });

    // Reset status to pending for daily repeat tasks that are in today's window and not updated today
    const now = Date.now();
    const isSameDay = (aTs: number | undefined, bTs: number) => {
      if (typeof aTs !== 'number') return false;
      const a = new Date(aTs);
      const b = new Date(bTs);
      return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    };

    const candidates = results.filter((t) => {
      const evList = Array.isArray(t.taskEvents) ? t.taskEvents : [];
      if (!evList.length) return false;
      const latest = evList.reduce((acc: any, cur: any) => {
        if (!acc) return cur;
        return cur.updatedAt > acc.updatedAt ? cur : acc;
      }, null);
      const inWindow = latest && typeof latest.startTime === 'number' && typeof latest.endTime === 'number'
        && now >= latest.startTime && now <= latest.endTime;
      const isDaily = latest && latest.repeatType === EventRepeatType.daily;
      const updatedToday = isSameDay(t.updatedAt, now);
      return Boolean(isDaily && inWindow && !updatedToday && t.status !== TaskStatusType.pending);
    });

    if (candidates.length > 0) {
      const patches: any[] = [];
      for (const t of candidates) {
        try {
          const rec = await this.col.find(t.id);
          const patch = rec.prepareUpdate((r: TaskModel) => {
            r.status = TaskStatusType.pending;
            r.updatedAt = now;
          });
          patches.push(patch);
          // reflect in memory results immediately
          t.status = TaskStatusType.pending;
          t.updatedAt = now;
        } catch (e) {
          // ignore errors for individual records
        }
      }
      if (patches.length > 0) {
        await wmelonDb.write(async () => {
          await wmelonDb.batch(...patches);
        });
      }
    }

    return results;
  }

  async get(id: string): Promise<Task> {
    const task = await this.col.find(id);
    const taskEvents = await this.eventCol.query(
      Q.sortBy('updated_at', Q.desc),
      Q.where('task_id', id)
    ).fetch();
    const pivots = await this.pivotCol.query(Q.where('task_id', id)).fetch();
    const tags = await Promise.all(pivots.map(async (p) => {
      try { const t = await this.tagCol.find(p.tagId); return { id: t.id, title: t.title, color: (t as any).color, updatedAt: t.updatedAt }; } catch { return null; }
    }));

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      createdAt: task.createdAt,
      taskEvents: taskEvents.map((ev) => ({
        id: ev.id,
        taskId: ev.taskId,
        startTime: ev.startTime,
        endTime: ev.endTime,
        repeatType: ev.repeatType,
        repeatDays: ev.repeatDays,
        updatedAt: ev.updatedAt
      })),
      updatedAt: task.updatedAt,
      tags: tags.filter(Boolean) as any,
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
      rec.createdAt = now;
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

    const pivotCreates: any[] = [];
    if (Array.isArray(input.tags) && input.tags.length) {
      for (const tagId of input.tags) {
        const pivotId = uuidv4();
        const pivotRec = this.pivotCol.prepareCreate((rec: TaskTagModel) => {
          (rec as any)._raw.id = pivotId;
          (rec as any)._raw.task_id = taskId;
          (rec as any)._raw.tag_id = tagId;
          rec.updatedAt = now;
        });
        pivotCreates.push(pivotRec);
      }
    }

    await wmelonDb.write(async () => {
      await wmelonDb.batch(taskRec, eventRec, ...pivotCreates);
    });

    return { taskId, eventId };
  }

  async update(id: string, input: TaskInput): Promise<{ taskId: string; eventId: string }> {
    const now = Date.now();

    const task = await this.col.find(id);
    
    // Pre-sync task if it has pending changes
    const taskStatus = ((task as any)?._raw?._status ?? 'synced') as string;
    if (taskStatus !== 'synced' && (task as any).markAsSynced) {
      await wmelonDb.write(async () => {
        await (task as any).markAsSynced();
      });
    }

    // Pre-sync existing pivot records if they have pending changes
    if (Array.isArray(input.tags)) {
      const existingPivots = await this.pivotCol.query(Q.where('task_id', id)).fetch();
      const pivotsToSync = existingPivots.filter(p => {
        const pivotStatus = ((p as any)?._raw?._status ?? 'synced') as string;
        return pivotStatus !== 'synced';
      });

      if (pivotsToSync.length > 0) {
        await wmelonDb.write(async () => {
          for (const pivot of pivotsToSync) {
            if ((pivot as any).markAsSynced) {
              await (pivot as any).markAsSynced();
            }
          }
        });
      }
    }

    // Fetch clean references after syncing
    const refreshedTask = await this.col.find(id);
    const existingEvent = await this.eventCol
      .query(Q.where('task_id', id))
      .fetch()
      .then(rows => rows[0] ?? null)

    // Only update event if any event-related field is present in the input
    const shouldUpdateEvent = (
      ('startTime' in input) ||
      ('endTime' in input) ||
      ('repeatType' in input) ||
      ('repeatDays' in input)
    );

    let eventId = existingEvent?.id ?? '';

    const taskPatch = refreshedTask.prepareUpdate((rec: TaskModel) => {
      rec.title = input.title;
      rec.description = input.description ?? '';
      rec.priority = input.priority;
      rec.status = input.status;
      rec.updatedAt = now;
    })

    // Prepare optional event patch only when event-related fields were provided
    const patches: any[] = [taskPatch];

    if (shouldUpdateEvent) {
      let eventRec;
      if (existingEvent) {
        eventRec = existingEvent.prepareUpdate((rec: TaskEventModel) => {
          if (("startTime" in input) && input.startTime !== undefined) {
            rec.startTime = input.startTime;
          }
          if (("endTime" in input) && input.endTime !== undefined) {
            rec.endTime = input.endTime;
          }
          if (("repeatType" in input) && input.repeatType !== undefined) {
            rec.repeatType = input.repeatType;
          }
          if (("repeatDays" in input) && input.repeatDays !== undefined) {
            rec.repeatDaysRaw = JSON.stringify(input.repeatDays);
          }
          rec.updatedAt = now;
        })

        eventId = existingEvent.id;
      } else {
        const newEventId = uuidv4();
        eventRec = this.eventCol.prepareCreate((rec: TaskEventModel) => {
          (rec as any)._raw.id = newEventId;
          // Apply defaults similar to create()
          rec.startTime = input.startTime ?? now;
          rec.endTime = input.endTime ?? (now + 7 * 24 * 60 * 60 * 1000);
          rec.repeatType = input.repeatType ?? EventRepeatType.none;
          rec.repeatDaysRaw = JSON.stringify(input.repeatDays ?? []);
          rec.updatedAt = now;

          (rec as any)._raw.task_id = id;
        })
        eventId = newEventId;
      }

      patches.push(eventRec);
    }

    // Handle tag assignments replacement when 'tags' present in input
    if (Array.isArray(input.tags)) {
      const existingPivots = await this.pivotCol.query(Q.where('task_id', id)).fetch();
      const existingTagIds = new Set(existingPivots.map(p => p.tagId));
      const newTagIds = new Set(input.tags);

      const toAdd = [...newTagIds].filter(t => !existingTagIds.has(t));
      const toRemove = [...existingTagIds].filter(t => !newTagIds.has(t));

      for (const tagId of toAdd) {
        const pivotId = uuidv4();
        const pivotRec = this.pivotCol.prepareCreate((rec: TaskTagModel) => {
          (rec as any)._raw.id = pivotId;
          (rec as any)._raw.task_id = id;
          (rec as any)._raw.tag_id = tagId;
          rec.updatedAt = now;
        });
        patches.push(pivotRec);
      }

      for (const tagId of toRemove) {
        const pivot = existingPivots.find(p => p.tagId === tagId);
        if (pivot) {
          const destroy = pivot.prepareDestroyPermanently();
          patches.push(destroy);
        }
      }
    }

    await wmelonDb.write(async () => {
      await wmelonDb.batch(...patches);
    })

    return { taskId: id, eventId };
  }

  // Add back delete and ensure pivot rows are removed
  async delete(id: string): Promise<void> {
    const task = await this.col.find(id);
    const events = await this.eventCol.query(Q.where('task_id', id)).fetch();
    const pivots = await this.pivotCol.query(Q.where('task_id', id)).fetch();

    // Step 1: Sync all records if they have pending changes
    await wmelonDb.write(async () => {
      const getStatus = (m: any) => ((m as any)?._raw?._status ?? 'synced') as string;

      if (getStatus(task) !== 'synced' && (task as any).markAsSynced) {
        await (task as any).markAsSynced();
      }

      for (const event of events) {
        if (getStatus(event) !== 'synced' && (event as any).markAsSynced) {
          await (event as any).markAsSynced();
        }
      }

      for (const pivot of pivots) {
        if (getStatus(pivot) !== 'synced' && (pivot as any).markAsSynced) {
          await (pivot as any).markAsSynced();
        }
      }
    });

    // Step 2: Fetch clean references and delete
    const refreshedTask = await this.col.find(id);
    const refreshedEvents = await this.eventCol.query(Q.where('task_id', id)).fetch();
    const refreshedPivots = await this.pivotCol.query(Q.where('task_id', id)).fetch();

    await wmelonDb.write(async () => {
      const deletions = [
        ...refreshedEvents.map(ev => ev.prepareDestroyPermanently()),
        ...refreshedPivots.map(p => p.prepareDestroyPermanently()),
        refreshedTask.prepareDestroyPermanently(),
      ];
      await wmelonDb.batch(...deletions);
    });
  }
}