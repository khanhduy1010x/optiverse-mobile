import { container } from "@/depend_inject/container";
import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";
import { FolderNoteRepository } from "@/infra/db/watermelon/FolderNote.repository";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

const folderNoteRepo = container.folderNoteRepo;
const noteRepo = container.noteRepo;
export type ItemType = "folder" | "note";
export type ItemAndType = { item: Note | FolderNode; type: ItemType };
interface UIState {
  // expandedFolders: Set<string>;
  editingItemId: string | null;
  editingItemType: ItemType | null;
  selectedFolderId: string | null;
  selectedNote: Note | null;
  lastSelectedType: ItemType | null;
  showContextMenu: boolean;
  itemInContextMenu: ItemAndType | null;
  folderTree: FolderNode[] | null;
  rootNotes: Note[];
}

const initialState: UIState = {
  // expandedFolders: new Set(),
  editingItemId: null,
  editingItemType: null,
  selectedFolderId: null,
  selectedNote: null,
  lastSelectedType: null,
  showContextMenu: false,
  itemInContextMenu: null,
  folderTree: null,
  rootNotes: [],
};

export const loadFolderTreeThunk = createAsyncThunk(
  "ui/loadFolderTree",
  async () => {
    const folderTree = await folderNoteRepo.buildTree();
    const allNotes = await noteRepo.list();
    const rootNotes = allNotes.filter((n) => !n.folder_id);
    return { folderTree, rootNotes };
  }
);
const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleFolder: (state, action: PayloadAction<string>) => {
      // if (state.expandedFolders.has(action.payload)) {
      //   state.expandedFolders.delete(action.payload);
      // } else {
      //   state.expandedFolders.add(action.payload);
      // }
    },
    startRename: (
      state,
      action: PayloadAction<{ id: string; type: ItemType }>
    ) => {
      state.editingItemId = action.payload.id;
      state.editingItemType = action.payload.type;
    },
    cancelRename: (state) => {
      state.editingItemId = null;
      state.editingItemType = null;
    },
    selectFolder: (state, action: PayloadAction<string>) => {
      state.selectedFolderId = action.payload;
      state.lastSelectedType = "folder";
    },
    selectNote: (state, action: PayloadAction<Note>) => {
      state.selectedNote = action.payload;
      state.lastSelectedType = "note";
    },
    showContextMenu: (state, action: PayloadAction<ItemAndType>) => {
      state.showContextMenu = true;
      state.itemInContextMenu = action.payload;
    },
    hiddenContextMenu: (state) => {
      state.showContextMenu = false;
      state.itemInContextMenu = null;
    },
    clearSelection: (state) => {
      state.selectedFolderId = null;
      state.selectedNote = null;
      state.lastSelectedType = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadFolderTreeThunk.fulfilled, (state, action) => {
      state.folderTree = action.payload.folderTree;
      state.rootNotes = action.payload.rootNotes;
    });
  },
});

export const {
  toggleFolder,
  startRename,
  cancelRename,
  selectFolder,
  selectNote,
  clearSelection,
  showContextMenu,
  hiddenContextMenu,
} = uiSlice.actions;

export default uiSlice.reducer;
