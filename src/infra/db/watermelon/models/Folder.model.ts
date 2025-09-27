import { Model, Query } from '@nozbe/watermelondb';
import { children, field, text } from '@nozbe/watermelondb/decorators';
import { Associations } from '@nozbe/watermelondb/Model';

export default class FolderModel extends Model {
    
  static table = 'folders';

  static associations = {
    notes: { type: 'has_many', foreignKey: 'folder_id' as const },
    folders: { type: 'has_many', foreignKey: 'folder_id' as const },
  } satisfies Associations

  @text('title') title!: string;
  @field('folder_id') folder_id?: string;
  @field('updated_at') updatedAt!: number;

  @children('notes') notes!: Query<Model>
  @children('folders') subFolders!: Query<FolderModel>
}