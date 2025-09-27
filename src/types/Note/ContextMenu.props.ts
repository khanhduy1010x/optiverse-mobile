export interface ContextMenuProps {
  visible: boolean;
  onClose: () => void;
  onRename: () => void;
  onDelete: () => void;
  itemType: 'folder' | 'note';
  itemName: string;
}
