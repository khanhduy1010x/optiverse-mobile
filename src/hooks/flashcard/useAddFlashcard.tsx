import React, { useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { DeckItem, FlashcardItem } from '@/components/flashcard/CardItem.component';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { Flashcard, FlashcardDeck } from '@/domain/entities/Flashcard.entity';
import { useDeck, useFlashcard } from '../database/useFlashcard';
import { formatElapsedTime } from '@/utils/flashcard/time.util';

export const useAddFlashcard = ({ navigation, route }: any) => {
  const { deckId } = route.params;
  const { items, getDeck, createFlashcard,  } = useFlashcard(deckId);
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
