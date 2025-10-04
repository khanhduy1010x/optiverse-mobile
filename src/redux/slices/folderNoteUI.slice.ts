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
  searchQuery: string | null;
  showFabMenu: boolean;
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
  searchQuery: null,
  showFabMenu: false,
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
        state.searchQuery = null;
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
      }
    },
    selectNote: (state, action: PayloadAction<Note>) => {
      const note = action.payload;
      state.selectedNote = note;

      if (note.folder_id && state.folderTree) {
        const path = findPath(state.folderTree, note.folder_id);

        if (path) {
          state.breadcrumb = path.map((f) => ({ id: f.id, title: f.title }));

          const current = path[path.length - 1];
          state.currentFolders = current.children;
          state.currentNotes = current.notes;
        } else {
          state.breadcrumb = [];
          state.currentFolders = state.folderTree ?? [];
          state.currentNotes = state.rootNotes ?? [];
        }
      } else {
        state.breadcrumb = [];
        state.currentFolders = state.folderTree ?? [];
        state.currentNotes = state.rootNotes ?? [];
      }

      state.searchQuery = null;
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
    handleSearchQuery: (state) => {
      state.showRenameModal = false;
    },
    handleActiveFabMenu: (state) => {
      state.showFabMenu = !state.showFabMenu;
    },
    clearSelection: (state) => {
      state.currentFolders = state.folderTree ?? [];
      state.currentNotes = state.rootNotes ?? [];
      state.breadcrumb = [];
    },
    setSearchQuery: (state, action: PayloadAction<string | null>) => {
      state.searchQuery = action.payload;

      if (!action.payload || action.payload.trim() === "") {
        if (state.breadcrumb.length > 0) {
          const currentId = state.breadcrumb[state.breadcrumb.length - 1].id;
          const path = findPath(state.folderTree, currentId);
          const current = path ? path[path.length - 1] : null;
          state.currentFolders = current?.children ?? [];
          state.currentNotes = current?.notes ?? [];
        } else {
          state.currentFolders = state.folderTree ?? [];
          state.currentNotes = state.rootNotes ?? [];
        }
        return;
      }

      const query = action.payload.toLowerCase();
      const foundFolders: FolderNode[] = [];
      const foundNotes: Note[] = [];

      const traverse = (nodes: FolderNode[]) => {
        for (const node of nodes) {
          if (node.title.toLowerCase().includes(query)) {
            foundFolders.push(node);
          }
          if (node.notes) {
            for (const note of node.notes) {
              if (note.title.toLowerCase().includes(query)) {
                foundNotes.push(note);
              }
            }
          }
          if (node.children?.length) traverse(node.children);
        }
      };

      if (state.folderTree) traverse(state.folderTree);

      for (const note of state.rootNotes) {
        if (note.title.toLowerCase().includes(query)) {
          foundNotes.push(note);
        }
      }

      state.currentFolders = foundFolders;
      state.currentNotes = foundNotes;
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
  setSearchQuery,
  handleActiveFabMenu,
} = uiSlice.actions;

export default uiSlice.reducer;
