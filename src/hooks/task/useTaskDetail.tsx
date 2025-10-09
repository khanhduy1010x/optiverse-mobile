import React, { useCallback, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Task, TaskEvent, TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';
import { useTask } from '../database/useTask';
import { TaskItem } from '@/components/task/CardItem.component';
import { groupByDateForSectionList } from '@/utils/task/time.util';

export const useTaskDetail = ({ navigation, route }: any) => {
  const { id } = route.params;
  const [task, setTask] = useState<Task | undefined>();
  const [taskEvent, setTaskEvent] = useState<TaskEvent | undefined>();
  const { items, getTask, update, remove } = useTask();


  const fetchData = async () => {
    const item = await getTask(id);
    setTask(item);
    setTaskEvent(item.taskEvents[0]);
  }

  const refresh = async () => {
    await fetchData();
  }

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [items])
  )

  const handleDeleteSubmit = async () => {
    if (task === undefined) {
      navigation.goBack();
      return;
    }

    await remove(task.id);
    navigation.goBack();
  }

  const handleUpdateSubmit = async () => {
    return;
  }

  return {
    handleDeleteSubmit,
    handleUpdateSubmit,
    task, setTask,
    taskEvent, setTaskEvent
  }
}
