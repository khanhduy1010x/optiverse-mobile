import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, SectionList, TouchableOpacity, Alert, Modal, Pressable } from 'react-native';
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
  const [filterSelectedTags, setFilterSelectedTags] = React.useState<string[]>([]);
  const [filterModalVisible, setFilterModalVisible] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  const sections = useMemo(() => {
    const filtered = (filterSelectedTags.length > 0)
      ? items.filter(it => (it.tags ?? []).some(t => filterSelectedTags.includes(t.id)))
      : items;
    return groupByDateForSectionList(filtered, 'updatedAt');
  }, [items, filterSelectedTags]);

  const refresh = useCallback(async () => {
    await getList();
  }, [getList]);

  useFocusEffect(
    useCallback(() => {
      // Refresh once when screen gains focus; avoid depending on `items`
      // to prevent re-trigger loops when list updates
      getList();
    }, [getList])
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
      {/* Filters launcher */}
      <View style={styles.searchContainer}>
        <View style={styles.searchRow}>
          <TouchableOpacity style={styles.filterOpenChip} onPress={() => setFilterModalVisible(true)}>
            <Text style={styles.filterOpenChipText}>Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters Modal */}
      {filterModalVisible && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={filterModalVisible}
          onRequestClose={() => setFilterModalVisible(false)}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setFilterModalVisible(false)}>
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <Text style={styles.modalTitle}>Filters</Text>

              {/* Tags */}
              <View style={{ width: '100%' }}>
                <TagPicker title={'Tags'} selected={filterSelectedTags} onChange={setFilterSelectedTags} />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalActionBtn} onPress={() => setFilterModalVisible(false)}>
                  <Text style={styles.modalActionText}>Apply</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalActionBtn, styles.modalActionSecondary]}
                  onPress={() => {
                    setFilterSelectedTags([]);
                    setFilterModalVisible(false);
                  }}
                >
                  <Text style={styles.modalActionText}>Reset</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}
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
        refreshing={refreshing}
        onRefresh={async () => { setRefreshing(true); await refresh(); setRefreshing(false); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
  searchContainer: {
    paddingHorizontal: 8,
    paddingTop: 8,
    gap: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterOpenChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 16,
    backgroundColor: COLORS.white900,
  },
  filterOpenChipText: {
    color: COLORS.black700,
    fontSize: 14,
    fontWeight: '600',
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
  // Modal (Filters)
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: COLORS.white900,
    padding: 16,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    gap: 8,
  },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalSectionTitle: { fontSize: 14, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  modalActionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: COLORS.red500,
    marginRight: 8,
    alignItems: 'center'
  },
  modalActionSecondary: { backgroundColor: '#5856d6' },
  modalActionText: { color: COLORS.white900, fontWeight: '600' },
});