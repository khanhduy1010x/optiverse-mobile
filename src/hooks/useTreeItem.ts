import { useState } from 'react';
import { FolderNode } from '@/domain/entities/Folder.entity';
import { Note } from '@/domain/entities/Note.entity';

export interface UseTreeItemProps {
  item: FolderNode | Note;
  type: 'folder' | 'note';
  isEditing?: boolean;
  onRename?: (newName: string) => void;
  onCancelEdit?: () => void;
  onPress?: () => void;
  onToggle?: () => void;
}

export const useTreeItem = ({
  item,
  type,
  isEditing = false,
  onRename,
  onCancelEdit,
  onPress,
  onToggle,
  
}: UseTreeItemProps) => {
  const [isPressed, setIsPressed] = useState(false);
  const [editingName, setEditingName] = useState(item.title);

  const getItemCount = () => {
    if (type === 'folder') {
      const folder = item as FolderNode;
      return folder.children.length + folder.notes.length;
    }
    return 0;
  };

  const hasChildren = () => {
    if (type === 'folder') {
      const folder = item as FolderNode;
      return folder.children.length > 0 || folder.notes.length > 0;
    }
    return false;
  };

  const getItemTitle = () => {
    return item.title;
  };

  const handlePress = () => {
    if (isEditing) return;
    
    if (onPress) {
      onPress();
    }
    
    if (type === 'folder' && hasChildren() && onToggle) {
      onToggle();
    }
  };

  const handleSubmitEditing = () => {
    if (onRename && editingName.trim()) {
      onRename(editingName.trim());
    }
  };

  const handleBlur = () => {
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  return {
    isPressed,
    setIsPressed,
    editingName,
    setEditingName,
    getItemCount,
    hasChildren,
    getItemTitle,
    handlePress,
    handleSubmitEditing,
    handleBlur,
  };
};