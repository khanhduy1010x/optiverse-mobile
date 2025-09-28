import React from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { useDeckList } from '@/hooks/flashcard/useDeckList';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';
import { useFlashcardList } from '@/hooks/flashcard/useFlashcardList';
import { useAddFlashcard } from '@/hooks/flashcard/useAddFlashcard';

export default function AddFlashcard({ navigation, route }: any) {

  const {
    front,
    setFront,
    back,
    setBack,
    deck,
    handleCreateSubmit
  } = useAddFlashcard({ navigation, route });

  return (
    <View style={styles.container}>
      <Header title={deck?.title ?? 'Deck'} hasBack={true}></Header>

      <ScrollView contentContainerStyle={{
        gap: 20,
        padding: 8
      }}>
        <TextInput
          style={styles.input}
          placeholder="Enter front of flashcard"
          value={front}
          onChangeText={setFront}
          multiline={true}
          numberOfLines={10}
        />

        <TextInput
          style={styles.input}
          placeholder="Enter back of flashcard"
          value={back}
          onChangeText={setBack}
          multiline={true}
          numberOfLines={10}
        />

        <TouchableOpacity onPress={handleCreateSubmit} style={styles.actionButton}>
          <Text style={styles.buttonText}>Save</Text>
        </TouchableOpacity>
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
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
    width: '100%',
    marginBottom: 10,
  },
});