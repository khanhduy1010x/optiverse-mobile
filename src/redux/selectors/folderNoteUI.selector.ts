import { RootState } from "@/redux/store";

export const selectedNoteId = (state: RootState) =>
  state.folderNoteUI.selectedNote?.id;

export const selectedFolderId = (state: RootState) =>
  state.folderNoteUI.selectedFolderId;

export const lastSelectedType = (state: RootState) =>
  state.folderNoteUI.lastSelectedType;

export const isActiveContextMenu = (state: RootState) =>
  state.folderNoteUI.showContextMenu;

export const itemContextMenu = (state: RootState) =>
  state.folderNoteUI.itemInContextMenu;

export const getFolderTree = (state: RootState) =>
  state.folderNoteUI.folderTree;

export const getRootNote = (state: RootState) => state.folderNoteUI.rootNotes;
