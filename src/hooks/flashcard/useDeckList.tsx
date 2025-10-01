import React, { useCallback, useState } from 'react';
import { StyleSheet, } from 'react-native';
import { DeckItem } from '@/components/flashcard/CardItem.component';
import { FlashcardDeck } from '@/domain/entities/Flashcard.entity';
import { useDeck } from '../database/useFlashcard';
import { useFocusEffect } from '@react-navigation/native';

export const useDeckList = ({ navigation }: any) => {
  const [modalCreateVisible, setModalCreateVisible] = useState(false);
  const [modalUpdateVisible, setModalUpdateVisible] = useState(false);
  const [modalDeleteVisible, setModalDeleteVisible] = useState(false);
  const [modalTooltipVisible, setModalTooltipVisible] = useState(false);
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | undefined>();
  const [title, setTitle] = useState('');
  const { items, createDeck, updateDeck, removeDeck, getList } = useDeck();
  const [decks, setDecks] = useState<FlashcardDeck[]>([])

  const fetchDecks = async () => {
    const deckList = await getList();
    setDecks(deckList);
  }

  useFocusEffect(
    useCallback(() => {
      fetchDecks();
    }, [items])
  )

  const renderItem = ({ item }: { item: FlashcardDeck }) => (
    <DeckItem
      item={item}
      newCount={0}
      learningCount={0}
      reviewingCount={0}
      onPress={() => {
        navigation.navigate('Flashcard List', { deckId: item.id });
      }}
      onLongPress={() => {
        setSelectedDeck(item)
        setTitle(item.title)
        setModalTooltipVisible(true);
      }}
    />
  );

  const handleCreateSubmit = async () => {
    if (title.trim() === '') {
      return;
    }

    await createDeck({
      title
    })
    setTitle('');
    setModalCreateVisible(false);
  }

  const handleUpdateSubmit = async () => {
    if (selectedDeck === undefined) {
      setModalUpdateVisible(false);
      return;
    }

    await updateDeck(selectedDeck.id, {
      title: title
    })

    setTitle('');
    setSelectedDeck(undefined);
    setModalUpdateVisible(false);
  }

  const handleDeleteSubmit = async () => {
    if (selectedDeck === undefined) {
      setModalDeleteVisible(false);
      return;
    }

    await removeDeck(selectedDeck.id);

    setSelectedDeck(undefined);
    setModalDeleteVisible(false);
  }

  return {
    renderItem,
    title,
    setTitle,
    modalCreateVisible,
    setModalCreateVisible,
    modalUpdateVisible,
    setModalUpdateVisible,
    modalDeleteVisible,
    setModalDeleteVisible,
    modalTooltipVisible,
    setModalTooltipVisible,
    selectedDeck,
    handleCreateSubmit,
    handleUpdateSubmit,
    handleDeleteSubmit,
    decks,
  }
}
