import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class TaskModel extends Model {
  static table = 'tasks';
  @text('title') title!: string;
  @field('status') status!: 'pending' | 'completed';
  @field('updated_at') updatedAt!: number;
}