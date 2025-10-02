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

import { ContextMenuProps } from '@/types/Note/ContextMenu.props';
import { useAppSelector } from '@/redux/hook';
import { itemContextMenu } from '@/redux/selectors/folderNoteUI.selector';

const ContextMenu: React.FC<ContextMenuProps> = ({
  visible,
  onClose,
  onRename,
  onDelete,
}) => {
  const item = useAppSelector(itemContextMenu);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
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
              onRename();
              onClose();
            }}
          >
            <Icon name="edit" size={16} color="#666" />
            <Text style={styles.menuText}>Đổi tên</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, styles.deleteItem]}
            onPress={() => {
              onDelete();
              onClose();
            }}
          >
            <Icon name="delete" size={16} color="#FF4444" />
            <Text style={[styles.menuText, styles.deleteText]}>Xóa</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, styles.cancelItem]}
            onPress={onClose}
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