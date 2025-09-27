import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useFolder } from '@/hooks/database/useFolder';
import { useNote } from '@/hooks/database/useNote';
import { Folder, FolderNode } from '@/domain/entities/Folder.entity';
import { Note } from '@/domain/entities/Note.entity';
import { FolderNoteRepository } from '@/infra/db/watermelon/FolderNote.repository';

interface UseSidebarProps {
  onSelectNote: (note: Note) => void;
  selectedNoteId?: string;
}

export const useSidebar = ({ onSelectNote, selectedNoteId }: UseSidebarProps) => {
  const { folders, createFolder, deleteFolder, updateFolder } = useFolder();
  const { notes, createNote, deleteNote, updateNote } = useNote();
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showCreateNote, setShowCreateNote] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newNoteName, setNewNoteName] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | undefined>();
  const [folderTree, setFolderTree] = useState<FolderNode[]>([]);
  const [breadcrumb, setBreadcrumb] = useState<FolderNode[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [lastSelectedType, setLastSelectedType] = useState<'note' | 'folder' | null>(null);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextItem, setContextItem] = useState<{ item: FolderNode | Note; type: 'folder' | 'note' } | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | undefined>();
  const [editingItemType, setEditingItemType] = useState<'folder' | 'note' | undefined>();
  const folderNoteRepo = new FolderNoteRepository();

  const findPath = (root: FolderNode, targetId: string): FolderNode[] | null => {
    if (root.id === targetId) return [root];
    for (const child of root.children) {
      const path = findPath(child, targetId);
      if (path) return [root, ...path];
    }
    return null;
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  const openFolder = (folderId: string) => {
    setSelectedFolderId(folderId);
    setLastSelectedType('folder');
    for (const root of folderTree) {
      const path = findPath(root, folderId);
      if (path) {
        setBreadcrumb(path);
        return;
      }
    }
  };

  const handleSelectNote = (note: Note) => {
    setLastSelectedType('note');
    onSelectNote(note);
  };

  const goBack = () => {
    setBreadcrumb(prev => prev.slice(0, -1));
  };

  const handleCreateFolder = async () => {
    if (newFolderName.trim()) {
      const currentFolder = breadcrumb.length > 0 ? breadcrumb[breadcrumb.length - 1] : null;
      await createFolder({
        title: newFolderName.trim(),
        folder_id: currentFolder?.id,
        updatedAt: Date.now(),
      });
      setNewFolderName('');
      setShowCreateFolder(false);
      const newTree = await folderNoteRepo.buildTree();
      setFolderTree(newTree);
      if (currentFolder) {
        for (const root of newTree) {
          const path = findPath(root, currentFolder.id);
          if (path) {
            setBreadcrumb(path);
            break;
          }
        }
      }
    }
  };

  const handleCreateNote = async () => {
    if (newNoteName.trim()) {
      const currentFolder = breadcrumb.length > 0 ? breadcrumb[breadcrumb.length - 1] : null;
      const noteId = await createNote({
        title: newNoteName.trim(),
        content: '',
        folder_id: currentFolder?.id,
        updatedAt: Date.now(),
      });
      setNewNoteName('');
      setShowCreateNote(false);
      const newTree = await folderNoteRepo.buildTree();
      setFolderTree(newTree);
      if (currentFolder) {
        for (const root of newTree) {
          const path = findPath(root, currentFolder.id);
          if (path) {
            setBreadcrumb(path);
            break;
          }
        }
      }
    }
  };

  const handleDeleteFolder = (folderId: string) => {
    Alert.alert(
      'Xóa folder',
      'Bạn có chắc chắn muốn xóa folder này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: () => deleteFolder(folderId) },
      ]
    );
  };

  const handleDeleteNote = (noteId: string) => {
    Alert.alert(
      'Xóa note',
      'Bạn có chắc chắn muốn xóa note này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: () => deleteNote(noteId) },
      ]
    );
  };

  const handleRenameFolder = async (folderId: string, newName: string) => {
    try {
      await updateFolder(folderId, { title: newName, updatedAt: Date.now() });
      const newTree = await folderNoteRepo.buildTree();
      setFolderTree(newTree);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể đổi tên folder. Vui lòng thử lại.');
      console.error('Error renaming folder:', error);
    }
  };

  const handleRenameNote = async (noteId: string, newName: string) => {
    try {
      await updateNote(noteId, { title: newName, updatedAt: Date.now() });
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể đổi tên note. Vui lòng thử lại.');
      console.error('Error renaming note:', error);
    }
  };

  const loadFolderTree = async () => {
    try {
      const tree = await folderNoteRepo.buildTree();
      setFolderTree(tree);
    } catch (error) {
      console.error('Error loading folder tree:', error);
    }
  };

  const getCurrentFolderData = () => {
    if (breadcrumb.length === 0) {
      return {
        folders: folderTree,
        notes: notes.filter(note => !note.folder_id)
      };
    }
    const currentFolder = breadcrumb[breadcrumb.length - 1];
    return {
      folders: currentFolder.children,
      notes: currentFolder.notes
    };
  };

  useEffect(() => {
    loadFolderTree();
  }, [folders, notes]);

  const { folders: currentFolders, notes: currentNotes } = getCurrentFolderData();
  const rootNotes = notes.filter(note => !note.folder_id);

  // Context menu handlers
  const handleLongPressFolder = (folder: FolderNode) => {
    setContextItem({ item: folder, type: 'folder' });
    setShowContextMenu(true);
  };

  const handleLongPressNote = (note: Note) => {
    setContextItem({ item: note, type: 'note' });
    setShowContextMenu(true);
  };

  const handleContextMenuRename = () => {
    if (contextItem) {
      setEditingItemId(contextItem.item.id);
      setEditingItemType(contextItem.type);
      setShowContextMenu(false);
      setContextItem(null);
    }
  };

  const handleContextMenuDelete = () => {
    if (contextItem) {
      if (contextItem.type === 'folder') {
        handleDeleteFolder(contextItem.item.id);
      } else {
        handleDeleteNote(contextItem.item.id);
      }
    }
  };

  const handleInlineRename = (itemId: string, itemType: 'folder' | 'note', newName: string) => {
    if (itemType === 'folder') {
      handleRenameFolder(itemId, newName);
    } else {
      handleRenameNote(itemId, newName);
    }
    setEditingItemId(undefined);
    setEditingItemType(undefined);
  };

  const handleCancelEdit = () => {
    setEditingItemId(undefined);
    setEditingItemType(undefined);
  };

  const closeModals = () => {
    setShowContextMenu(false);
    setContextItem(null);
  };

  return {
    // State
    showCreateFolder,
    showCreateNote,
    newFolderName,
    newNoteName,
    breadcrumb,
    currentFolders,
    currentNotes,
    folderTree,
    rootNotes,
    expandedFolders,
    selectedNoteId,
    selectedFolderId,
    lastSelectedType,
    showContextMenu,
    contextItem,
    editingItemId,
    editingItemType,
    
    // Setters
    setShowCreateFolder,
    setShowCreateNote,
    setNewFolderName,
    setNewNoteName,
    setBreadcrumb,
    
    // Handlers
    handleCreateFolder,
    handleCreateNote,
    handleDeleteFolder,
    handleDeleteNote,
    handleRenameFolder,
    handleRenameNote,
    toggleFolder,
    openFolder,
    onSelectNote,
     handleLongPressFolder,
     handleLongPressNote,
     handleContextMenuRename,
     handleContextMenuDelete,
     handleInlineRename,
     handleCancelEdit,
     closeModals,
   };
 };