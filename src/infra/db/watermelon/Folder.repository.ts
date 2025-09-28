import { IFolderRepository } from '@/domain/ports/Folder.repository.interface';
import { Folder, FolderNode } from '@/domain/entities/Folder.entity';
import { wmelonDb } from './database';
import FolderModel from './models/Folder.model';
import { Q } from '@nozbe/watermelondb';
import { Note } from '@/domain/entities/Note.entity';

export class FolderRepository implements IFolderRepository {
  private collection = wmelonDb.get<FolderModel>('folders');

  observeAll() {
    return this.collection.query().observe();
  }

  async list(): Promise<Folder[]> {
    const folders = await this.collection.query().fetch();
    return folders.map(folder => ({
      id: folder.id,
      title: folder.title,
      folder_id: folder.folder_id,
      updatedAt: folder.updatedAt,
    }));
  }

  async create(input: Omit<Folder, 'id'>): Promise<string> {
    const folder = await wmelonDb.write(async () => {
      return await this.collection.create(folder => {
        folder.title = input.title;
        folder.folder_id = input.folder_id;
        folder.updatedAt = Date.now();
      });
    });
    return folder.id;
  }

  async update(id: string, input: Partial<Omit<Folder, 'id'>>): Promise<void> {
    await wmelonDb.write(async () => {
      const folder = await this.collection.find(id);
      await folder.update(folder => {
        if (input.title !== undefined) folder.title = input.title;
        if (input.folder_id !== undefined) folder.folder_id = input.folder_id;
        folder.updatedAt = Date.now();
      });
    });
  }

  async delete(id: string): Promise<void> {
    await wmelonDb.write(async () => {
      // Tìm tất cả folder con (recursive)
      const childFolders = await this.getAllChildFolders(id);
      
      // Tìm tất cả note trong folder này và các folder con
      const noteCollection = wmelonDb.get('notes');
      const allFolderIds = [id, ...childFolders.map(f => f.id)];
      const notesToDelete = await noteCollection.query(
        Q.where('folder_id', Q.oneOf(allFolderIds))
      ).fetch();
      
      // Xóa tất cả notes trước
      const noteDeletions = notesToDelete.map(note => note.prepareDestroyPermanently());
      
      // Xóa tất cả child folders
      const folderDeletions = childFolders.map(folder => folder.prepareDestroyPermanently());
      
      // Xóa folder chính
      const mainFolder = await this.collection.find(id);
      const mainFolderDeletion = mainFolder.prepareDestroyPermanently();
      
      // Thực hiện xóa tất cả trong một batch
      await wmelonDb.batch(...noteDeletions, ...folderDeletions, mainFolderDeletion);
    });
  }

  private async getAllChildFolders(parentId: string): Promise<any[]> {
    const directChildren = await this.collection.query(
      Q.where('folder_id', parentId)
    ).fetch();
    
    let allChildren = [...directChildren];
    
    // Recursively get children of children
    for (const child of directChildren) {
      const grandChildren = await this.getAllChildFolders(child.id);
      allChildren = [...allChildren, ...grandChildren];
    }
    
    return allChildren;
  }

  async getById(id: string): Promise<Folder | null> {
    try {
      const folder = await this.collection.find(id);
      return {
        id: folder.id,
        title: folder.title,
        folder_id: folder.folder_id,
        updatedAt: folder.updatedAt,
      };
    } catch {
      return null;
    }
  }

  async getByParentId(parentId?: string): Promise<Folder[]> {
    const query = parentId 
      ? this.collection.query(Q.where('folder_id', parentId))
      : this.collection.query(Q.where('folder_id', Q.eq(null)));
    
    const folders = await query.fetch();
    return folders.map(folder => ({
      id: folder.id,
      title: folder.title,
      folder_id: folder.folder_id,
      updatedAt: folder.updatedAt,
    }));
  }

}