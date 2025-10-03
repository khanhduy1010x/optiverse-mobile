import { useState } from "react";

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
