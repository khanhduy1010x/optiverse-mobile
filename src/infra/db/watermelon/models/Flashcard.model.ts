import { EventRepeatType, TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';
import { Model, Query } from '@nozbe/watermelondb';
import { children, field, relation, text } from '@nozbe/watermelondb/decorators';
import { Associations } from '@nozbe/watermelondb/Model';

export class FlashcardDeckModel extends Model {
  static table = 'flashcard_decks';

  static associations = {
    flashcards: { type: 'has_many', foreignKey: 'deck_id' as const },
  } satisfies Associations

  @text('title') title!: string;
  @text('description') description!: string;
  @field('updated_at') updatedAt!: number;

  @children('flashcards') flashcards!: Query<FlashcardModel>
}

export class FlashcardModel extends Model {
  static table = 'flashcards';

  static associations = {
    flashcards: { type: 'belongs_to', key: 'deck_id' as const },
    reviews: { type: 'has_many', foreignKey: 'flashcard_id' as const },
  } satisfies Associations

  @field('deck_id') deckId!: string;
  @text('front') front!: string;
  @text('back') back!: string;
  @field('difficulty') difficulty!: number;
  @field('stability') stability!: number;
  @field('retrievability') retrievability!: number;
  @field('last_review') lastReview!: number;
  @field('next_review') nextReview!: number;
  @field('review_count') reviewCount!: number;
  @field('updated_at') updatedAt!: number;

  @relation('decks', 'deck_id') deck!: FlashcardDeckModel
  @children('reviews') reviews!: Query<ReviewModel>

}

export class ReviewModel extends Model {
  static table = 'reviews';

  static associations = {
    reviews: { type: 'belongs_to', key: 'flashcard_id' as const },
  } satisfies Associations

  @field('flashcard_id') flashcardId!: string;
  @field('timestamp') timestamp!: number;
  @field('grade') grade!: number;
  @field('interval') interval!: number;
  @field('old_stability') oldStability!: number;
  @field('new_stability') newStability!: number;
  @field('new_difficulty') newDifficulty!: number;

  @relation('flashcards', 'flashcard_Id') flashcard!: FlashcardDeckModel

}