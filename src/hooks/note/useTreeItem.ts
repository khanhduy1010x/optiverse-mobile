import { useState } from "react";
import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";
import { useAppDispatch } from "@/redux/hook";
import { selectFolder, selectNote } from "@/redux/slices/folderNoteUI.slice";
import { UseTreeItemProps } from "@/types/Note/TreeItem.props";

export const useTreeItem = ({ item, type }: UseTreeItemProps) => {
  const [isPressed, setIsPressed] = useState(false);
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

  const handleSelect = () => {
    if (type === "folder") {
      const folder = item as FolderNode;
      dispatch(selectFolder(folder.id));
    } else {
      const note = item as Note;
      dispatch(selectNote(note));
    }
  };

  return {
    isPressed,
    setIsPressed,
    getItemCount,
    hasChildren,
    handleSelect,
  };
};
