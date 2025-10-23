import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, TextInput, Pressable, Alert } from 'react-native';
import COLORS from '@/constants/colors.constant';
import Icon from '@/components/common/Icon/Icon.component';
import { Accelerometer } from 'expo-sensors';
import { Header } from '@/components/common/Header/Header.component';
import { FocusSessionStatus } from '@/domain/entities/Focus.entity';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { setBaseCountdownMs, setMode } from '@/redux/slices/focusTimer.slice';
import { focusTimerEngine } from '@/services/focusTimerEngine';

type FocusMode = 'countUp' | 'countDown';

export default function Focus() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();

  const timer = useAppSelector((s) => s.focusTimer);

  const [isCountdownModalOpen, setCountdownModalOpen] = useState(false);
  const [countdownMinutesInput, setCountdownMinutesInput] = useState('25');
  const [countdownSecondsInput, setCountdownSecondsInput] = useState('0');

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