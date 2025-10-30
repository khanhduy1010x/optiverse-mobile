import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, SectionList, TouchableOpacity, Alert } from 'react-native';
import { Header } from '@/components/common/Header/Header.component';
import COLORS from '@/constants/colors.constant';
import { useFocusEffect } from '@react-navigation/native';
import { useFocus as useFocusRepo } from '@/hooks/database/useFocus';
import { FocusSession } from '@/domain/entities/Focus.entity';
import { groupByDateForSectionList } from '@/utils/task/time.util';
import Icon from '@/components/common/Icon/Icon.component';
import { format } from 'date-fns';
import TagPicker from '@/components/task/TagPicker.component';

const formatDuration = (ms?: number) => {
  const value = Math.max(0, Math.floor((ms ?? 0) / 1000));
  const h = Math.floor(value / 3600);
  const m = Math.floor((value % 3600) / 60);
  const s = value % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

const formatShortDateTime = (timestamp: number) => {
  return format(new Date(timestamp), 'HH:mm:ss dd/MM/yyyy');
};

export default function FocusList({ navigation }: any) {
  const { items, getList, remove, updateTags } = useFocusRepo();
  const [filterTagIds, setFilterTagIds] = React.useState<string[]>([]);

  const sections = useMemo(() => {
    const filtered = (filterTagIds.length > 0)
      ? items.filter(it => (it.tags ?? []).some(t => filterTagIds.includes(t.id)))
      : items;
    return groupByDateForSectionList(filtered, 'updatedAt');
  }, [items, filterTagIds]);

  const refresh = useCallback(async () => {
    await getList();
  }, [getList]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [items])
  );

  const confirmDelete = useCallback((item: FocusSession) => {
    Alert.alert('Delete Session', 'Are you sure you want to delete this session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await remove(item.id);
          await refresh();
        },
      },
    ]);
  }, [remove, refresh]);

  const renderItem = ({ item }: { item: FocusSession }) => {
    const isCountdown = item.mode === 'countDown';
    const iconName = isCountdown ? 'hourglass' : 'clock';
    const duration = formatDuration(item.elapsedMs ?? (isCountdown ? item.targetMs : undefined));

    return (
      <TouchableOpacity onLongPress={() => confirmDelete(item)}>
        <View style={styles.card}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconBadge, { backgroundColor: COLORS.black50 }] }>
              <Icon name={iconName} size={18} color={COLORS.black700} />
            </View>
            <View style={{ gap: 4 }}>
              <Text style={styles.cardTitle}>{isCountdown ? 'Countdown' : 'Count up'} • {duration}</Text>
              <Text style={styles.cardMeta}><Text style={{ fontWeight: '700' }}>Started: </Text>{formatShortDateTime(item.startTime)}</Text>
              {item.endTime && (
                <Text style={styles.cardMeta}><Text style={{ fontWeight: '700' }}>Ended: </Text>{formatShortDateTime(item.endTime)}</Text>
              )}
              {item.autoStart && <Text style={styles.cardMeta}>Auto-start</Text>}
              <View style={{ marginTop: 8 }}>
                <TagPicker
                  title={'Tags'}
                  selected={(item.tags ?? []).map(t => t.id)}
                  onChange={async (ids) => {
                    await updateTags(item.id, ids);
                    await refresh();
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Header title={'Focus History'} hasBack={true}></Header>
      <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
        <TagPicker
          title={'Filter Tags'}
          selected={filterTagIds}
          onChange={(ids) => setFilterTagIds(ids)}
        />
      </View>
      <SectionList
        sections={sections as any}
        renderItem={renderItem}
        renderSectionHeader={({ section }: any) => (
          <View key={section.title} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <Text style={{ fontWeight: 'bold', color: COLORS.black500 }}>{section.title}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
  card: {
    marginHorizontal: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.black100,
    backgroundColor: COLORS.white900,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black700,
  },
  cardMeta: {
    fontSize: 12,
    color: COLORS.black400,
  },
});