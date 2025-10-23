import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, TextInput, Pressable, Alert } from 'react-native';
import COLORS from '@/constants/colors.constant';
import Icon from '@/components/common/Icon/Icon.component';
import { Accelerometer } from 'expo-sensors';
import { Header } from '@/components/common/Header/Header.component';
import { container } from '@/depend_inject/container';
import { FocusSessionStatus } from '@/domain/entities/Focus.entity';
import { useNavigation } from '@react-navigation/native';

type FocusMode = 'countUp' | 'countDown';

export default function Focus() {
  const [mode, setMode] = useState<FocusMode>('countUp');
  const [isRunning, setIsRunning] = useState(false);

  const [elapsedMs, setElapsedMs] = useState(0); // for count up
  const [baseCountdownMs, setBaseCountdownMs] = useState(25 * 60 * 1000); // default 25:00
  const [remainingMs, setRemainingMs] = useState(baseCountdownMs); // for count down

  const [isCountdownModalOpen, setCountdownModalOpen] = useState(false);
  const [countdownMinutesInput, setCountdownMinutesInput] = useState('25');
  const [countdownSecondsInput, setCountdownSecondsInput] = useState('0');

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentSessionIdRef = useRef<string | null>(null);
  const navigation = useNavigation<any>();
  const startTimestampRef = useRef<number | null>(null);
  const hasPersistedStartRef = useRef<boolean>(false);
  const pendingAutoStartRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const formattedTime = useMemo(() => {
    const ms = mode === 'countUp' ? elapsedMs : remainingMs;
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }, [elapsedMs, remainingMs, mode]);

  const startTimer = async (autoStart: boolean = false) => {
    if (isRunning) return;

    if (mode === 'countDown' && remainingMs <= 0) {
      // ask to set a countdown duration
      setCountdownModalOpen(true);
      return;
    }

    // track start timestamp and flags (delay DB start until threshold)
    startTimestampRef.current = Date.now();
    pendingAutoStartRef.current = autoStart;
    hasPersistedStartRef.current = false;

    setIsRunning(true);
    intervalRef.current = setInterval(async () => {
      const THRESHOLD_MS = 10_000;

      if (mode === 'countUp') {
        setElapsedMs((prev) => prev + 1000);
      } else {
        setRemainingMs((prev) => {
          const next = prev - 1000;
          if (next <= 0) {
            clearInterval(intervalRef.current as NodeJS.Timeout);
            intervalRef.current = null;
            setIsRunning(false);
            // persist finish as completed only if start persisted (>= threshold)
            const elapsed = baseCountdownMs;
            const sessionId = currentSessionIdRef.current;
            if (hasPersistedStartRef.current && sessionId) {
              try {
                container.focusRepo.finish(sessionId, {
                  endTime: Date.now(),
                  elapsedMs: elapsed,
                  status: FocusSessionStatus.completed,
                });
              } catch {}
            }
            // reset state after completion
            setRemainingMs(baseCountdownMs);
            currentSessionIdRef.current = null;
            hasPersistedStartRef.current = false;
            startTimestampRef.current = null;
            pendingAutoStartRef.current = false;

            Alert.alert('Time up', 'Countdown finished');
            return 0;
          }
          return next;
        });
      }

      // If not yet persisted and runtime exceeds threshold, persist start
      if (!hasPersistedStartRef.current && startTimestampRef.current) {
        const runtimeMs = Date.now() - startTimestampRef.current;
        if (runtimeMs >= THRESHOLD_MS) {
          try {
            const { sessionId } = await container.focusRepo.start({
              mode,
              startTime: startTimestampRef.current,
              targetMs: mode === 'countDown' ? baseCountdownMs : undefined,
              autoStart: pendingAutoStartRef.current,
            });
            currentSessionIdRef.current = sessionId;
            hasPersistedStartRef.current = true;
          } catch {}
        }
      }
    }, 1000);
  };

  const stopTimer = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const THRESHOLD_MS = 10_000;
    const runtimeMs = startTimestampRef.current ? Date.now() - startTimestampRef.current : 0;

    // persist finish as stopped only if threshold reached and start persisted
    const sessionId = currentSessionIdRef.current;
    const elapsedCalc = mode === 'countUp' ? elapsedMs : baseCountdownMs - remainingMs;
    const elapsedSafe = Math.max(0, elapsedCalc);

    if (hasPersistedStartRef.current && sessionId && runtimeMs >= THRESHOLD_MS && elapsedSafe >= THRESHOLD_MS) {
      try {
        await container.focusRepo.finish(sessionId, {
          endTime: Date.now(),
          elapsedMs: elapsedSafe,
          status: FocusSessionStatus.completed,
        });
      } catch {}
    }

    // reset state on stop
    setIsRunning(false);
    if (mode === 'countUp') {
      setElapsedMs(0);
    } else {
      setRemainingMs(baseCountdownMs);
    }

    currentSessionIdRef.current = null;
    hasPersistedStartRef.current = false;
    startTimestampRef.current = null;
    pendingAutoStartRef.current = false;
  };


  const handleToggleMode = (nextMode: FocusMode) => {
    if (mode === nextMode) return;
    // stop current timer and reset appropriate values
    stopTimer();
    if (nextMode === 'countUp') {
      setElapsedMs(0);
    } else {
      setRemainingMs(baseCountdownMs);
    }
    setMode(nextMode);
  };

  const handleOpenCountdownModal = () => {
    // Prefill inputs from current baseCountdownMs
    const totalSeconds = Math.max(0, Math.floor(baseCountdownMs / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    setCountdownMinutesInput(String(minutes));
    setCountdownSecondsInput(String(seconds));
    setCountdownModalOpen(true);
  };

  const applyCountdownSettings = () => {
    const minutes = Math.max(0, parseInt(countdownMinutesInput || '0', 10));
    const secondsRaw = Math.max(0, parseInt(countdownSecondsInput || '0', 10));
    const seconds = Math.min(59, secondsRaw);
    const totalMs = (minutes * 60 + seconds) * 1000;
    if (totalMs <= 0) {
      Alert.alert('Invalid duration', 'Please set a duration greater than 0.');
      return;
    }
    setBaseCountdownMs(totalMs);
    setRemainingMs(totalMs);
    setCountdownModalOpen(false);
  };

  // Auto-start when flipping phone face-down
  useEffect(() => {
    Accelerometer.setUpdateInterval(200);
    let prevFaceDown = false;
    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      // Detect face-down when z is strongly positive (device flat and face down)
      const isFaceDown = z > 0.7; // heuristic threshold
      if (isFaceDown && !prevFaceDown) {
        // Edge trigger on transition to face-down
        if (!isRunning) {
          startTimer(true);
        }
      }
      prevFaceDown = isFaceDown;
    });
    return () => {
      subscription.remove();
    };
  }, [isRunning, mode]);

  return (
    <View style={styles.container}>
      <Header title={'Focus Timer'} menu={{
        items: [
          { label: 'History', onPress: () => navigation.navigate('FocusList') },
        ]
      }}></Header>
      <View style={styles.contentContainer}>

        <View style={styles.logoCircle}>
          <Image source={require('@/assets/icon.png')} style={styles.logoImage} resizeMode="contain" />
        </View>

        <Text style={styles.timerText}>{formattedTime}</Text>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[styles.smallButton, mode === 'countUp' && styles.activeSmallButton]}
            onPress={() => handleToggleMode('countUp')}
          >
            <Icon name={'clock'} size={18} color={mode === 'countUp' ? COLORS.white900 : COLORS.black700} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => (isRunning ? stopTimer() : startTimer())}
          >
            <Text style={styles.startButtonText}>{isRunning ? 'Stop' : 'Start'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.smallButton, mode === 'countDown' && styles.activeSmallButton]}
            onPress={() => handleToggleMode('countDown')}
            onLongPress={handleOpenCountdownModal}
          >
            <Icon name={'hourglass'} size={18} color={mode === 'countDown' ? COLORS.white900 : COLORS.black700} />
          </TouchableOpacity>
        </View>

        {isCountdownModalOpen && (
          <Modal transparent animationType="fade" visible={isCountdownModalOpen} onRequestClose={() => setCountdownModalOpen(false)}>
            <Pressable style={styles.modalOverlay} onPress={() => setCountdownModalOpen(false)}>
              <Pressable style={styles.modalCard} onPress={() => { }}>
                <Text style={styles.modalTitle}>Set countdown</Text>
                <View style={styles.modalInputsRow}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Minutes</Text>
                    <TextInput
                      style={styles.inputField}
                      value={countdownMinutesInput}
                      onChangeText={(t) => setCountdownMinutesInput(t.replace(/[^0-9]/g, ''))}
                      keyboardType="numeric"
                      placeholder="0"
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Seconds</Text>
                    <TextInput
                      style={styles.inputField}
                      value={countdownSecondsInput}
                      onChangeText={(t) => setCountdownSecondsInput(t.replace(/[^0-9]/g, ''))}
                      keyboardType="numeric"
                      placeholder="0"
                    />
                  </View>
                </View>

                <View style={styles.modalActionsRow}>
                  <TouchableOpacity style={styles.modalButtonSecondary} onPress={() => setCountdownModalOpen(false)}>
                    <Text style={styles.modalButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.modalButtonPrimary} onPress={applyCountdownSettings}>
                    <Text style={styles.modalButtonText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Pressable>
          </Modal>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: COLORS.white900,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 24,
  },
  logoCircle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: COLORS.black100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: '70%',
    height: '70%',
  },
  timerText: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.black700,
  },
  controlsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  smallButton: {
    width: 60,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.black50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSmallButton: {
    backgroundColor: COLORS.black500,
  },
  startButton: {
    height: 48,
    minWidth: 140,
    borderRadius: 24,
    paddingHorizontal: 24,
    backgroundColor: COLORS.black500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonText: {
    color: COLORS.white900,
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    width: '90%',
    maxWidth: 360,
    backgroundColor: COLORS.white900,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black700,
  },
  modalInputsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    color: COLORS.black300,
    marginBottom: 6,
  },
  inputField: {
    borderWidth: 1,
    borderColor: COLORS.black100,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: COLORS.black700,
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 4,
  },
  modalButtonSecondary: {
    backgroundColor: COLORS.black50,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalButtonPrimary: {
    backgroundColor: COLORS.green500,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalButtonText: {
    color: COLORS.white900,
    fontWeight: '600',
  },
});