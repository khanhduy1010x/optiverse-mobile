import { Folder } from '../entities/Folder.entity';

export interface IFolderRepository {
  observeAll?(): any;
  list(): Promise<Folder[]>;
  create(input: Omit<Folder, 'id'>): Promise<string>;
  update(id: string, input: Partial<Omit<Folder, 'id'>>): Promise<void>;
  delete(id: string): Promise<void>;
  getById(id: string): Promise<Folder | null>;
  getByParentId(parentId?: string): Promise<Folder[]>;
}