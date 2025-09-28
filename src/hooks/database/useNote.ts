import { useEffect, useState } from 'react';
import { Note } from '@/domain/entities/Note.entity';
import { container } from '@/depend_inject/container';

export const useNote = () => {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const noteList = await container.noteRepo.list();
      setNotes(noteList);
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  const createNote = async (input: Omit<Note, 'id'>) => {
    try {
      await container.noteRepo.create(input);
      await loadNotes();
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

  const updateNote = async (id: string, input: Partial<Omit<Note, 'id'>>) => {
    try {
      await container.noteRepo.update(id, input);
      await loadNotes();
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await container.noteRepo.delete(id);
      await loadNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const getNoteById = async (id: string) => {
    try {
      return await container.noteRepo.getById(id);
    } catch (error) {
      console.error('Error getting note by id:', error);
      return null;
    }
  };

  const getNotesByFolderId = async (folderId?: string) => {
    try {
      return await container.noteRepo.getByFolderId(folderId);
    } catch (error) {
      console.error('Error getting notes by folder id:', error);
      return [];
    }
  };

  return {
    notes,
    createNote,
    updateNote,
    deleteNote,
    getNoteById,
    getNotesByFolderId,
    loadNotes,
  };
};