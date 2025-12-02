import { useEffect, useState } from 'react';
import { container } from '@/depend_inject/container';
import { Flashcard, FlashcardDeck, FlashcardDeckInput, FlashcardInput, ReviewInput } from '@/domain/entities/Flashcard.entity';

export function useDeck() {
  const repo = container.flashcardRepo;
  const [items, setItems] = useState<FlashcardDeck[]>([]);

  useEffect(() => {
    const obs = repo.observeDeckList();
    if (obs?.subscribe) {
      const sub = obs.subscribe((models: any[]) => {
        (async () => {
          try {
            // Delegate to repository to ensure counts and tags are included
            const list = await repo.listDeck();
            setItems(list);
          } catch {
            // Fallback mapping if repo.listDeck() fails
            setItems(models.map((m: any) => ({
              id: m.id,
              title: m.title,
              description: m.description,
              nextReview: m.nextReview,
              updatedAt: m.updatedAt,
              flashcards: m.flashcards,
            })));
          }
        })();
      });
      return () => sub.unsubscribe?.();
    }
    repo.listDeck().then(setItems);
  }, [repo]);

  return {
    items,
    getList: async () => {
      const list = await repo.listDeck();
      setItems(list);
      return list;
    },
    createDeck: async (input: FlashcardDeckInput) => {
      const result = await repo.createDeck(input);
      const list = await repo.listDeck();
      setItems(list);
      return result;
    },
    updateDeck: async (id: string, input: FlashcardDeckInput) => {
      const result = await repo.updateDeck(id, input);
      const list = await repo.listDeck();
      setItems(list);
      return result;
    },
    removeDeck: (id: string) => repo.deleteDeck(id),
  };
}

export function useFlashcard(deckId: string) {
  const repo = container.flashcardRepo;
  const [items, setItems] = useState<Flashcard[]>([]);

  useEffect(() => {
    const obs = repo.observeDeck(deckId);
    if (obs?.subscribe) {
      const sub = obs.subscribe((models: Flashcard[]) =>
        setItems(models.map(m => ({
          id: m.id,
          deckId: m.deckId,
          front: m.front,
          back: m.back,
          difficulty: m.difficulty,
          stability: m.stability,
          retrievability: m.retrievability,
          lastReview: m.lastReview,
          nextReview: m.nextReview,
          reviewCount: m.reviewCount,
          reviews: m.reviews,
          updatedAt: m.updatedAt
        })))
      );


      return () => sub.unsubscribe?.();
    }
    repo.listFlashcard(deckId).then(setItems);
  }, [repo]);

  return {
    items,
    getDeck: (id: string) => repo.getDeck(id),
    getLearnList: (deckId: string) => repo.getLearnList(deckId),
    createFlashcard: (input: FlashcardInput) => repo.createFlashcard(input),
    importFlashcards: (input: FlashcardInput[]) => repo.importFlashcards(input),
    updateFlashcard: (id: string, input: FlashcardInput) => repo.updateFlashcard(id, input),
    removeFlashcard: (id: string) => repo.deleteFlashcard(id),
    reviewFlashcard: (flashcard: Flashcard, input: ReviewInput) => repo.review(flashcard, input)
  };
}