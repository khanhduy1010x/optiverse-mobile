import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class TagModel extends Model {
  static table = 'tags';

  @text('title') title!: string;
  @text('color') color?: string;
  @field('updated_at') updatedAt!: number;
}