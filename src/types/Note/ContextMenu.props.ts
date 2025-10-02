import { ItemAndType } from "@/redux/slices/folderNoteUI.slice";

export interface ContextMenuProps {
  visible: boolean;
  onClose: () => void;
  onRename: () => void;
  onDelete: () => void;
}
