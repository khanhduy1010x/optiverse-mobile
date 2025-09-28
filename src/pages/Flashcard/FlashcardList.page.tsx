import React from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TextInput, TouchableOpacity, ScrollView, TouchableWithoutFeedback } from 'react-native';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { useDeckList } from '@/hooks/flashcard/useDeckList';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';
import { useFlashcardList } from '@/hooks/flashcard/useFlashcardList';
import { DeckItem } from '@/components/flashcard/CardItem.component';

export default function FlashcardList({ navigation, route }: any) {

  const {
    renderItem,
    selectedFlashcard,
    modalDeleteVisible,
    setModalDeleteVisible,
    modalTooltipVisible,
    setModalTooltipVisible,
    items,
    deck,
    handleDeleteSubmit
  } = useFlashcardList({ navigation, route });

  return (
    <View style={styles.container}>
      <Header title={'Deck'} hasBack={true}></Header>

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          gap: 20,
          padding: 8
        }}
        ListHeaderComponent={(() => (
          <View style={{
            gap: 12,
            paddingBottom: 12,
            pointerEvents: 'auto'
          }}>
            <DeckItem
              title={deck?.title ?? 'Deck'}
              learningCount={0}
              newCount={0}
              reviewingCount={0}
              updatedAt={deck?.updatedAt ?? Date.now()}
            />
            <TouchableOpacity
              onPress={() => navigation.navigate('Learn', { deckId: deck?.id })}
              style={[styles.saveButton, {
                width: '100%'
              }]}
            >
              <Text style={styles.buttonText}>Learn</Text>
            </TouchableOpacity>
          </View>
        ))()}
      />

      <ButtonIcon onPress={() => navigation.navigate('Add Flashcard', { deckId: deck?.id })} iconName='add'></ButtonIcon>

      {/* Modal Tooltip  */}
      {modalTooltipVisible && <Modal
        animationType="fade"
        transparent={true}
        visible={modalTooltipVisible}
        onRequestClose={() => setModalTooltipVisible(false)} // Đóng khi nhấn nút back trên Android
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Actions for flashcard</Text>

            <TouchableOpacity onPress={() => {
              setModalTooltipVisible(false);
              setModalDeleteVisible(true)
            }} style={styles.actionButton}>
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>

            {/* Nút đóng modal */}
            <TouchableOpacity onPress={() => setModalTooltipVisible(false)} style={styles.cancelButton}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>}

      {/* Modal Delete  */}
      {modalDeleteVisible && <Modal
        animationType="fade"
        transparent={true}
        visible={modalDeleteVisible}
        onRequestClose={() => setModalDeleteVisible(false)} // Đóng khi nhấn nút back trên Android
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Are you sure to delete this flashcard</Text>
            <View style={styles.buttonsContainer}>
              <TouchableOpacity onPress={() => {
                setModalDeleteVisible(false);
              }} style={styles.cancelButton}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDeleteSubmit} style={styles.saveButton}>
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>}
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
    width: '80%',
    marginBottom: 10,
  },
});