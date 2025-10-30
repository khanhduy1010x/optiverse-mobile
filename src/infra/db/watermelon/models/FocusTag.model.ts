import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class FocusTagModel extends Model {
  static table = 'focus_tags';

  @field('focus_id') focusId!: string;
  @field('tag_id') tagId!: string;
  @field('updated_at') updatedAt!: number;
}