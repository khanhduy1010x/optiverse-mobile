import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";

export type ItemType = "folder" | "note";
export type ItemAndType = { item: Note | FolderNode; type: ItemType };

export interface UIState {
  selectedNote: Note | null;
  showContextMenu: boolean;
  itemInContextMenu: ItemAndType | null;
  showRenameModal: boolean;
  folderTree: FolderNode[] | null;
  rootNotes: Note[];
  breadcrumb: { id: string; title: string }[];
  currentFolders: FolderNode[];
  currentNotes: Note[];
  searchQuery: string | null;
  showFabMenu: boolean;
  openSlideBar: boolean;
}
