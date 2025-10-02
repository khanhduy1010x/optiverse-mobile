import { useState } from "react";
import { Folder, FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";
import { useAppDispatch } from "@/redux/hook";
import { setNote } from "@/redux/slices/note.slice";
import {
  selectFolder,
  selectNote,
  showContextMenu,
} from "@/redux/slices/folderNoteUI.slice";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

export interface UseTreeItemProps {
  item: FolderNode | Note;
  type: "folder" | "note";
  isEditing?: boolean;
  onRename?: (newName: string) => void;
  onCancelEdit?: () => void;
}

export const useTreeItem = ({
  item,
  type,
  onRename,
  onCancelEdit,
}: UseTreeItemProps) => {
  const [isPressed, setIsPressed] = useState(false);
  const [editingName, setEditingName] = useState(item.title);
  const dispatch = useAppDispatch();

  const getItemCount = () => {
    if (type === "folder") {
      const folder = item as FolderNode;
      return folder.children.length + folder.notes.length;
    }
    return 0;
  };

  const hasChildren = () => {
    if (type === "folder") {
      const folder = item as FolderNode;
      return folder.children.length > 0 || folder.notes.length > 0;
    }
    return false;
  };

  const handleSelect = (
    type: string,
    idFolder: string | null = null,
    note: Note | null
  ) => {
    if (idFolder && type == "folder") {
      dispatch(selectFolder(idFolder));
    } else if (note && type != "folder") {
      dispatch(selectNote(note));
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

  const handleShowContextMenu = () => {
    dispatch(showContextMenu({ item, type }));
  };

  return {
    isPressed,
    setIsPressed,
    editingName,
    setEditingName,
    getItemCount,
    hasChildren,
    handleSubmitEditing,
    handleBlur,
    handleSelect,
    handleShowContextMenu,
  };
};
