import { Note } from "@/domain/entities/Note.entity";

export interface SidebarProps {
  onSelectNote: (note: Note) => void;
  selectedNoteId?: string;
}