import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class DeckTagModel extends Model {
  static table = 'deck_tags';

  @field('deck_id') deckId!: string;
  @field('tag_id') tagId!: string;
  @field('updated_at') updatedAt!: number;
}