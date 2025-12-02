import React, { useMemo, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TextInput, TouchableOpacity, ScrollView, TouchableWithoutFeedback, Pressable } from 'react-native';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { useDeckList } from '@/hooks/flashcard/useDeckList';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';
import { useFlashcardList } from '@/hooks/flashcard/useFlashcardList';
import { DeckItem } from '@/components/flashcard/CardItem.component';
import Icon from '@/components/common/Icon/Icon.component';

export default function FlashcardList({ navigation, route }: any) {

  const {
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
  } = useFlashcardList({ navigation, route });

  // Search & Filters for flashcards within the deck
  const [search, setSearch] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'due' | 'learned'>('all');
  const [sortKey, setSortKey] = useState<'next' | 'updated'>('next');
  const [sortAsc, setSortAsc] = useState(true);

  const filteredDueFlashcards = useMemo(() => {
    let list = dueFlashcards || [];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(fc => (fc.front || '').toLowerCase().includes(q) || (fc.back || '').toLowerCase().includes(q));
    }
    list = [...list].sort((a, b) => {
      if (sortKey === 'next') {
        const an = a.nextReview ?? 0;
        const bn = b.nextReview ?? 0;
        return sortAsc ? an - bn : bn - an;
      }
      const au = a.updatedAt ?? 0;
      const bu = b.updatedAt ?? 0;
      return sortAsc ? au - bu : bu - au;
    });
    return list;
  }, [dueFlashcards, search, sortKey, sortAsc]);

  const filteredLearnedFlashcards = useMemo(() => {
    let list = learnedFlashcards || [];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(fc => (fc.front || '').toLowerCase().includes(q) || (fc.back || '').toLowerCase().includes(q));
    }
    list = [...list].sort((a, b) => {
      if (sortKey === 'next') {
        const an = a.nextReview ?? 0;
        const bn = b.nextReview ?? 0;
        return sortAsc ? an - bn : bn - an;
      }
      const au = a.updatedAt ?? 0;
      const bu = b.updatedAt ?? 0;
      return sortAsc ? au - bu : bu - au;
    });
    return list;
  }, [learnedFlashcards, search, sortKey, sortAsc]);

  return (
    <View style={styles.container}>
      <Header title={'Deck'} hasBack={true} menu={{
        items: [
          {
            label: "Import",
            onPress: () => pickFile()
          },
        ]
      }}></Header>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search flashcards"
            value={search}
            onChangeText={setSearch}
          />
          <TouchableOpacity style={styles.filterOpenChip} onPress={() => setFilterModalVisible(true)}>
            <Text style={styles.filterOpenChipText}>Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters Modal */}
      {filterModalVisible && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={filterModalVisible}
          onRequestClose={() => setFilterModalVisible(false)}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setFilterModalVisible(false)}>
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <Text style={styles.filterModalTitle}>Filters</Text>

              {/* Status */}
              <Text style={styles.modalSectionTitle}>Status</Text>
              <View style={styles.chipRow}>
                {(['all','due','learned'] as const).map(s => (
                  <TouchableOpacity
                    key={`status-${s}`}
                    style={[styles.chip, filterStatus === s && styles.chipActive]}
                    onPress={() => setFilterStatus(s)}
                  >
                    <Text style={[styles.chipText, filterStatus === s && styles.chipTextActive]}>
                      {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Sort By */}
              <Text style={styles.modalSectionTitle}>Sort By</Text>
              <View style={styles.chipRow}>
                {(['next','updated'] as const).map(s => (
                  <TouchableOpacity
                    key={`sortkey-${s}`}
                    style={[styles.chip, sortKey === s && styles.chipActive]}
                    onPress={() => setSortKey(s)}
                  >
                    <Text style={[styles.chipText, sortKey === s && styles.chipTextActive]}>
                      {s === 'next' ? 'Next review' : 'Last updated'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Order */}
              <Text style={styles.modalSectionTitle}>Order</Text>
              <View style={styles.chipRow}>
                {(['asc','desc'] as const).map(s => (
                  <TouchableOpacity
                    key={`order-${s}`}
                    style={[styles.chip, (sortAsc ? 'asc' : 'desc') === s && styles.chipActive]}
                    onPress={() => setSortAsc(s === 'asc')}
                  >
                    <Text style={[styles.chipText, (sortAsc ? 'asc' : 'desc') === s && styles.chipTextActive]}>
                      {s === 'asc' ? 'Ascending' : 'Descending'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalActionBtn} onPress={() => setFilterModalVisible(false)}>
                  <Text style={styles.modalActionText}>Apply</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalActionBtn, styles.modalActionSecondary]}
                  onPress={() => {
                    setFilterStatus('all');
                    setSortKey('next');
                    setSortAsc(true);
                    setFilterModalVisible(false);
                  }}
                >
                  <Text style={styles.modalActionText}>Reset</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}

      <FlatList
        data={filterStatus === 'learned' ? [] : filteredDueFlashcards}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          gap: 20,
          padding: 8,
        }}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          filteredDueFlashcards.length === 0 && filteredLearnedFlashcards.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Icon name={'flashcard'} size={48} color={COLORS.black200} />
              <Text style={styles.emptyTitle}>No flashcards yet</Text>
              <Text style={styles.emptySubtitle}>Create your first flashcard to get started</Text>
            </View>
          ) : null
        }
        ListFooterComponent={(() => (filterStatus === 'due' ? null : <FlatList
          data={filteredLearnedFlashcards}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          style={{
            marginTop: (filteredDueFlashcards.length > 0) ? 0 : -16,
            gap: 20,
          }}
          ListHeaderComponent={<View>
            {
              filteredLearnedFlashcards.length > 0 && <Text style={{
                color: COLORS.black500,
                fontWeight: 'bold',
                marginBottom: -8,
              }}>Learned ({filteredLearnedFlashcards.length})</Text>
            }
          </View>}
        />))()}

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
              handleOpenUpdateFlashcard(selectedFlashcard!);
            }} style={styles.actionButton}>
              <Text style={styles.buttonText}>Update</Text>
            </TouchableOpacity>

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

      {/* Modal Update  */}
      {/* Removed - Update feature moved to UpdateFlashcard.page.tsx */}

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
  searchContainer: {
    paddingHorizontal: 8,
    paddingTop: 0,
    gap: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    fontSize: 16,
    color: COLORS.black700,
    backgroundColor: COLORS.white900,
  },
  filterOpenChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 16,
    backgroundColor: COLORS.white900,
  },
  filterOpenChipText: {
    color: COLORS.black700,
    fontSize: 14,
    fontWeight: '600',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 16,
    backgroundColor: COLORS.white900,
  },
  chipActive: { borderColor: COLORS.red500, backgroundColor: '#ffecec' },
  chipText: { color: COLORS.black700, fontSize: 14 },
  chipTextActive: { color: COLORS.red500, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: COLORS.white900,
    padding: 16,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    gap: 8,
  },
  filterModalTitle: { fontSize: 18, fontWeight: '700' },
  modalSectionTitle: { fontSize: 14, fontWeight: '600' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  modalActionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: COLORS.red500,
    marginRight: 8,
    alignItems: 'center'
  },
  modalActionSecondary: { backgroundColor: '#5856d6' },
  modalActionText: { color: COLORS.white900, fontWeight: '600' },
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.black700,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.black400,
  },
});