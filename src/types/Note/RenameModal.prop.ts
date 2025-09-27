export interface RenameModalProps {
  visible: boolean;
  onClose: () => void;
  onRename: (newName: string) => void;
  itemType: 'folder' | 'note';
  currentName: string;
}
