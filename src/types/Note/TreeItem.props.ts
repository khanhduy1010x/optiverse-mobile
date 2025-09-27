import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";

export interface TreeItemProps {
  item: FolderNode | Note;
  type: 'folder' | 'note';
  level: number;
  isLast?: boolean;
  parentLines?: boolean[];
  onPress?: () => void;
  onLongPress?: () => void;
  onToggle?: () => void;
  isExpanded?: boolean;
  isSelected?: boolean;
  isEditing?: boolean;
  onRename?: (newName: string) => void;
  onCancelEdit?: () => void;
}
