import { useState, useEffect } from "react";
import { Alert } from "react-native";
import { useFolder } from "@/hooks/database/useFolder";
import { useNote } from "@/hooks/database/useNote";
import { Folder, FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";
import { FolderNoteRepository } from "@/infra/db/watermelon/FolderNote.repository";
import { useAppSelector } from "@/redux/hook";
import { selectedFolderId } from "@/redux/selectors/folderNoteUI.selector";

interface UseSidebarProps {
  onSelectNote: (note: Note) => void;
  selectedNoteId?: string;
}

export const useSidebar = ({
  onSelectNote,
  selectedNoteId,
}: UseSidebarProps) => {
  const { folders, createFolder, deleteFolder, updateFolder } = useFolder();
  const { notes, createNote, deleteNote, updateNote } = useNote();
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showCreateNote, setShowCreateNote] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newNoteName, setNewNoteName] = useState("");
  const [folderTree, setFolderTree] = useState<FolderNode[]>([]);
  const [breadcrumb, setBreadcrumb] = useState<FolderNode[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set()
  );
  const [lastSelectedType, setLastSelectedType] = useState<
    "note" | "folder" | null
  >(null);
  const [contextItem, setContextItem] = useState<{
    item: FolderNode | Note;
    type: "folder" | "note";
  } | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | undefined>();
  const [editingItemType, setEditingItemType] = useState<
    "folder" | "note" | undefined
  >();
  const folderNoteRepo = new FolderNoteRepository();
  const currentSelectFolder = useAppSelector(selectedFolderId);
  const findPath = (
    root: FolderNode,
    targetId: string
  ): FolderNode[] | null => {
    if (root.id === targetId) return [root];
    for (const child of root.children) {
      const path = findPath(child, targetId);
      if (path) return [root, ...path];
    }
    return null;
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  const handleCreateFolder = async () => {
    if (newFolderName.trim()) {
      await createFolder({
        title: newFolderName.trim(),
        folder_id: currentSelectFolder || undefined,
        updatedAt: Date.now(),
      });
      setNewFolderName("");
      setShowCreateFolder(false);
      const newTree = await folderNoteRepo.buildTree();
      setFolderTree(newTree);
    }
  };

  const handleCreateNote = async () => {
    if (newNoteName.trim()) {
      const currentFolder =
        breadcrumb.length > 0 ? breadcrumb[breadcrumb.length - 1] : null;
      const noteId = await createNote({
        title: newNoteName.trim(),
        content: "",
        folder_id: currentFolder?.id,
        updatedAt: Date.now(),
      });
      setNewNoteName("");
      setShowCreateNote(false);
      const newTree = await folderNoteRepo.buildTree();
      setFolderTree(newTree);
    }
  };

  const handleDeleteFolder = (folderId: string) => {
    Alert.alert("Xóa folder", "Bạn có chắc chắn muốn xóa folder này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => deleteFolder(folderId),
      },
    ]);
  };

  const handleDeleteNote = (noteId: string) => {
    Alert.alert("Xóa note", "Bạn có chắc chắn muốn xóa note này?", [
      { text: "Hủy", style: "cancel" },
      { text: "Xóa", style: "destructive", onPress: () => deleteNote(noteId) },
    ]);
  };

  const handleRenameFolder = async (folderId: string, newName: string) => {
    try {
      await updateFolder(folderId, { title: newName, updatedAt: Date.now() });
      const newTree = await folderNoteRepo.buildTree();
      setFolderTree(newTree);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể đổi tên folder. Vui lòng thử lại.");
      console.error("Error renaming folder:", error);
    }
  };

  const handleRenameNote = async (noteId: string, newName: string) => {
    try {
      await updateNote(noteId, { title: newName, updatedAt: Date.now() });
    } catch (error) {
      Alert.alert("Lỗi", "Không thể đổi tên note. Vui lòng thử lại.");
      console.error("Error renaming note:", error);
    }
  };

  const handleContextMenuDelete = () => {
    if (contextItem) {
      if (contextItem.type === "folder") {
        handleDeleteFolder(contextItem.item.id);
      } else {
        handleDeleteNote(contextItem.item.id);
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingItemId(undefined);
    setEditingItemType(undefined);
  };

  return {
    // State
    showCreateFolder,
    showCreateNote,
    newFolderName,
    newNoteName,
    breadcrumb,

    folderTree,
    expandedFolders,
    selectedNoteId,
    selectedFolderId,
    lastSelectedType,
    // showContextMenu,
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
    onSelectNote,
    handleContextMenuDelete,
    handleCancelEdit,
  };
};
