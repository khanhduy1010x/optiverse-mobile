import { Tag } from './Tag.entity';

export type FlashcardDeck = {
  id: string; 
  title: string;
  description: string;
  nextReview: number;
  updatedAt: number;

  // Aggregated counts for UI
  newCount?: number;
  learningCount?: number;
  reviewingCount?: number;

  tags?: Tag[];
  flashcards: Flashcard[];
};

export type Flashcard = {
  id: string;
  deckId: string;
  front: string;
  back: string;
  difficulty: number; 
  stability: number;
  retrievability: number;
  lastReview: number;
  nextReview: number;
  reviewCount: number;
  updatedAt: number;

  reviews: Review[];
}

export type Review = {
  id: string;
  flashcardId: string;
  timestamp: number;
  grade: number;
  interval: number;
  oldStability: number;
  newStability: number;
  newDifficulty: number;
}

export type FlashcardDeckInput = {
  title: string;
  description?: string;
  tags?: string[]; // tag ids
}

export type FlashcardInput = {
  deckId: string;
  front: string;
  back: string;
}

export type ReviewInput = {
  grade: Grade;
}

export type Grade = 0 | 1 | 2 | 3 | 4;
