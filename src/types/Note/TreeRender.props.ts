import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";

export interface TreeRendererProps {
  expandedFolders: Set<string>;
  onToggleFolder: (folderId: string) => void;
}
export interface TreeNodeData {
  key: string;
  item: FolderNode | Note;
  type: "folder" | "note";
}
