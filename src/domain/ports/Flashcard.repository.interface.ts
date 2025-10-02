import { FlashcardDeck, Flashcard, Review, FlashcardDeckInput, FlashcardInput, ReviewInput } from '../entities/Flashcard.entity';
export interface IFlashcardRepository {
  observeDeckList(): any;
  observeDeck(id: string): any;
  listDeck(): Promise<FlashcardDeck[]>;
  listFlashcard(deckId: string): Promise<Flashcard[]>;

  getDeck(id: string): Promise<FlashcardDeck>;
  createDeck(input: FlashcardDeckInput): Promise<{ deckId: string }>;
  updateDeck(id: string, input: FlashcardDeckInput): Promise<{ deckId: string }>;
  deleteDeck(id: string): Promise<void>;

  createFlashcard(input: FlashcardInput): Promise<{ flashcardId: string }>;
  importFlashcards(input: FlashcardInput[]): Promise<{ flashcardIds: string[]; }>;
  updateFlashcard(id: string, input: FlashcardInput): Promise<{ flashcardId: string }>;
  deleteFlashcard(id: string): Promise<void>;

  getLearnList(deckid: string): Promise<Flashcard[]>;
  review(flashcard: Flashcard, input: ReviewInput): Promise<{ flashcard: Flashcard; review: Review }>
}