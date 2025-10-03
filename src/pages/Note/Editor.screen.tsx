import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useEditor } from '@/hooks/note/useEditor';

import { EditorProps } from '@/types/Note/Editor.props';
import { useAppSelector } from '@/redux/hook';
import { currentNoteSelected } from '@/redux/selectors/folderNoteUI.selector';



export default function Editor() {
  const {
    content,
    hasChanges,
    handleContentChange,
    handleSave,
  } = useEditor();

  const selectedNote = useAppSelector(currentNoteSelected)
  if (!selectedNote) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Chọn một note để bắt đầu chỉnh sửa</Text>
        <Text style={styles.emptySubtext}>Hoặc tạo note mới từ sidebar</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.titleInput, { fontSize: 20, fontWeight: 'bold' }]}>
          {selectedNote && selectedNote.title || 'Tiêu đề note...'}
        </Text>
        <View style={styles.headerActions}>

          <TouchableOpacity
            style={[
              styles.saveButton,
              !hasChanges && styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={!hasChanges}
          >
            <Text
              style={[
                styles.saveButtonText,
                !hasChanges && styles.saveButtonTextDisabled,
              ]}
            >
              Lưu
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        style={styles.contentInput}
        value={content}
        onChangeText={handleContentChange}
        placeholder="Bắt đầu viết..."
        multiline
        textAlignVertical="top"
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Cập nhật lần cuối: {selectedNote && selectedNote.updatedAt
            ? new Date(selectedNote.updatedAt).toLocaleString('vi-VN')
            : 'Chưa có thông tin cập nhật'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  titleInput: {

    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 32,
    paddingLeft: 24,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  unsavedIndicator: {
    backgroundColor: '#ff9500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  unsavedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  saveButtonDisabled: {
    backgroundColor: '#e0e0e0',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  saveButtonTextDisabled: {
    color: '#999',
  },
  contentInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});