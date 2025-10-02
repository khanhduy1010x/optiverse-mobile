import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { FolderNode } from "@/domain/entities/Folder.entity";

type FolderState = {
  tree: FolderNode[];
  expanded: string[];
  selectedId: string | null;
  editingId: string | null;
};

const initialState: FolderState = {
  tree: [],
  expanded: [],
  selectedId: null,
  editingId: null,
};

const folderSlice = createSlice({
  name: "folder",
  initialState,
  reducers: {
    setTree: (state, action: PayloadAction<FolderNode[]>) => {
      state.tree = action.payload;
    },
    toggleFolder: (state, action: PayloadAction<string>) => {
      if (state.expanded.includes(action.payload)) {
        state.expanded = state.expanded.filter((id) => id !== action.payload);
      } else {
        state.expanded.push(action.payload);
      }
    },
    setEditingFolder: (state, action: PayloadAction<string | null>) => {
      state.editingId = action.payload;
    },
  },
});

export const { setTree, toggleFolder, setEditingFolder } = folderSlice.actions;
export default folderSlice.reducer;
