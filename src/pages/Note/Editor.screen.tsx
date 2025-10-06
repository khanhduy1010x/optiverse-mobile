import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { useEditor } from '@/hooks/note/useEditor';
import { useAppSelector } from '@/redux/hook';
import { currentNoteSelected } from '@/redux/selectors/folderNoteUI.selector';

export default function Editor() {
  const { content, handleContentChange } = useEditor();
  const selectedNote = useAppSelector(currentNoteSelected);
  const richEditor = useRef<RichEditor>(null);

  if (!selectedNote) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Choose one note to starting !</Text>
        <Text style={styles.emptySubtext}>Or create one note from sidebar</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{selectedNote.title || 'Title note...'}</Text>

      </View>

      {/* Toolbar – full actions */}
      <View style={styles.toolbarWrapper}>
        <RichToolbar
          editor={richEditor}
          style={styles.toolbar}
          iconTint="#555"
          selectedIconTint="#007AFF"
          disabledIconTint="#CCC"
          actions={[
            // Undo / Redo
            actions.undo,
            actions.redo,

            // Heading
            actions.heading1,
            actions.heading2,
            actions.heading3,
            actions.heading4,
            actions.heading5,
            actions.heading6,

            // Text styles
            actions.setBold,
            actions.setItalic,
            actions.setUnderline,
            actions.setStrikethrough,
            actions.setSubscript,
            actions.setSuperscript,
            actions.removeFormat,

            // Alignment
            actions.alignLeft,
            actions.alignCenter,
            actions.alignRight,
            actions.alignFull,

            // Lists
            actions.insertOrderedList,
            actions.insertBulletsList,
            actions.checkboxList,

            // Insert
            actions.insertLink,
            actions.insertImage,
            actions.insertVideo,
            actions.table,
            actions.line,
            actions.blockquote,
            actions.code,

            // Indent / Outdent
            actions.indent,
            actions.outdent,

            // Font and Color
            actions.fontSize,
            actions.fontName,
            actions.foreColor,
            actions.hiliteColor,

            // Paragraph and HR
            actions.setParagraph,
            actions.setHR,
          ]}
          iconMap={{
            [actions.foreColor]: () => (
              <Text style={{ color: '#e91e63', fontWeight: 'bold' }}>A</Text>
            ),
            [actions.hiliteColor]: () => (
              <Text style={{ backgroundColor: '#ffff00', fontWeight: 'bold' }}>A</Text>
            ),
            [actions.blockquote]: () => (
              <Text style={{ fontWeight: 'bold', color: '#888' }}>❝</Text>
            ),
            [actions.code]: () => (
              <Text style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{'</>'}</Text>
            ),
            [actions.line]: () => <Text style={{ color: '#aaa' }}>―</Text>,
          }}
          onPressAddImage={() => {
            console.log('📷 Mở image picker để chèn hình');
          }}
        />
      </View>

      {/* Editor */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <RichEditor
          ref={richEditor}
          style={styles.editor}
          initialContentHTML={content}
          onChange={handleContentChange}
          editorStyle={{
            backgroundColor: '#fff',
            color: '#222',
            placeholderColor: '#aaa',
            contentCSSText: `
              font-size:16px;
              line-height:1.7;
              padding:12px;
              font-family: -apple-system, Roboto, sans-serif;
              word-wrap: break-word;
            `,
          }}
        />
      </KeyboardAvoidingView>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Last updated:{' '}
          {selectedNote?.updatedAt
            ? new Date(selectedNote.updatedAt).toLocaleString('vi-VN')
            : 'Chưa có thông tin cập nhật'}
        </Text>
      </View>
    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  emptyText: { fontSize: 18, color: '#666', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#999' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    justifyContent: 'space-between',
  },
  title: { paddingLeft: 22, fontSize: 20, fontWeight: 'bold', color: '#333' },

  saveButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  saveButtonDisabled: { backgroundColor: '#e0e0e0' },
  saveButtonText: { color: '#fff', fontWeight: '500' },
  saveButtonTextDisabled: { color: '#999' },

  toolbarWrapper: {
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    height: 'auto',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },

  editor: { flex: 1, minHeight: 400 },

  footer: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  footerText: { fontSize: 12, color: '#666', textAlign: 'center' },
});
