import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { DeckItem, FlashcardItem } from '@/components/flashcard/CardItem.component';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { Flashcard, FlashcardDeck, FlashcardInput } from '@/domain/entities/Flashcard.entity';
import { useDeck, useFlashcard } from '../database/useFlashcard';
import { formatElapsedTime } from '@/utils/flashcard/time.util';
import { useFocusEffect } from '@react-navigation/native';
import COLORS from '@/constants/colors.constant';
import { usePickFile } from './usePickFile';

export const useFlashcardList = ({ navigation, route }: any) => {
  const { deckId } = route.params;
  const [modalDeleteVisible, setModalDeleteVisible] = useState(false);
  const [modalTooltipVisible, setModalTooltipVisible] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState<Flashcard | undefined>();
  const { items, getDeck, removeFlashcard, importFlashcards, updateFlashcard } = useFlashcard(deckId);
  const { pickFile, sheetData, resetPickFile } = usePickFile();

  const [deck, setDeck] = useState<FlashcardDeck>();
  const [dueFlashcards, setDueFlashcards] = useState<Flashcard[]>([]);
  const [learnedFlashcards, setLearnedFlashcards] = useState<Flashcard[]>([]);

  const fetchDeck = async () => {
    const deck = await getDeck(deckId);
    setDeck(deck)
  }

  const categoryFlashcards = () => {
    const currentTime = Date.now();
    // Treat missing or zero nextReview as due (unscheduled/new cards)
    const dueFlashcards = items.filter(fc => (fc.nextReview ?? 0) <= currentTime);
    const learnedFlashcards = items.filter(fc => (fc.nextReview ?? 0) > currentTime);
    setDueFlashcards(dueFlashcards);
    setLearnedFlashcards(learnedFlashcards);
  }

  const importFc = async (input: FlashcardInput[]) => {
    await importFlashcards(input);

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

  useEffect(() => {
    if (sheetData[0].length === 0) {
      return;
    }

    const fcImports = sheetData.map((val) => ({
      deckId,
      front: val[0],
      back: val[1]
    } as FlashcardInput))

    importFc(fcImports);

    resetPickFile();
  }, [sheetData])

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

  const handleOpenUpdateFlashcard = (flashcard: Flashcard) => {
    navigation.navigate('Update Flashcard', {
      flashcard,
      onUpdate: async (input: FlashcardInput) => {
        await updateFlashcard(flashcard.id, input);
      }
    });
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
    handleDeleteSubmit,
    handleOpenUpdateFlashcard,
    pickFile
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