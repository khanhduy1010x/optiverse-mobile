import { EventRepeatType, TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';
import { Model, Query } from '@nozbe/watermelondb';
import { children, field, relation, text } from '@nozbe/watermelondb/decorators';
import { Associations } from '@nozbe/watermelondb/Model';

export default class TaskModel extends Model {
  static table = 'tasks';

  static associations = {
    task_events: { type: 'has_many', foreignKey: 'task_id' as const },
  } satisfies Associations

  @text('title') title!: string;
  @text('description') description!: string;
  @field('status') status!: TaskStatusType;
  @field('priority') priority!: TaskPriorityType;
  @field('created_at') createdAt!: number;
  @field('updated_at') updatedAt!: number;

  @children('task_events') taskEvents!: Query<TaskEventModel>
}

export class TaskEventModel extends Model {
  static table = 'task_events';

  static associations = {
    tasks: { type: 'belongs_to', key: 'task_id' as const },
  } satisfies Associations

  @field('task_id') taskId!: string;
  @field('start_time') startTime!: number;
  @field('end_time') endTime!: number;
  @field('repeat_type') repeatType!: EventRepeatType;
  @field('repeat_days') repeatDaysRaw!: string;
  @field('updated_at') updatedAt!: number;

  @relation('tasks', 'task_id') task!: TaskModel

  get repeatDays(): number[] {
    try {
      return this.repeatDaysRaw ? JSON.parse(this.repeatDaysRaw) : [];
    } catch {
      return []
    }
  }

  setRepeatDays(days: number[]) {
    this.update((rec: any) => {
      rec.repeatDaysRaw = JSON.stringify(days);
    })
  }
}