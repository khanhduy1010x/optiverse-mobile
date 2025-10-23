import { store } from '@/redux/store';
import { start as startAction, tick, markStartPersisted, finish as finishAction, stop as stopAction } from '@/redux/slices/focusTimer.slice';
import { container } from '@/depend_inject/container';
import { FocusSessionStatus } from '@/domain/entities/Focus.entity';

let intervalRef: NodeJS.Timeout | null = null;
const THRESHOLD_MS = 10_000;

export const focusTimerEngine = {
  start: async (autoStart: boolean = false) => {
    const state = store.getState().focusTimer;
    if (state.isRunning || intervalRef) return;

    store.dispatch(startAction({ autoStart, startTimestamp: Date.now() }));

    intervalRef = setInterval(async () => {
      const s = store.getState().focusTimer;

      // Advance time by 1 second
      store.dispatch(tick());

      // Handle countdown completion
      if (s.mode === 'countDown' && s.remainingMs <= 0) {
        // Stop ticking
        if (intervalRef) {
          clearInterval(intervalRef);
          intervalRef = null;
        }
        // Persist finish as completed only if start persisted
        if (s.hasPersistedStart && s.currentSessionId) {
          try {
            await container.focusRepo.finish(s.currentSessionId, {
              endTime: Date.now(),
              elapsedMs: s.baseCountdownMs,
              status: FocusSessionStatus.completed,
            });
          } catch {}
        }
        // Reset state
        store.dispatch(finishAction());
        return;
      }

      // If not yet persisted and runtime exceeds threshold, persist start
      if (!s.hasPersistedStart && s.startTimestamp) {
        const runtimeMs = Date.now() - s.startTimestamp;
        if (runtimeMs >= THRESHOLD_MS) {
          try {
            const { sessionId } = await container.focusRepo.start({
              mode: s.mode,
              startTime: s.startTimestamp,
              targetMs: s.mode === 'countDown' ? s.baseCountdownMs : undefined,
              autoStart: s.pendingAutoStart,
            });
            store.dispatch(markStartPersisted(sessionId));
          } catch {}
        }
      }
    }, 1000);
  },

  stop: async () => {
    const s = store.getState().focusTimer;
    if (intervalRef) {
      clearInterval(intervalRef);
      intervalRef = null;
    }

    const runtimeMs = s.startTimestamp ? Date.now() - s.startTimestamp : 0;
    const elapsedCalc = s.mode === 'countUp' ? s.elapsedMs : s.baseCountdownMs - s.remainingMs;
    const elapsedSafe = Math.max(0, elapsedCalc);

    // Persist finish as completed only if threshold reached and start persisted
    if (s.hasPersistedStart && s.currentSessionId && runtimeMs >= THRESHOLD_MS && elapsedSafe >= THRESHOLD_MS) {
      try {
        await container.focusRepo.finish(s.currentSessionId, {
          endTime: Date.now(),
          elapsedMs: elapsedSafe,
          status: FocusSessionStatus.completed,
        });
      } catch {}
    }

    store.dispatch(stopAction());
  },
};