import { useState } from 'react';
import { Note as NoteType } from '@/domain/entities/Note.entity';

export const useNotePage = () => {
  const [selectedNote, setSelectedNote] = useState<NoteType | undefined>();
  const [isOpen, setIsOpen] = useState(true);

  const handleSelectNote = (note: NoteType) => {
    setSelectedNote(note);
  };

  const handleNoteUpdate = (updatedNote: NoteType) => {
    setSelectedNote(updatedNote);
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return {
    selectedNote,
    isOpen,
    handleSelectNote,
    handleNoteUpdate,
    toggleSidebar,
  };
};