import { Note } from "./Note.entity";

export type Folder = { 
    id: string; 
    folder_id? : string; 
    title: string;
    updatedAt: number;
}

export type FolderNode = Folder & { 
  children: FolderNode[];
  notes: Note[];
};