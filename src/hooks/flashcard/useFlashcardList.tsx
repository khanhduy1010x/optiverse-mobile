import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { DeckItem, FlashcardItem } from '@/components/flashcard/CardItem.component';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { Flashcard, FlashcardDeck } from '@/domain/entities/Flashcard.entity';
import { useDeck, useFlashcard } from '../database/useFlashcard';
import { formatElapsedTime } from '@/utils/flashcard/time.util';
import { useFocusEffect } from '@react-navigation/native';

export const useFlashcardList = ({ navigation, route }: any) => {
  const { deckId } = route.params;
  const [modalDeleteVisible, setModalDeleteVisible] = useState(false);
  const [modalTooltipVisible, setModalTooltipVisible] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState<Flashcard | undefined>();
  const { items, getDeck, removeFlashcard } = useFlashcard(deckId);

  const [deck, setDeck] = useState<FlashcardDeck>();

  const fetchDeck = async () => {
    const deck = await getDeck(deckId);
    setDeck(deck)
  }

  useFocusEffect(
    useCallback(() => {
      fetchDeck();
    }, [])
  )

  const renderItem = ({ item }: { item: Flashcard }) => (
    <FlashcardItem
      front={item.front}
      back={item.back}
      onLongPress={() => {
        setSelectedFlashcard(item)
        setModalTooltipVisible(true);
      }}
    />
  );


  const handleDeleteSubmit = async () => {
    if (selectedFlashcard === undefined) {
      setModalDeleteVisible(false);
      return;
    }

    await removeFlashcard(selectedFlashcard.id);

    setSelectedFlashcard(undefined);
    setModalDeleteVisible(false);
  }

  return {
    renderItem,
    selectedFlashcard,
    modalDeleteVisible,
    setModalDeleteVisible,
    modalTooltipVisible,
    setModalTooltipVisible,
    items,
    deck,
    handleDeleteSubmit
  }
}
