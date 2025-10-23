import React from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TextInput, TouchableOpacity, SectionList, Pressable } from 'react-native';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';
import { useTaskList } from '@/hooks/task/useTaskList';
import Icon from '@/components/common/Icon/Icon.component';
import { TaskPriorityType } from '@/domain/entities/Task.entity';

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
  } = useTaskList({ navigation, route });

  return (
    <View style={styles.container}>
      <Header title={'Task list'}></Header>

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

            <View style={styles.actionRow}>
              <View style={styles.iconGroup}>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.iconButton}
                >
                  <Icon name={'tag'} size={18} color={COLORS.black300} />
                </TouchableOpacity>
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
    width: '90%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
  },
  createCard: {
    alignItems: 'flex-start',
    position: 'relative',
    paddingBottom: 20,
    gap: 8,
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
});