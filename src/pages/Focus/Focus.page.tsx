import React, { useEffect, useMemo, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, TextInput, Pressable, Alert, Animated, Easing, ScrollView } from 'react-native';
import COLORS from '@/constants/colors.constant';
import Icon from '@/components/common/Icon/Icon.component';
import { Accelerometer } from 'expo-sensors';
import { Header } from '@/components/common/Header/Header.component';
import { FocusSessionStatus } from '@/domain/entities/Focus.entity';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { setBaseCountdownMs, setMode } from '@/redux/slices/focusTimer.slice';
import { focusTimerEngine } from '@/services/focusTimerEngine';
import TagPicker from '@/components/task/TagPicker.component';
import { container } from '@/depend_inject/container';

type FocusMode = 'countUp' | 'countDown';

export default function Focus() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();

  const timer = useAppSelector((s) => s.focusTimer);

  const [isCountdownModalOpen, setCountdownModalOpen] = useState(false);
  const [countdownHoursInput, setCountdownHoursInput] = useState('0');
  const [countdownMinutesInput, setCountdownMinutesInput] = useState('25');
  const [countdownSecondsInput, setCountdownSecondsInput] = useState('0');
  const [currentTagIds, setCurrentTagIds] = useState<string[]>([]);
  const hasSyncedForSessionRef = useRef<string | null>(null);

  // Concentric rings animation
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const ring3 = useRef(new Animated.Value(0)).current;
  const ringAnimations = useRef<Animated.CompositeAnimation[]>([]).current;

  useEffect(() => {
    // Stop existing loops
    ringAnimations.forEach((a) => a.stop());
    ringAnimations.length = 0;

    if (timer.isRunning) {
      const mkLoop = (val: Animated.Value, delayMs: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delayMs),
            Animated.timing(val, { toValue: 1, duration: 5000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
            Animated.timing(val, { toValue: 0, duration: 5000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
          ])
        );

      const FADE_MS = 5000; // fade-in/out duration per ring
      const CYCLE_MS = FADE_MS * 2; // full pulse (in + out)
      const DELAY_STEP = Math.floor(CYCLE_MS / 3); // even phase spacing
      ringAnimations.push(mkLoop(ring1, 0));
      ringAnimations.push(mkLoop(ring2, DELAY_STEP));
      ringAnimations.push(mkLoop(ring3, DELAY_STEP * 2));

      ringAnimations.forEach((a) => a.start());
    } else {
      ring1.setValue(0);
      ring2.setValue(0);
      ring3.setValue(0);
    }

    return () => {
      ringAnimations.forEach((a) => a.stop());
    };
  }, [timer.isRunning]);

  useEffect(() => {
    return () => {
      // No local interval to clear; engine manages globally
    };
  }, []);

  const formattedTime = useMemo(() => {
    const ms = timer.mode === 'countUp' ? timer.elapsedMs : timer.remainingMs;
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }, [timer.elapsedMs, timer.remainingMs, timer.mode]);

  const startTimer = async (autoStart: boolean = false) => {
    await focusTimerEngine.start(autoStart);
  };

  const stopTimer = async () => {
    await focusTimerEngine.stop();
  };

  const handleToggleMode = (nextMode: FocusMode) => {
    if (timer.mode === nextMode) return;
    // stop current timer and reset appropriate values
    stopTimer();
    dispatch(setMode(nextMode));
  };

  const handleOpenCountdownModal = () => {
    // Prefill inputs from current baseCountdownMs
    const totalSeconds = Math.max(0, Math.floor(timer.baseCountdownMs / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    setCountdownHoursInput(String(hours));
    setCountdownMinutesInput(String(minutes));
    setCountdownSecondsInput(String(seconds));
    setCountdownModalOpen(true);
  };

  // Sync preselected tags once the session persists, otherwise load existing tags
  useEffect(() => {
    const syncOrLoad = async () => {
      try {
        if (timer.hasPersistedStart && timer.currentSessionId) {
          // Ensure we only run once per session id
          if (hasSyncedForSessionRef.current !== timer.currentSessionId) {
            if (currentTagIds.length > 0) {
              // Persist the preselected tags to this new session
              await container.focusRepo.updateTags(timer.currentSessionId, currentTagIds);
            } else {
              // No local preselection; load whatever the repo has
              const tags = await container.focusRepo.getTags(timer.currentSessionId);
              setCurrentTagIds(tags.map(t => t.id));
            }
            hasSyncedForSessionRef.current = timer.currentSessionId;
          }
        } else {
          // Reset sync marker when not persisted or no session
          hasSyncedForSessionRef.current = null;
        }
      } catch {
        // On any failure, do not clear local selection
      }
    };
    syncOrLoad();
  }, [timer.hasPersistedStart, timer.currentSessionId]);

  const applyCountdownSettings = () => {
    const rawHours = Math.max(0, parseInt(countdownHoursInput || '0', 10));
    const rawMinutes = Math.max(0, parseInt(countdownMinutesInput || '0', 10));
    const rawSeconds = Math.max(0, parseInt(countdownSecondsInput || '0', 10));

    // Normalize seconds into minutes and minutes into hours
    const extraMinutesFromSeconds = Math.floor(rawSeconds / 60);
    const normalizedSeconds = rawSeconds % 60;

    let normalizedMinutes = rawMinutes + extraMinutesFromSeconds;
    const extraHoursFromMinutes = Math.floor(normalizedMinutes / 60);
    normalizedMinutes = normalizedMinutes % 60;

    const normalizedHours = rawHours + extraHoursFromMinutes;

    const totalMs = ((normalizedHours * 3600) + (normalizedMinutes * 60) + normalizedSeconds) * 1000;
    const MIN_MS = 5 * 60 * 1000; // minimum 5 minutes
    if (totalMs < MIN_MS) {
      Alert.alert('Invalid duration', 'Please set at least 5 minutes.');
      return;
    }
    dispatch(setBaseCountdownMs(totalMs));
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
        if (!timer.isRunning) {
          startTimer(true);
        }
      }
      prevFaceDown = isFaceDown;
    });
    return () => {
      subscription.remove();
    };
  }, [timer.isRunning, timer.mode]);

  // Animated ring styles
  const ringStyle = (val: Animated.Value) => ({
    opacity: val.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0] }),
    transform: [{ scale: val.interpolate({ inputRange: [0, 1], outputRange: [1, 5] }) }],
  });

  return (
    <View style={styles.container}>
      <Header title={'Focus Timer'} menu={{
        items: [
          { label: 'History', onPress: () => navigation.navigate('FocusList') },
        ]
      }}></Header>
      <ScrollView contentContainerStyle={styles.contentContainer}>

        <View style={styles.circleContainer}>
          {/* Pulsing concentric rings */}
          <Animated.View style={[styles.ring, ringStyle(ring1)]} pointerEvents="none" />
          <Animated.View style={[styles.ring, ringStyle(ring2)]} pointerEvents="none" />
          <Animated.View style={[styles.ring, ringStyle(ring3)]} pointerEvents="none" />

          <View style={[styles.logoCircle]}>
            <Image source={require('@/assets/icon-transparent.png')} style={styles.logoImage} resizeMode="contain" />
          </View>
        </View>

        <TouchableOpacity
          style={styles.timerRow}
          onPress={() => {
            if (timer.mode === 'countDown') {
              handleOpenCountdownModal();
            }
          }}
          accessibilityLabel="Edit countdown"
          activeOpacity={0.7}
        >
          <Text style={styles.timerText}>{formattedTime}</Text>
          {timer.mode === 'countDown' && !timer.isRunning && (
            <View style={{ marginLeft: 8 }}>
              <Icon name={'openInNew'} size={18} color={COLORS.black300} />
            </View>
          )}
        </TouchableOpacity>

        {/* Tags editor for the current session */}
        <View style={{ width: '100%' }}>
          <TagPicker
            title={'Tags'}
            selected={currentTagIds}
            onChange={async (ids) => {
              // Always update local state so UI reflects selection immediately
              setCurrentTagIds(ids);
              // Persist only when the session has an id and has persisted
              if (!timer.currentSessionId || !timer.hasPersistedStart) {
                return;
              }
              try {
                await container.focusRepo.updateTags(timer.currentSessionId!, ids);
              } catch (e) {
                Alert.alert('Error', 'Failed to update tags');
              }
            }}
          />
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[styles.smallButton, timer.mode === 'countUp' && styles.activeSmallButton]}
            onPress={() => handleToggleMode('countUp')}
          >
            <Icon name={'clock'} size={18} color={timer.mode === 'countUp' ? COLORS.white900 : COLORS.black700} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => (timer.isRunning ? stopTimer() : startTimer())}
          >
            <Text style={styles.startButtonText}>{timer.isRunning ? 'Stop' : 'Start'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.smallButton, timer.mode === 'countDown' && styles.activeSmallButton]}
            onPress={() => handleToggleMode('countDown')}
            onLongPress={handleOpenCountdownModal}
          >
            <Icon name={'hourglass'} size={18} color={timer.mode === 'countDown' ? COLORS.white900 : COLORS.black700} />
          </TouchableOpacity>
        </View>

        

        {isCountdownModalOpen && (
          <Modal transparent animationType="fade" visible={isCountdownModalOpen} onRequestClose={() => setCountdownModalOpen(false)}>
            <Pressable style={styles.modalOverlay} onPress={() => setCountdownModalOpen(false)}>
              <Pressable style={styles.modalCard} onPress={() => { }}>
                <Text style={styles.modalTitle}>Set countdown</Text>
                <View style={styles.modalInputsRow}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Hours</Text>
                    <TextInput
                      style={styles.inputField}
                      value={countdownHoursInput}
                      onChangeText={(t) => setCountdownHoursInput(t.replace(/[^0-9]/g, ''))}
                      keyboardType="numeric"
                      placeholder="0"
                    />
                  </View>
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
  contentContainer: {
    backgroundColor: COLORS.white900,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 20,
  },
  circleContainer: {
    width: 240,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 120,
    borderColor: COLORS.yellow300,
  },
  logoCircle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderColor: 'transparent',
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
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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