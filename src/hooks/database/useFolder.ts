import { Folder } from "@/domain/entities/Folder.entity";
import { container } from "@/depend_inject/container";
import { useAppDispatch } from "@/redux/hook";
import { loadFolderTreeThunk } from "@/redux/slices/folderNoteUI.slice";

export const useFolder = () => {
  const dispatch = useAppDispatch();

  const createFolder = async (input: Omit<Folder, "id">) => {
    try {
      const id = await container.folderRepo.create(input);
      dispatch(loadFolderTreeThunk());
      return id;
    } catch (error) {
      console.error("Error creating folder:", error);
    }
  };

  const updateFolder = async (
    id: string,
    input: Partial<Omit<Folder, "id">>
  ) => {
    try {
      await container.folderRepo.update(id, input);
      dispatch(loadFolderTreeThunk());
    } catch (error) {
      console.error("Error updating folder:", error);
    }
  };

  const deleteFolder = async (id: string) => {
    try {
      await container.folderRepo.delete(id);
      dispatch(loadFolderTreeThunk());
    } catch (error) {
      console.error("Error deleting folder:", error);
    }
  };

  return {
    createFolder,
    updateFolder,
    deleteFolder,
  };
};
