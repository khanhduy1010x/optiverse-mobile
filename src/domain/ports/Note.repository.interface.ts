import { Note } from '../entities/Note.entity';

export interface INoteRepository {
  observeAll?(): any;
  list(): Promise<Note[]>;
  create(input: Omit<Note, 'id'>): Promise<string>;
  update(id: string, input: Partial<Omit<Note, 'id'>>): Promise<void>;
  delete(id: string): Promise<void>;
  getById(id: string): Promise<Note | null>;
  getByFolderId(folderId?: string): Promise<Note[]>;
}