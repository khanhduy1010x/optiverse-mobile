import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";

export interface TreeItemProps {
  item: FolderNode | Note;
  type: "folder" | "note";
  index: number;
}
export interface UseTreeItemProps {
  item: FolderNode | Note;
  type: "folder" | "note";
}
