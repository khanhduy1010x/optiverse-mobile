import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type FocusMode = 'countUp' | 'countDown';

export interface FocusTimerState {
  mode: FocusMode;
  isRunning: boolean;
  // count up
  elapsedMs: number;
  // count down
  baseCountdownMs: number;
  remainingMs: number;
  // lifecycle
  startTimestamp: number | null;
  hasPersistedStart: boolean;
  pendingAutoStart: boolean;
  currentSessionId: string | null;
}

const initialState: FocusTimerState = {
  mode: 'countUp',
  isRunning: false,
  elapsedMs: 0,
  baseCountdownMs: 25 * 60 * 1000,
  remainingMs: 25 * 60 * 1000,
  startTimestamp: null,
  hasPersistedStart: false,
  pendingAutoStart: false,
  currentSessionId: null,
};

const focusTimerSlice = createSlice({
  name: 'focusTimer',
  initialState,
  reducers: {
    setMode(state, action: PayloadAction<FocusMode>) {
      const next = action.payload;
      state.mode = next;
      // reset counters on mode switch
      state.elapsedMs = 0;
      state.remainingMs = state.baseCountdownMs;
    },
    setBaseCountdownMs(state, action: PayloadAction<number>) {
      const ms = Math.max(0, action.payload);
      state.baseCountdownMs = ms;
      // keep remaining in sync when using countdown
      state.remainingMs = ms;
    },
    start(state, action: PayloadAction<{ autoStart?: boolean; startTimestamp?: number } | undefined>) {
      if (state.isRunning) return;
      state.isRunning = true;
      state.startTimestamp = action.payload?.startTimestamp ?? Date.now();
      state.pendingAutoStart = !!action.payload?.autoStart;
      state.hasPersistedStart = false;
      state.currentSessionId = null;
      // do not reset counters here; continue from current values
    },
    tick(state) {
      if (!state.isRunning) return;
      if (state.mode === 'countUp') {
        state.elapsedMs = state.elapsedMs + 1000;
      } else {
        state.remainingMs = Math.max(0, state.remainingMs - 1000);
      }
    },
    markStartPersisted(state, action: PayloadAction<string>) {
      state.hasPersistedStart = true;
      state.currentSessionId = action.payload;
    },
    finish(state) {
      state.isRunning = false;
      // reset counters appropriately
      if (state.mode === 'countUp') {
        state.elapsedMs = 0;
      } else {
        state.remainingMs = state.baseCountdownMs;
      }
      state.startTimestamp = null;
      state.pendingAutoStart = false;
      state.hasPersistedStart = false;
      state.currentSessionId = null;
    },
    stop(state) {
      // same state reset as finish, but engine handles persistence conditions
      state.isRunning = false;
      if (state.mode === 'countUp') {
        state.elapsedMs = 0;
      } else {
        state.remainingMs = state.baseCountdownMs;
      }
      state.startTimestamp = null;
      state.pendingAutoStart = false;
      state.hasPersistedStart = false;
      state.currentSessionId = null;
    },
  },
});

export const { setMode, setBaseCountdownMs, start, tick, markStartPersisted, finish, stop } = focusTimerSlice.actions;
export default focusTimerSlice.reducer;