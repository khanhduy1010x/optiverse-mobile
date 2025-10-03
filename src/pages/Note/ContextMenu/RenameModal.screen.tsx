import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import Icon from '@/components/common/Icon/Icon.component';
import { RenameModalProps } from '@/types/Note/RenameModal.prop';
import { useRenameModal } from '@/hooks/note/useRenameModal';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { isShowModalRename, itemContextMenu } from '@/redux/selectors/folderNoteUI.selector';
import { hiddenRenameMenu } from '@/redux/slices/folderNoteUI.slice';

const RenameModal: React.FC = () => {
  const {
    newName,
    setNewName,
    handleRename,
    isDisabled,
  } = useRenameModal();

  const visible = useAppSelector(isShowModalRename)
  const dispatch = useAppDispatch()
  const currentItemEdit = useAppSelector(itemContextMenu);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => { dispatch(hiddenRenameMenu()) }}
    >
      <Pressable style={styles.overlay} onPress={() => { dispatch(hiddenRenameMenu()) }}>
        <Pressable style={styles.modal}>
          <View style={styles.header}>
            <Icon
              name={currentItemEdit?.type === 'folder' ? 'folder' : 'noteFile'}
              size={20}
              color={currentItemEdit?.type === 'folder' ? '#FFA500' : '#4A90E2'}
            />
            <Text style={styles.title}>
              Đổi tên {currentItemEdit?.type === 'folder' ? 'thư mục' : 'ghi chú'}
            </Text>
          </View>

          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            placeholder={`Tên ${currentItemEdit?.type === 'folder' ? 'thư mục' : 'ghi chú'}`}
            autoFocus
            selectTextOnFocus
            onSubmitEditing={() => {
              handleRename;
              dispatch(hiddenRenameMenu())
            }}
          />

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => dispatch(hiddenRenameMenu())}
            >
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.confirmButton,
                isDisabled && styles.disabledButton
              ]}
              onPress={handleRename}
              disabled={isDisabled}
            >
              <Text style={[
                styles.confirmButtonText,
                isDisabled && styles.disabledButtonText
              ]}>
                Đổi tên
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  title: {
    marginLeft: 12,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    margin: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    fontSize: 16,
    color: '#333',
  },
  buttons: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 0,
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#E5E5E5',
  },
  disabledButtonText: {
    color: '#999',
  },
});

export default RenameModal;