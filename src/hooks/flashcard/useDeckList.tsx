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
  const [createTagIds, setCreateTagIds] = useState<string[]>([]);
  const [updateTagIds, setUpdateTagIds] = useState<string[]>([]);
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
      onPress={() => {
        navigation.navigate('Flashcard List', { deckId: item.id });
      }}
      onLongPress={() => {
        setSelectedDeck(item)
        setTitle(item.title)
        setUpdateTagIds((item.tags || []).map(t => t.id))
        setModalTooltipVisible(true);
      }}
    />
  );

  const handleCreateSubmit = async () => {
    if (title.trim() === '') {
      return;
    }

    await createDeck({
      title,
      tags: createTagIds
    })
    setTitle('');
    setCreateTagIds([]);
    setModalCreateVisible(false);
  }

  const handleUpdateSubmit = async () => {
    if (selectedDeck === undefined) {
      setModalUpdateVisible(false);
      return;
    }

    try {
      await updateDeck(selectedDeck.id, {
        title: title,
        tags: updateTagIds
      });
      // Immediately refresh local list state so UI reflects the update
      await fetchDecks();
      setTitle('');
      setSelectedDeck(undefined);
      setUpdateTagIds([]);
      setModalUpdateVisible(false);
    } catch (err) {
      console.error('Failed to update deck:', err);
      // Keep modal open so user can retry, but you can also close:
      // setModalUpdateVisible(false);
    }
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
    createTagIds,
    setCreateTagIds,
    updateTagIds,
    setUpdateTagIds,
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
    refreshDecks: fetchDecks,
  }
}
