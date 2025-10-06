import { useState, useEffect } from "react";
import { Alert } from "react-native";
import { useNote } from "@/hooks/database/useNote";
import { useAppSelector } from "@/redux/hook";
import { currentNoteSelected } from "@/redux/selectors/folderNoteUI.selector";

export const useEditor = () => {
  const { updateNote } = useNote();
  const [content, setContent] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const selectedNote = useAppSelector(currentNoteSelected);

  useEffect(() => {
    if (selectedNote) {
      setContent(selectedNote.content ?? "");
    }
  }, [selectedNote]);

  useEffect(() => {
    if (hasChanges) {
      const timer = setTimeout(handleAutoSave, 1000);
      return () => clearTimeout(timer);
    }
  }, [hasChanges, content]);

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
      Alert.alert("Thành công", "Note đã được lưu!");
    } catch (error) {
      Alert.alert("Lỗi", "Không thể lưu note. Vui lòng thử lại.");
      console.error("Error saving note:", error);
    }
  };

  const handleAutoSave = async () => {
    if (!selectedNote || !hasChanges) return;

    try {
      await updateNote(selectedNote.id, {
        title: selectedNote.title.trim() || "Untitled",
        content: content,
        updatedAt: Date.now(),
      });
      const updatedNote = {
        ...selectedNote,
        title: selectedNote.title.trim() || "Untitled",
        content,
        updatedAt: Date.now(),
      };
      setHasChanges(false);
    } catch (error) {
      console.error("Auto-save failed:", error);
    }
  };

  return {
    content,
    hasChanges,
    handleContentChange,
    handleSave,
    setHasChanges,
  };
};
