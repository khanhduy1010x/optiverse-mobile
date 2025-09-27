import { useState, useEffect } from 'react';

export interface UseRenameModalProps {
  visible: boolean;
  currentName: string;
  onRename: (newName: string) => void;
  onClose: () => void;
}

export const useRenameModal = ({
  visible,
  currentName,
  onRename,
  onClose,
}: UseRenameModalProps) => {
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (visible) {
      setNewName(currentName);
    }
  }, [visible, currentName]);

  const handleRename = () => {
    if (newName.trim() && newName.trim() !== currentName) {
      onRename(newName.trim());
    }
    onClose();
  };

  const handleCancel = () => {
    setNewName(currentName);
    onClose();
  };

  const isDisabled = !newName.trim() || newName.trim() === currentName;

  return {
    newName,
    setNewName,
    handleRename,
    handleCancel,
    isDisabled,
  };
};