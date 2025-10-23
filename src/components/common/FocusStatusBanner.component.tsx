import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, PanResponder } from 'react-native';
import { useAppSelector } from '@/redux/hook';
import COLORS from '@/constants/colors.constant';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@/components/common/Icon/Icon.component';
import { navigationRef } from '@/navigations/navigationRef';

const formatHMS = (ms: number) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const s = totalSeconds % 60;
  const m = Math.floor(totalSeconds / 60) % 60;
  const h = Math.floor(totalSeconds / 3600);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

const isOnFocusScreen = (): boolean => {
  if (!navigationRef.isReady()) return false;
  const rootState: any = navigationRef.getRootState();
  let state: any = rootState;
  let routeName: string | undefined;
  while (state && state.routes && typeof state.index === 'number') {
    const route = state.routes[state.index];
    routeName = route?.name;
    state = route?.state;
  }
  return routeName === 'Focus';
};

export default function FocusStatusBanner() {
  // Hooks must be called unconditionally and in the same order on every render.
  const insets = useSafeAreaInsets();
  const timer = useAppSelector((s) => s.focusTimer);

  // Draggable state: keep refs/hooks declared before any conditional returns
  const translate = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lastOffset = React.useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gestureState) => Math.abs(gestureState.dx) > 3 || Math.abs(gestureState.dy) > 3,
      onPanResponderGrant: () => {
        translate.setOffset(lastOffset.current);
        translate.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: translate.x, dy: translate.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_evt, gestureState) => {
        lastOffset.current = {
          x: lastOffset.current.x + gestureState.dx,
          y: lastOffset.current.y + gestureState.dy,
        };
        translate.flattenOffset();
      },
      onPanResponderTerminate: () => {
        translate.flattenOffset();
      },
    })
  ).current;

  // After all hooks, compute visibility and possibly return null
  const hideBanner = !timer.isRunning || isOnFocusScreen();
  if (hideBanner) return null;

  const timeText = timer.mode === 'countDown' ? formatHMS(timer.remainingMs) : formatHMS(timer.elapsedMs);

  const onPress = () => {
    if (navigationRef.isReady()) {
      (navigationRef as any).navigate('FocusStack', { screen: 'Focus' });
    }
  };

  return (
    <View style={[styles.container, { bottom: insets.bottom + 64 }]} pointerEvents="box-none">
      <Animated.View style={[styles.banner, { transform: [{ translateX: translate.x }, { translateY: translate.y }] }]} {...panResponder.panHandlers}>
        <TouchableOpacity onPress={onPress} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel="Open Focus screen" hitSlop={{ top: 4, left: 4, bottom: 4, right: 4 }}>
          <View style={styles.contentRow}>
            <Icon name="timer" size={14} />
            <Text style={styles.text}>{timeText}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 12,
    top: 120,
    zIndex: 1000,
    alignItems: 'flex-end',
  },
  banner: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: 140,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  text: {
    color: COLORS.black700,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});