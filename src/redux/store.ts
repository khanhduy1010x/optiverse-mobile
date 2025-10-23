import { configureStore } from "@reduxjs/toolkit";
import noteReducer from "@/redux/slices/note.slice";
import folderReducer from "@/redux/slices/folder.slice";
import folderNoteUIReducer from "@/redux/slices/folderNoteUI.slice";
import focusTimerReducer from "@/redux/slices/focusTimer.slice";

export const store = configureStore({
  reducer: {
    note: noteReducer,
    folder: folderReducer,
    folderNoteUI: folderNoteUIReducer,
    focusTimer: focusTimerReducer,
  },
  devTools: __DEV__,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
