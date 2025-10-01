import React, { useEffect, useLayoutEffect, useState } from 'react';
import { FlashcardDeck } from '@/domain/entities/Flashcard.entity';
import { useFlashcard } from '../database/useFlashcard';

export const useAddFlashcard = ({ navigation, route }: any) => {
  const { deckId } = route.params;
  const { items, getDeck, createFlashcard, } = useFlashcard(deckId);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [deck, setDeck] = useState<FlashcardDeck>();

  const fetchDeck = async () => {
    const deck = await getDeck(deckId);
    setDeck(deck)
  }

  useEffect(() => {
    fetchDeck();
  }), []


  const handleCreateSubmit = async () => {
    if (front.trim() === '') {
      return;
    }

    if (back.trim() === '') {
      return;
    }

    if (deck === undefined) {
      return;
    }

    await createFlashcard({
      deckId: deck.id,
      front,
      back
    });

    setFront('');
    setBack('');
  }

  return {
    front,
    setFront,
    back,
    setBack,
    deck,
    handleCreateSubmit
  }
}
