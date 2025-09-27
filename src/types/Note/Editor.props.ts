import { Note } from "@/domain/entities/Note.entity";

export interface EditorProps {
  selectedNote?: Note;
  onNoteUpdate?: (updatedNote: Note) => void;
}