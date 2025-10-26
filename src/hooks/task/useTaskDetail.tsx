import React, { useCallback, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Task, TaskEvent, TaskPriorityType, TaskStatusType, EventRepeatType } from '@/domain/entities/Task.entity';
import { useTask } from '../database/useTask';
import { TaskItem } from '@/components/task/CardItem.component';
import { groupByDateForSectionList } from '@/utils/task/time.util';

export const useTaskDetail = ({ navigation, route }: any) => {
  const { id } = route.params;
  const [task, setTask] = useState<Task | undefined>();
  const [taskEvent, setTaskEvent] = useState<TaskEvent | undefined>();
  const { items, getTask, update, remove } = useTask();

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editingDescription, setEditingDescription] = useState<string>("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editingTitle, setEditingTitle] = useState<string>("");

  const fetchData = async () => {
    const item = await getTask(id);
    setTask(item);
    setTaskEvent(item.taskEvents[0]);
    setEditingDescription(item.description || "");
    setEditingTitle(item.title || "");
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
    if (!task) {
      return;
    }

    await update(task.id, {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status:
        task.status === TaskStatusType.completed
          ? TaskStatusType.pending
          : TaskStatusType.completed,
    });

    await refresh();
  }

  const handleUpdateDescription = async (description: string) => {
    if (!task) {
      return;
    }

    await update(task.id, {
      title: task.title,
      description: description,
      priority: task.priority,
      status: task.status,
    });

    await refresh();
  }

  const handleUpdateTitle = async (title: string) => {
    if (!task) {
      return;
    }

    await update(task.id, {
      title: title,
      description: task.description,
      priority: task.priority,
      status: task.status,
    });

    await refresh();
  }

  const handleTogglePriority = async () => {
    if (!task) {
      return;
    }

    const nextPriority =
      task.priority === TaskPriorityType.low
        ? TaskPriorityType.medium
        : task.priority === TaskPriorityType.medium
          ? TaskPriorityType.high
          : TaskPriorityType.low;

    await update(task.id, {
      title: task.title,
      description: task.description,
      priority: nextPriority,
      status: task.status,
    });

    await refresh();
  }

  const handleUpdateStartTime = async (newStartTime: number) => {
    if (!task) {
      return;
    }

    await update(task.id, {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      startTime: newStartTime,
    });

    await refresh();
  }

  const handleUpdateEndTime = async (newEndTime: number) => {
    if (!task) {
      return;
    }

    await update(task.id, {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      endTime: newEndTime,
    });

    await refresh();
  }

  const handleToggleRepeatType = async () => {
    if (!task) {
      return;
    }

    const current = taskEvent?.repeatType ?? EventRepeatType.none;

    const order = [
      EventRepeatType.none,
      EventRepeatType.daily,
      EventRepeatType.weekly,
      EventRepeatType.monthly,
      EventRepeatType.yearly,
    ];
    const idx = order.indexOf(current);
    const next = order[(idx + 1) % order.length];

    await update(task.id, {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      repeatType: next,
    });

    await refresh();
  }

  const handleUpdateTags = async (tagIds: string[]) => {
    if (!task) return;
    await update(task.id, {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      tags: tagIds,
    });
    await refresh();
  }

  return {
    handleDeleteSubmit,
    handleUpdateSubmit,
    handleUpdateDescription,
    handleUpdateTitle,
    handleTogglePriority,
    handleUpdateStartTime,
    handleUpdateEndTime,
    handleToggleRepeatType,
    handleUpdateTags,
    task, setTask,
    taskEvent, setTaskEvent,
    isEditingDescription, setIsEditingDescription,
    editingDescription, setEditingDescription,
    isEditingTitle, setIsEditingTitle,
    editingTitle, setEditingTitle,
  }
}
