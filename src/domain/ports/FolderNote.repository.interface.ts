import { Folder, FolderNode } from "../entities/Folder.entity";
import { Note } from "../entities/Note.entity";

export interface IFolderNoteRepository {
  buildTree(): Promise<FolderNode[]>;
}
