import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import Icon from '../../../components/common/Icon/Icon.component';

import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { isActiveContextMenu, itemContextMenu } from '@/redux/selectors/folderNoteUI.selector';
import { hiddenContextMenu, showRenameMenu } from '@/redux/slices/folderNoteUI.slice';
import { useFolder } from '@/hooks/database/useFolder';
import { useNote } from '@/hooks/database/useNote';

const ContextMenu: React.FC = () => {
  const item = useAppSelector(itemContextMenu);
  const visible = useAppSelector(isActiveContextMenu)
  const { deleteFolder } = useFolder();
  const { deleteNote } = useNote();
  const dispatch = useAppDispatch()

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => { dispatch(hiddenContextMenu()) }}
    >
      <Pressable style={styles.overlay} onPress={() => { dispatch(hiddenContextMenu()) }}>
        <View style={styles.menu}>
          <View style={styles.header}>
            <Icon
              name={item?.type === 'folder' ? 'folder' : 'noteFile'}
              size={16}
              color={item?.type === 'folder' ? '#FFA500' : '#4A90E2'}
            />
            <Text style={styles.itemName} numberOfLines={1}>
              {item?.item.title}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              dispatch(showRenameMenu())
            }}
          >
            <Icon name="edit" size={16} color="#666" />
            <Text style={styles.menuText}>Đổi tên</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, styles.deleteItem]}
            onPress={() => {
              if (!item) return;
              if (item.type === "folder") {
                deleteFolder(item.item.id);
              } else {
                deleteNote(item.item.id);
              }

              dispatch(hiddenContextMenu());
            }}
          >
            <Icon name="delete" size={16} color="#FF4444" />
            <Text style={[styles.menuText, styles.deleteText]}>Xóa</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, styles.cancelItem]}
            onPress={() => { dispatch(hiddenContextMenu()) }}
          >
            <Text style={[styles.menuText, styles.cancelText]}>Hủy</Text>
          </TouchableOpacity>
        </View>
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
  },
  menu: {
    backgroundColor: 'white',
    borderRadius: 12,
    minWidth: 200,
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
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  itemName: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  deleteItem: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  menuText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  deleteText: {
    color: '#FF4444',
  },
  cancelItem: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#666',
    textAlign: 'center',
    marginLeft: 0,
  },
});

export default ContextMenu;