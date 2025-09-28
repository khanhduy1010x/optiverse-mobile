import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, Button, FlatList, Pressable, StyleSheet } from 'react-native';
import { useTask } from '@/hooks/database/useTask';
import { Task, TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';

export default function TaskDemo() {
  const { items, create, update, remove } = useTask();
  const [title, setTitle] = useState('');

  const onAdd = async () => {
    const t = title.trim();
    if (!t) return;
    await create({ title, status: TaskStatusType.pending, priority: TaskPriorityType.medium, });
    setTitle('');
  };

  const onToggle = async (item: Task) => {

    await update(item.id, {
      ...item,
      status: item.status === TaskStatusType.completed ? TaskStatusType.pending : TaskStatusType.completed
    })
  }

  return (
    <View style={s.container}>
      <Text style={s.h1}>Tasks</Text>

      <View style={s.row}>
        <TextInput
          style={s.input}
          placeholder="New task…"
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={onAdd}
          returnKeyType="done"
        />
        <Button title="Add" onPress={onAdd} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        ItemSeparatorComponent={() => <View style={s.sep} />}
        renderItem={({ item }) => (
          <View style={s.item} key={item.id}>
            <Pressable onPress={async () => {
              await onToggle(item)
            }} style={s.checkbox}>
              <Text style={s.checkboxTxt}>{item.status === TaskStatusType.completed ? '✔' : ''}</Text>
            </Pressable>

            <Text style={[s.title, item.status && s.done]} numberOfLines={1}>
              {item.title}
            </Text>

            <Button title='del' onPress={async () => {
              await remove(item.id);
            }} />
          </View>
        )}
        ListEmptyComponent={<Text style={s.empty}>Chưa có task nào</Text>}
        contentContainerStyle={items.length === 0 && { flex: 1, justifyContent: 'center' }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  h1: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, height: 42 },
  sep: { height: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: '#888', alignItems: 'center', justifyContent: 'center' },
  checkboxTxt: { fontSize: 16 },
  title: { flex: 1, fontSize: 16 },
  done: { textDecorationLine: 'line-through', color: '#999' },
  del: { fontSize: 16, color: '#d33', paddingHorizontal: 4 },
  empty: { textAlign: 'center', color: '#888' },
});
