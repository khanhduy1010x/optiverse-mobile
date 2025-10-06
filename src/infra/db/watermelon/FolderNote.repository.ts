import { IFolderNoteRepository } from "../../../domain/ports/FolderNote.repository.interface";
import { Folder, FolderNode } from "../../../domain/entities/Folder.entity";
import { Note } from "../../../domain/entities/Note.entity";
import { FolderRepository } from "./Folder.repository";
import { NoteRepository } from "./Note.repository";

export class FolderNoteRepository implements IFolderNoteRepository {
  private folderRepository = new FolderRepository();
  private noteRepository = new NoteRepository();

  async buildTree(): Promise<FolderNode[]> {
    let folders: Folder[];
    let notes: Note[];
    const folderMap: Record<string, FolderNode> = {};
    folders = await this.folderRepository.list();
    notes = await this.noteRepository.list();
    folders.forEach((f) => {
      folderMap[f.id] = { ...f, children: [], notes: [] };
    });
    const roots: FolderNode[] = [];
    folders.forEach((f) => {
      if (f.folder_id && folderMap[f.folder_id]) {
        folderMap[f.folder_id].children.push(folderMap[f.id]);
      } else {
        roots.push(folderMap[f.id]);
      }
    });
    notes.forEach((n) => {
      if (n.folder_id && folderMap[n.folder_id]) {
        folderMap[n.folder_id].notes.push(n);
      }
    });
    return roots;
  }

  async findFolderByTitle(title: string): Promise<Folder[]> {
    const folders = await this.folderRepository.list();
    const lower = title.toLowerCase();
    return folders.filter((f) => f.title.toLowerCase().includes(lower));
  }
}
