import React from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TextInput, TouchableOpacity, SectionList, Pressable } from 'react-native';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';
import { useTaskList } from '@/hooks/task/useTaskList';
import Icon from '@/components/common/Icon/Icon.component';
import { TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';
import DatePicker from 'react-native-date-picker';
import { format } from 'date-fns';
import TagPicker from '@/components/task/TagPicker.component';

export default function TaskList({ navigation, route }: any) {

  const {
    renderItem,
    modalDeleteVisible,
    setModalDeleteVisible,
    modalTooltipVisible,
    setModalTooltipVisible,
    modalCreateVisible, setModalCreateVisible,
    title, setTitle,
    description, setDescription,
    createPriority, setCreatePriority,
    handleDeleteSubmit,
    handleCreateSubmit,
    dataSectionList, setDataSectionList,
    searchQuery, setSearchQuery,
    filterPriority, setFilterPriority,
    filterStatus, setFilterStatus,
    filterStartTime, setFilterStartTime,
    filterEndTime, setFilterEndTime,
    filterSelectedTags, setFilterSelectedTags,
    refreshing, refresh,
    createSelectedTags, setCreateSelectedTags,
  } = useTaskList({ navigation, route });

  // remove inline date pickers state
  // const [startPickerOpen, setStartPickerOpen] = React.useState(false);
  // const [endPickerOpen, setEndPickerOpen] = React.useState(false);

  const [filterModalVisible, setFilterModalVisible] = React.useState(false);
  const [openStartPicker, setOpenStartPicker] = React.useState(false);
  const [openEndPicker, setOpenEndPicker] = React.useState(false);

  return (
    <View style={styles.container}>
      <Header title={'Task list'}></Header>

      <View style={styles.searchContainer}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity style={styles.filterOpenChip} onPress={() => setFilterModalVisible(true)}>
            <Text style={styles.filterOpenChipText}>Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* removed inline filter chips and date pickers; now handled in modal */}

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
              <Text style={styles.modalTitle}>Filters</Text>

              {/* Priority */}
              <Text style={styles.modalSectionTitle}>Priority</Text>
              <View style={styles.chipRow}>
                {(['all','low','medium','high'] as const).map(p => (
                  <TouchableOpacity
                    key={`priority-${p}`}
                    style={[styles.chip, filterPriority === p && styles.chipActive]}
                    onPress={() => setFilterPriority(p as TaskPriorityType | 'all')}
                  >
                    <Text style={[styles.chipText, filterPriority === p && styles.chipTextActive]}>
                      {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Status */}
              <Text style={styles.modalSectionTitle}>Status</Text>
              <View style={styles.chipRow}>
                {(['all','pending','completed','overdue'] as const).map(s => (
                  <TouchableOpacity
                    key={`status-${s}`}
                    style={[styles.chip, filterStatus === s && styles.chipActive]}
                    onPress={() => setFilterStatus(s as TaskStatusType | 'all')}
                  >
                    <Text style={[styles.chipText, filterStatus === s && styles.chipTextActive]}>
                      {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Time Range */}
              <Text style={styles.modalSectionTitle}>Time Range</Text>
              <View style={styles.timeRow}>
                <TouchableOpacity style={styles.timeChip} onPress={() => setOpenStartPicker(true)}>
                  <Icon name={'calendar'} size={16} color={COLORS.black300} />
                  <Text style={styles.timeChipText}>
                    Start: {filterStartTime ? format(new Date(filterStartTime), 'MMM d, yyyy') : 'Any'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.timeChip} onPress={() => setOpenEndPicker(true)}>
                  <Icon name={'calendar'} size={16} color={COLORS.black300} />
                  <Text style={styles.timeChipText}>
                    End: {filterEndTime ? format(new Date(filterEndTime), 'MMM d, yyyy') : 'Any'}
                  </Text>
                </TouchableOpacity>
                {(filterStartTime || filterEndTime) && (
                  <TouchableOpacity style={styles.clearButton} onPress={() => { setFilterStartTime(null); setFilterEndTime(null); }}>
                    <Text style={styles.clearButtonText}>Clear</Text>
                  </TouchableOpacity>
                )}
              </View>

              <DatePicker
                modal
                mode="date"
                open={openStartPicker}
                date={filterStartTime ? new Date(filterStartTime) : new Date()}
                onConfirm={(date) => { setOpenStartPicker(false); setFilterStartTime(date.getTime()); }}
                onCancel={() => setOpenStartPicker(false)}
              />
              <DatePicker
                modal
                mode="date"
                open={openEndPicker}
                date={filterEndTime ? new Date(filterEndTime) : new Date()}
                onConfirm={(date) => { setOpenEndPicker(false); setFilterEndTime(date.getTime()); }}
                onCancel={() => setOpenEndPicker(false)}
              />

              {/* Tags */}
              <View style={{ width: '100%' }}>
                <TagPicker selected={filterSelectedTags} onChange={setFilterSelectedTags} />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalActionBtn} onPress={() => setFilterModalVisible(false)}>
                  <Text style={styles.modalActionText}>Apply</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalActionBtn, styles.modalActionSecondary]}
                  onPress={() => {
                    setFilterPriority('all');
                    setFilterStatus('all');
                    setFilterStartTime(null);
                    setFilterEndTime(null);
                    setFilterSelectedTags([]);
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

      <SectionList
        sections={dataSectionList}
        renderItem={renderItem}
        renderSectionHeader={({ section }) => (
          <View key={section.date}>
            <Text style={{fontWeight: 'bold'}}>{section.date}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          gap: 8,
          padding: 8,
        }}
        refreshing={refreshing}
        onRefresh={refresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name={'check'} size={48} color={COLORS.black200} />
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptySubtitle}>Create your first task to get started</Text>
          </View>
        }
      />

      <ButtonIcon iconName='add'
        onPress={() => {
          setModalCreateVisible(true)
        }}
        style={{
          backgroundColor: COLORS.red500
        }}
      ></ButtonIcon>

      {/* Modal Tooltip  */}
      {modalTooltipVisible && <Modal
        animationType="fade"
        transparent={true}
        visible={modalTooltipVisible}
        onRequestClose={() => setModalTooltipVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Actions for task</Text>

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

      {/* Modal Create  */}
      {modalCreateVisible && <Modal
        animationType="fade"
        transparent={true}
        visible={modalCreateVisible}
        onRequestClose={() => {
          setTitle('');
          setDescription('');
          setCreatePriority(TaskPriorityType.medium);
          setModalCreateVisible(false);
        }}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => {
            setTitle('');
            setDescription('');
            setCreatePriority(TaskPriorityType.medium);
            setModalCreateVisible(false);
          }}
        >
          <Pressable style={[styles.modalContent, styles.createCard]} onPress={() => {}}>

            <TextInput
              style={styles.createTitleInput}
              placeholder="Title"
              value={title}
              onChangeText={setTitle}
            />

            <TextInput
              style={styles.createDescriptionInput}
              placeholder="Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            {/* Tag Picker */}
            <View style={{ width: '100%' }}>
              <TagPicker selected={createSelectedTags} onChange={setCreateSelectedTags} />
            </View>

            <View style={styles.actionRow}>
              <View style={styles.iconGroup}>
                {/* Retain priority toggle */}
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.iconButton}
                  onPress={() => {
                    const next = createPriority === 'low'
                      ? 'medium'
                      : createPriority === 'medium'
                        ? 'high'
                        : 'low';
                    setCreatePriority(next as any);
                  }}
                >
                  <Icon
                    name={'flag'}
                    size={18}
                    color={createPriority === 'high' ? COLORS.red500 : createPriority === 'medium' ? COLORS.yellow500 : COLORS.black300}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={handleCreateSubmit} style={styles.inlineSaveButton}>
                <View style={{ transform: [{ rotate: '-90deg' }] }}>
                  <Icon name={'arrow'} size={20} color={COLORS.white900} />
                </View>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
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
            <Text style={styles.modalTitle}>Are you sure to delete this task</Text>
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
  // Modal (Filters)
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
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalSectionTitle: { fontSize: 14, fontWeight: '600' },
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
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 16,
    backgroundColor: COLORS.white900,
  },
  timeChipText: {
    color: COLORS.black700,
    fontSize: 14,
  },
  clearButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  clearButtonText: {
    color: COLORS.red500,
    fontWeight: '600',
  },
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

  // Shared modal styles (Create/Delete)
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
    gap: 14,
  },
  createCard: {
    alignItems: 'flex-start',
    position: 'relative',
    paddingBottom: 20,
    gap: 8,
  },
  // Create modal inputs
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 20,
  },
  createTitleInput: {
    width: '100%',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.black700,
    paddingVertical: 8,
  },
  createDescriptionInput: {
    width: '100%',
    fontSize: 14,
    color: COLORS.black300,
    paddingVertical: 6,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  iconGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  iconButton: {
    padding: 6,
    borderRadius: 6,
  },
  inlineSaveButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.red500,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  floatingSaveButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.red500,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  closeButtonTop: {
    position: 'absolute',
    right: 10,
    top: 10,
    padding: 6,
    zIndex: 1,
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
  buttonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center'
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