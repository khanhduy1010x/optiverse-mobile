import { useState, useEffect } from "react";
import { useNote } from "./database/useNote";
import { useAppSelector } from "@/redux/hook";
import {
  lastSelectedType,
  selectedFolderId,
  selectedNoteId,
} from "@/redux/selectors/folderNoteUI.selector";
import { useFolder } from "./database/useFolder";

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
  const { updateNote } = useNote();
  const { updateFolder } = useFolder();

  const currentType = useAppSelector(lastSelectedType);
  const currentNoteId = useAppSelector(selectedNoteId);
  const currentFolderId = useAppSelector(selectedFolderId);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    if (visible) {
      setNewName(currentName);
    }
  }, [visible, currentName]);

  const handleRename = async () => {
    if (newName.trim() && newName.trim() !== currentName) {
      switch (currentType) {
        case "note":
          currentNoteId &&
            (await updateNote(currentNoteId, {
              title: newName,
              updatedAt: Date.now(),
            }));
        case "folder":
          currentFolderId &&
            (await updateFolder(currentFolderId, {
              title: newName,
              updatedAt: Date.now(),
            }));
      }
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
