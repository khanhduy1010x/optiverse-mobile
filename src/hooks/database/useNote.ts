import { Note } from "@/domain/entities/Note.entity";
import { container } from "@/depend_inject/container";
import { useAppDispatch } from "@/redux/hook";
import { loadFolderTreeThunk } from "@/redux/slices/folderNoteUI.slice";

export const useNote = () => {
  const dispatch = useAppDispatch();

  const createNote = async (input: Omit<Note, "id">) => {
    try {
      await container.noteRepo.create(input);
      dispatch(loadFolderTreeThunk());
    } catch (error) {
      console.error("Error creating note:", error);
    }
  };

  const updateNote = async (id: string, input: Partial<Omit<Note, "id">>) => {
    try {
      await container.noteRepo.update(id, input);
      dispatch(loadFolderTreeThunk());
    } catch (error) {
      console.error("Error updating note:", error);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await container.noteRepo.delete(id);
      dispatch(loadFolderTreeThunk());
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  return {
    createNote,
    updateNote,
    deleteNote,
  };
};
