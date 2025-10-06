import { useState, useEffect } from "react";
import { useNote } from "../database/useNote";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
  itemContextMenu,
  selectedNoteId,
} from "@/redux/selectors/folderNoteUI.selector";
import { useFolder } from "../database/useFolder";
import { hiddenRenameMenu } from "@/redux/slices/folderNoteUI.slice";

export const useRenameModal = () => {
  const { updateNote } = useNote();
  const { updateFolder } = useFolder();
  const item = useAppSelector(itemContextMenu);
  const currentType = item?.type;
  const currentNoteId = useAppSelector(selectedNoteId);
  const currentFolderId = currentType == "folder" ? item?.item.id : undefined;
  const [newName, setNewName] = useState("");
  const currentName = item?.item.title;
  const dispatch = useAppDispatch();
  useEffect(() => {
    setNewName(currentName || "");
  }, [item]);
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
      dispatch(hiddenRenameMenu());
    }
  };

  const isDisabled = !newName.trim() || newName.trim() === currentName;
  return {
    newName,
    setNewName,
    handleRename,
    isDisabled,
  };
};
