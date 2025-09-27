import { Model } from '@nozbe/watermelondb';
import { field, relation, text } from '@nozbe/watermelondb/decorators';
import { Associations } from '@nozbe/watermelondb/Model';

export default class NoteModel extends Model {
  static table = 'notes';

  static associations = {
    folders: { type: 'belongs_to', key: 'folder_id' as const },
  } satisfies Associations

  @text('title') title!: string;
  @text('content') content?: string;
  @field('folder_id') folder_id?: string;
  @field('updated_at') updatedAt!: number;

  @relation('folders', 'folder_id') folder?: Model
}