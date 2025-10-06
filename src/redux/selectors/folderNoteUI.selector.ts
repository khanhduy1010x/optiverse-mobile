import { RootState } from "@/redux/store";

export const selectedNoteId = (state: RootState) =>
  state.folderNoteUI.selectedNote?.id;

export const currentNoteSelected = (state: RootState) =>
  state.folderNoteUI.selectedNote;

export const isActiveContextMenu = (state: RootState) =>
  state.folderNoteUI.showContextMenu;

export const itemContextMenu = (state: RootState) =>
  state.folderNoteUI.itemInContextMenu;

export const isShowModalRename = (state: RootState) =>
  state.folderNoteUI.showRenameModal;

export const getFolderTree = (state: RootState) =>
  state.folderNoteUI.folderTree;

export const getRootNote = (state: RootState) => state.folderNoteUI.rootNotes;

export const getBreadcrumb = (state: RootState) =>
  state.folderNoteUI.breadcrumb;

export const getCurrentFolders = (state: RootState) =>
  state.folderNoteUI.currentFolders;

export const getCurrentNotes = (state: RootState) =>
  state.folderNoteUI.currentNotes;

export const getSearchQuery = (state: RootState) =>
  state.folderNoteUI.searchQuery;

export const showFabMenu = (state: RootState) => state.folderNoteUI.showFabMenu;

export const isShowSlidebar = (state: RootState) =>
  state.folderNoteUI.openSlideBar;
