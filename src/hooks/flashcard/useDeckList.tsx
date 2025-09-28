import React, { useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { DeckItem } from '@/components/flashcard/CardItem.component';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { FlashcardDeck } from '@/domain/entities/Flashcard.entity';
import { useDeck } from '../database/useFlashcard';
import { formatElapsedTime } from '@/utils/flashcard/time.util';

export const useDeckList = ({ navigation }: any) => {
  const [modalCreateVisible, setModalCreateVisible] = useState(false);
  const [modalUpdateVisible, setModalUpdateVisible] = useState(false);
  const [modalDeleteVisible, setModalDeleteVisible] = useState(false);
  const [modalTooltipVisible, setModalTooltipVisible] = useState(false);
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | undefined>();
  const [title, setTitle] = useState('');
  const { items, createDeck, updateDeck, removeDeck } = useDeck();

  const renderItem = ({ item }: { item: FlashcardDeck }) => (
    <DeckItem
      title={item.title}
      newCount={0}
      learningCount={0}
      reviewingCount={0}
      updatedAt={item.updatedAt}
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
    items,
  }
}

const styles = StyleSheet.create({
  buttonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center'
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Màu nền mờ
  },
  modalContent: {
    width: 300,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 20,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  cancelButton: {
    backgroundColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    width: '45%',
    textAlign: 'center'
  },
  saveButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 5,
    width: '45%',
  },
  actionButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 5,
    width: '80%',
    marginBottom: 10,
  },
});