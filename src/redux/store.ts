import { configureStore } from "@reduxjs/toolkit";
import noteReducer from "@/redux/slices/note.slice";
import folderReducer from "@/redux/slices/folder.slice";
import folderNoteUIReducer from "@/redux/slices/folderNoteUI.slice";

export const store = configureStore({
  reducer: {
    note: noteReducer,
    folder: folderReducer,
    folderNoteUI: folderNoteUIReducer,
  },
  devTools: __DEV__,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
