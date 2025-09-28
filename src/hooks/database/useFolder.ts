import { useEffect, useState } from 'react';
import { Folder } from '@/domain/entities/Folder.entity';
import { container } from '@/depend_inject/container';

export const useFolder = () => {
  const [folders, setFolders] = useState<Folder[]>([]);

  useEffect(() => {
    loadFolders();
  }, []);

  const loadFolders = async () => {
    try {
      const folderList = await container.folderRepo.list();
      setFolders(folderList);
    } catch (error) {
      console.error('Error loading folders:', error);
    }
  };

  const createFolder = async (input: Omit<Folder, 'id'>) => {
    try {
      await container.folderRepo.create(input);
      await loadFolders();
    } catch (error) {
      console.error('Error creating folder:', error);
    }
  };

  const updateFolder = async (id: string, input: Partial<Omit<Folder, 'id'>>) => {
    try {
      await container.folderRepo.update(id, input);
      await loadFolders();
    } catch (error) {
      console.error('Error updating folder:', error);
    }
  };

  const deleteFolder = async (id: string) => {
    try {
      await container.folderRepo.delete(id);
      await loadFolders();
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  };

  const getFolderById = async (id: string) => {
    try {
      return await container.folderRepo.getById(id);
    } catch (error) {
      console.error('Error getting folder by id:', error);
      return null;
    }
  };

  const getFoldersByParentId = async (parentId?: string) => {
    try {
      return await container.folderRepo.getByParentId(parentId);
    } catch (error) {
      console.error('Error getting folders by parent id:', error);
      return [];
    }
  };

  return {
    folders,
    createFolder,
    updateFolder,
    deleteFolder,
    getFolderById,
    getFoldersByParentId,
    loadFolders,
  };
};