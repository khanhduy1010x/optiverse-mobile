import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useNote } from '@/hooks/database/useNote';
import { Note } from '@/domain/entities/Note.entity';

interface UseEditorProps {
  selectedNote?: Note;
  onNoteUpdate?: (updatedNote: Note) => void;
}

export const useEditor = ({ selectedNote, onNoteUpdate }: UseEditorProps) => {
  const { updateNote } = useNote();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setContent(selectedNote.content || '');
      setHasChanges(false);
    } else {
      setTitle('');
      setContent('');
      setHasChanges(false);
    }
  }, [selectedNote]);



  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!selectedNote) return;

    try {
      await updateNote(selectedNote.id, {
        content: content,
        updatedAt: Date.now(),
      });
      const updatedNote = { ...selectedNote, content, updatedAt: Date.now() };
      setHasChanges(false);
      onNoteUpdate?.(updatedNote);
      Alert.alert('Thành công', 'Note đã được lưu!');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu note. Vui lòng thử lại.');
      console.error('Error saving note:', error);
    }
  };

  const handleAutoSave = async () => {
    if (!selectedNote || !hasChanges) return;

    try {
      await updateNote(selectedNote.id, {
        title: title.trim() || 'Untitled',
        content: content,
        updatedAt: Date.now(),
      });
      const updatedNote = { ...selectedNote, title: title.trim() || 'Untitled', content, updatedAt: Date.now() };
      setHasChanges(false);
      onNoteUpdate?.(updatedNote);
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  };

  // Auto-save after 2 seconds of inactivity
  useEffect(() => {
    if (hasChanges) {
      const timer = setTimeout(handleAutoSave, 2000);
      return () => clearTimeout(timer);
    }
  }, [hasChanges, content]);

  return {
    title,
    content,
    hasChanges,
    handleContentChange,
    handleSave,
  };
};