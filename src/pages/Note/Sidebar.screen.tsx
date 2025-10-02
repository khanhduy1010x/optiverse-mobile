import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useSidebar } from '@/hooks/useSidebar';
import TreeRenderer from './TreeRenderer/TreeRenderer.screen';
import ContextMenu from '@/pages/Note/ContextMenu/ContextMenu.screen';

import { SidebarProps } from '@/types/Note/Slidebar.props';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { isActiveContextMenu } from '@/redux/selectors/folderNoteUI.selector';
import { hiddenContextMenu } from '@/redux/slices/folderNoteUI.slice';



export default function Sidebar({ onSelectNote, selectedNoteId }: SidebarProps) {
  const {
    showCreateFolder,
    showCreateNote,
    newFolderName,
    newNoteName,
    folderTree,
    rootNotes,
    expandedFolders,
    selectedFolderId,
    lastSelectedType,
    // showContextMenu,
    contextItem,
    editingItemId,
    editingItemType,
    setShowCreateFolder,
    setShowCreateNote,
    setNewFolderName,
    setNewNoteName,
    handleCreateFolder,
    handleCreateNote,
    handleDeleteFolder,
    handleDeleteNote,
    handleRenameFolder,
    handleRenameNote,
    toggleFolder,
    // openFolder,
    onSelectNote: handleSelectNote,
    // handleLongPressFolder,
    // handleLongPressNote,
    // handleContextMenuRename,
    handleContextMenuDelete,
    handleCancelEdit,
    // closeModals,
  } = useSidebar({ onSelectNote, selectedNoteId });
  const showContextMenu = useAppSelector(isActiveContextMenu);
  const dispatch = useAppDispatch()
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notes</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateFolder(true)}
          >
            <Text style={styles.buttonText}>+ Folder</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateNote(true)}
          >
            <Text style={styles.buttonText}>+ Note</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showCreateFolder && (
        <View style={styles.createForm}>
          <TextInput
            style={styles.input}
            placeholder="Tên folder"
            value={newFolderName}
            onChangeText={setNewFolderName}
            autoFocus
          />
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowCreateFolder(false)}
            >
              <Text>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleCreateFolder}
            >
              <Text style={styles.saveButtonText}>Tạo</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {showCreateNote && (
        <View style={styles.createForm}>
          <TextInput
            style={styles.input}
            placeholder="Tên note"
            value={newNoteName}
            onChangeText={setNewNoteName}
            autoFocus
          />
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowCreateNote(false)}
            >
              <Text>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleCreateNote}
            >
              <Text style={styles.saveButtonText}>Tạo</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TreeRenderer
          folderTree={folderTree}
          rootNotes={rootNotes}
          expandedFolders={expandedFolders}
          onSelectNote={handleSelectNote}
          onSelectFolder={() => { }}
          onToggleFolder={toggleFolder}
          onDeleteFolder={handleDeleteFolder}
          onDeleteNote={handleDeleteNote}
          onRenameFolder={() => { }}
          onRenameNote={() => { }}
          onLongPressFolder={() => { }}
          onLongPressNote={() => { }}
          editingItemId={editingItemId}
          editingItemType={editingItemType}
          onCancelEdit={handleCancelEdit}
        />
      </ScrollView>

      <ContextMenu
        visible={showContextMenu}
        onClose={() => { dispatch(hiddenContextMenu()) }}
        onRename={() => { }}
        onDelete={handleContextMenuDelete}

      />


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },

  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },

  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  createButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },

  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },

  createForm: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },

  formButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },

  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },

  saveButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },

  saveButtonText: {
    color: '#fff',
    fontWeight: '500',
  },

  content: {
    flex: 1,
    backgroundColor: '#fff',
  },

  scrollContent: {
    paddingBottom: 50,
  },
});
