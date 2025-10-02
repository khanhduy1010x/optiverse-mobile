import { useState } from "react";
import { Note as NoteType } from "@/domain/entities/Note.entity";

export const useNotePage = () => {
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  return {
    isOpen,
    toggleSidebar,
  };
};
