import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Note } from "@/domain/entities/Note.entity";

type NoteState = Note | null;

const initialState: NoteState = null as NoteState;

const noteSlice = createSlice({
  name: "note",
  initialState,
  reducers: {
    setNote: (_state: NoteState, action: PayloadAction<Note>) => action.payload,

    updateNote: (state: NoteState, action: PayloadAction<Partial<Note>>) => {
      return state
        ? { ...state, ...action.payload, updatedAt: Date.now() }
        : state;
    },
    clearNote: (): NoteState => null,
  },
});

export const { setNote, updateNote, clearNote } = noteSlice.actions;
export default noteSlice.reducer;
