import { container } from "@/depend_inject/container";
import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

const folderNoteRepo = container.folderNoteRepo;
const noteRepo = container.noteRepo;

export type ItemType = "folder" | "note";
export type ItemAndType = { item: Note | FolderNode; type: ItemType };

interface UIState {
  selectedNote: Note | null;
  showContextMenu: boolean;
  itemInContextMenu: ItemAndType | null;
  showRenameModal: boolean;
  folderTree: FolderNode[] | null;
  rootNotes: Note[];
  breadcrumb: { id: string; title: string }[];
  currentFolders: FolderNode[];
  currentNotes: Note[];
}

const initialState: UIState = {
  selectedNote: null,
  showContextMenu: false,
  itemInContextMenu: null,
  showRenameModal: false,
  folderTree: null,
  rootNotes: [],
  breadcrumb: [],
  currentFolders: [],
  currentNotes: [],
};

const findPath = (
  nodes: FolderNode[] | null,
  targetId: string
): FolderNode[] | null => {
  if (!nodes) return null;
  for (const node of nodes) {
    if (node.id === targetId) return [node];
    const path = findPath(node.children, targetId);
    if (path) return [node, ...path];
  }
  return null;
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
    selectFolder: (state, action: PayloadAction<string>) => {
      if (!state.folderTree) return;

      const path = findPath(state.folderTree, action.payload);

      if (path) {
        state.breadcrumb = path.map((f) => ({ id: f.id, title: f.title }));
        const current = path[path.length - 1];
        state.currentFolders = current.children;
        state.currentNotes = current.notes;
        state.selectedNote = null;
      }
    },

    goBackFolder: (state, action: PayloadAction<string>) => {
      const index = state.breadcrumb.findIndex((b) => b.id === action.payload);
      if (index !== -1) {
        state.breadcrumb = state.breadcrumb.slice(0, index + 1);
        const last = state.breadcrumb[index];
        const path = findPath(state.folderTree, last.id);
        const folder = path ? path[path.length - 1] : null;
        state.currentFolders = folder?.children ?? [];
        state.currentNotes = folder?.notes ?? [];
        state.selectedNote = null;
      }
    },

    selectNote: (state, action: PayloadAction<Note>) => {
      state.selectedNote = action.payload;
    },

    showContextMenu: (state, action: PayloadAction<ItemAndType>) => {
      state.showContextMenu = true;
      state.itemInContextMenu = action.payload;
    },
    hiddenContextMenu: (state) => {
      state.showContextMenu = false;
      state.itemInContextMenu = null;
    },

    showRenameMenu: (state) => {
      state.showContextMenu = false;
      state.showRenameModal = true;
    },
    hiddenRenameMenu: (state) => {
      state.showRenameModal = false;
    },

    clearSelection: (state) => {
      state.selectedNote = null;
      state.currentFolders = state.folderTree ?? [];
      state.currentNotes = state.rootNotes ?? [];
      state.breadcrumb = [];
    },
  },

  extraReducers: (builder) => {
    builder.addCase(loadFolderTreeThunk.fulfilled, (state, action) => {
      state.folderTree = action.payload.folderTree;
      state.rootNotes = action.payload.rootNotes;

      const currentId = state.breadcrumb[state.breadcrumb.length - 1]?.id;
      if (currentId) {
        const path = findPath(state.folderTree, currentId);
        if (path) {
          state.breadcrumb = path.map((f) => ({ id: f.id, title: f.title }));
          const current = path[path.length - 1];
          state.currentFolders = current.children;
          state.currentNotes = current.notes;
          return;
        }
      }

      state.currentFolders = state.folderTree;
      state.currentNotes = state.rootNotes;
      state.breadcrumb = [];
    });
  },
});

export const {
  selectFolder,
  selectNote,
  clearSelection,
  showContextMenu,
  hiddenContextMenu,
  showRenameMenu,
  hiddenRenameMenu,
  goBackFolder,
} = uiSlice.actions;

export default uiSlice.reducer;
