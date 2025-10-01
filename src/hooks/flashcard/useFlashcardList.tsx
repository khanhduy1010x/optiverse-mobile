import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { DeckItem, FlashcardItem } from '@/components/flashcard/CardItem.component';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { Flashcard, FlashcardDeck } from '@/domain/entities/Flashcard.entity';
import { useDeck, useFlashcard } from '../database/useFlashcard';
import { formatElapsedTime } from '@/utils/flashcard/time.util';
import { useFocusEffect } from '@react-navigation/native';
import COLORS from '@/constants/colors.constant';

export const useFlashcardList = ({ navigation, route }: any) => {
  const { deckId } = route.params;
  const [modalDeleteVisible, setModalDeleteVisible] = useState(false);
  const [modalTooltipVisible, setModalTooltipVisible] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState<Flashcard | undefined>();
  const { items, getDeck, removeFlashcard } = useFlashcard(deckId);

  const [deck, setDeck] = useState<FlashcardDeck>();
  const [dueFlashcards, setDueFlashcards] = useState<Flashcard[]>([]);
  const [learnedFlashcards, setLearnedFlashcards] = useState<Flashcard[]>([]);

  const fetchDeck = async () => {
    const deck = await getDeck(deckId);
    setDeck(deck)
  }

  const categoryFlashcards = () => {
    const currentTime = Date.now();
    const dueFlashcards = items.filter(fc => fc.nextReview <= currentTime);
    const learnedFlashcards = items.filter(fc => fc.nextReview > currentTime);
    setDueFlashcards(dueFlashcards);
    setLearnedFlashcards(learnedFlashcards);
  }

  const refresh = async () => {
    categoryFlashcards();
    await fetchDeck();
  }

  useFocusEffect(
    useCallback(() => {
      refresh()
    }, [items])
  )

  const renderItem = ({ item }: { item: Flashcard }) => (
    <FlashcardItem
      item={item}
      onLongPress={() => {
        setSelectedFlashcard(item)
        setModalTooltipVisible(true);
      }}
    />
  );

  const renderHeader = () => (<View style={{
    gap: 12,
    pointerEvents: 'auto',
  }}>
    {
      deck && <DeckItem
        item={deck}
        learningCount={0}
        newCount={0}
        reviewingCount={0}
      />
    }
    <TouchableOpacity
      onPress={() => navigation.navigate('Learn', { deckId: deck?.id })}
      style={[styles.saveButton, {
        width: '100%'
      }]}
    >
      <Text style={styles.buttonText}>Learn</Text>
    </TouchableOpacity>
    {
      dueFlashcards.length > 0 && <Text style={{
        color: COLORS.black500,
        fontWeight: 'bold',
        marginBottom: -8
      }}>Due Today ({dueFlashcards.length})</Text>
    }
  </View>);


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
    renderHeader,
    selectedFlashcard,
    modalDeleteVisible,
    setModalDeleteVisible,
    modalTooltipVisible,
    setModalTooltipVisible,
    dueFlashcards,
    learnedFlashcards,
    deck,
    handleDeleteSubmit
  }
}

const styles = StyleSheet.create({
  saveButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 5,
    width: '45%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center'
  },
});