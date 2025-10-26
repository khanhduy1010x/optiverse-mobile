import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class TaskTagModel extends Model {
  static table = 'task_tags';

  @field('task_id') taskId!: string;
  @field('tag_id') tagId!: string;
  @field('updated_at') updatedAt!: number;
}