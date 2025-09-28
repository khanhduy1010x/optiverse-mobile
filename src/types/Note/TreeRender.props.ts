import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";

export interface TreeRendererProps {
  folderTree: FolderNode[];
  rootNotes: Note[];
  expandedFolders: Set<string>;
  selectedNoteId?: string;
  selectedFolderId?: string;
  lastSelectedType: 'note' | 'folder' | null;
  onSelectNote: (note: Note) => void;
  onSelectFolder: (folderId: string) => void;
  onToggleFolder: (folderId: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onRenameFolder: (folderId: string, newName: string) => void;
  onRenameNote: (noteId: string, newName: string) => void;
  onLongPressFolder: (folder: FolderNode) => void;
  onLongPressNote: (note: Note) => void;
  editingItemId?: string;
  editingItemType?: 'folder' | 'note';
  onCancelEdit: () => void;
}