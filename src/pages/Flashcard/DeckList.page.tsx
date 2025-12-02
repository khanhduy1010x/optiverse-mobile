import React, { useMemo, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TextInput, TouchableOpacity, Pressable } from 'react-native';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { useDeckList } from '@/hooks/flashcard/useDeckList';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';
import { TagPicker } from '@/components/task/TagPicker.component';
import Icon from '@/components/common/Icon/Icon.component';

export default function DeckList({ navigation }: any) {

  const {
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
    refreshDecks,
  } = useDeckList({ navigation });

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'due' | 'upcoming'>('all');
  const [sortDesc, setSortDesc] = useState(true);
  const [hasDescriptionOnly, setHasDescriptionOnly] = useState(false);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const filteredDecks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    let list = decks || [];
    if (q) {
      list = list.filter(d => (d.title || '').toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q));
    }
    if (hasDescriptionOnly) {
      list = list.filter(d => (d.description || '').trim().length > 0);
    }
    if (filterStatus === 'due') {
      list = list.filter(d => (d.nextReview || 0) <= now);
    } else if (filterStatus === 'upcoming') {
      list = list.filter(d => (d.nextReview || 0) > now);
    }
    if (selectedTagIds.length > 0) {
      const idSet = new Set(selectedTagIds);
      list = list.filter(d => Array.isArray(d.tags) && d.tags.some(t => idSet.has(t.id)));
    }
    list = [...list].sort((a, b) => (sortDesc ? b.updatedAt - a.updatedAt : a.updatedAt - b.updatedAt));
    return list;
  }, [decks, search, filterStatus, sortDesc, hasDescriptionOnly, selectedTagIds]);

  return (
    <View style={styles.container}>
      <Header title='Deck list'></Header>
      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search decks"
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
                {(['all','due','upcoming'] as const).map(s => (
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

              {/* Sort */}
              <Text style={styles.modalSectionTitle}>Sort</Text>
              <View style={styles.chipRow}>
                {(['newest','oldest'] as const).map(s => (
                  <TouchableOpacity
                    key={`sort-${s}`}
                    style={[styles.chip, (sortDesc ? 'newest' : 'oldest') === s && styles.chipActive]}
                    onPress={() => setSortDesc(s === 'newest')}
                  >
                    <Text style={[styles.chipText, (sortDesc ? 'newest' : 'oldest') === s && styles.chipTextActive]}>
                      {s === 'newest' ? 'Newest' : 'Oldest'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Description */}
              <Text style={styles.modalSectionTitle}>Description</Text>
              <View style={styles.chipRow}>
                {(['all','with'] as const).map(s => (
                  <TouchableOpacity
                    key={`desc-${s}`}
                    style={[styles.chip, (hasDescriptionOnly ? 'with' : 'all') === s && styles.chipActive]}
                    onPress={() => setHasDescriptionOnly(s === 'with')}
                  >
                    <Text style={[styles.chipText, (hasDescriptionOnly ? 'with' : 'all') === s && styles.chipTextActive]}>
                      {s === 'with' ? 'With description' : 'All'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Tags */}
              <TagPicker
                selected={selectedTagIds}
                onChange={setSelectedTagIds}
                title={'Tags'}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalActionBtn} onPress={() => setFilterModalVisible(false)}>
                  <Text style={styles.modalActionText}>Apply</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalActionBtn, styles.modalActionSecondary]}
                  onPress={() => {
                    setFilterStatus('all');
                    setSortDesc(true);
                    setHasDescriptionOnly(false);
                    setSelectedTagIds([]);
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
        data={filteredDecks}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={async () => { setRefreshing(true); await refreshDecks(); setRefreshing(false); }}
        contentContainerStyle={{
          gap: 20,
          padding: 8
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name={'flashcard'} size={60} color={COLORS.black200} />
            <Text style={styles.emptyTitle}>No decks yet</Text>
            <Text style={styles.emptySubtitle}>Create your first flashcard deck to get started</Text>
          </View>
        }
      />
      <ButtonIcon onPress={() => setModalCreateVisible(true)}></ButtonIcon>

      {/* Modal Create  */}
      {modalCreateVisible && <Modal
        animationType="fade"
        transparent={true}
        visible={modalCreateVisible}
        onRequestClose={() => setModalCreateVisible(false)} // Đóng khi nhấn nút back trên Android
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Title</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your title"
            value={title}
            onChangeText={setTitle}
          />
          {/* Select tags for new deck */}
          <TagPicker
            selected={createTagIds}
            onChange={setCreateTagIds}
            title={'Tags'}
          />
          <View style={styles.buttonsContainer}>
            <TouchableOpacity onPress={() => {
              setTitle('');
              setCreateTagIds([]);
              setModalCreateVisible(false)
            }} style={styles.cancelButton}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleCreateSubmit} style={styles.saveButton}>
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>}

      {/* Modal Tooltip  */}
      {modalTooltipVisible && <Modal
        animationType="fade"
        transparent={true}
        visible={modalTooltipVisible}
        onRequestClose={() => setModalTooltipVisible(false)} // Đóng khi nhấn nút back trên Android
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Actions for {selectedDeck?.title} deck</Text>

            {/* Các lựa chọn xóa hoặc cập nhật */}
            <TouchableOpacity onPress={() => {
              setModalTooltipVisible(false);
              setModalUpdateVisible(true)
            }} style={styles.actionButton}>
              <Text style={styles.buttonText}>Update</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {
              setTitle('');
              setModalTooltipVisible(false);
              setModalDeleteVisible(true)
            }} style={styles.actionButton}>
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>

            {/* Nút đóng modal */}
            <TouchableOpacity onPress={() => {
              setTitle('');
              setModalTooltipVisible(false)
            }} style={styles.cancelButton}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>}

      {/* Modal Update  */}
      {modalUpdateVisible && <Modal
        animationType="fade"
        transparent={true}
        visible={modalUpdateVisible}
        onRequestClose={() => setModalUpdateVisible(false)} // Đóng khi nhấn nút back trên Android
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Deck</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your title"
            value={title}
            onChangeText={setTitle}
          />
          {/* Edit tags for existing deck */}
          <TagPicker
            selected={updateTagIds}
            onChange={setUpdateTagIds}
            title={'Tags'}
          />
          <View style={styles.buttonsContainer}>
            <TouchableOpacity onPress={() => {
              setTitle('');
              setUpdateTagIds([]);
              setModalUpdateVisible(false);
            }} style={styles.cancelButton}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleUpdateSubmit} style={styles.saveButton}>
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
            </View>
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
            <Text style={styles.modalTitle}>Are you sure to delete {selectedDeck?.title} deck</Text>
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
    paddingTop: 8,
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
    gap: 10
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