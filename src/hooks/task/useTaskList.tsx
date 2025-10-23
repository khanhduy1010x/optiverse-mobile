import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { Flashcard, FlashcardDeck, FlashcardInput } from '@/domain/entities/Flashcard.entity';
import { useFocusEffect } from '@react-navigation/native';
import { Task, TaskPriorityType, TaskStatusType } from '@/domain/entities/Task.entity';
import { useTask } from '../database/useTask';
import { TaskItem } from '@/components/task/CardItem.component';
import { groupByDateForSectionList } from '@/utils/task/time.util';

interface TaskSectionProps {
	date: string,
	data: Task[],
}

export const useTaskList = ({ navigation, route }: any) => {
	const [modalCreateVisible, setModalCreateVisible] = useState(false);
	const [modalDeleteVisible, setModalDeleteVisible] = useState(false);
	const [modalTooltipVisible, setModalTooltipVisible] = useState(false);
	const [selectedTask, setSelectedTask] = useState<Task | undefined>();
	const { items, getList, create, update, remove } = useTask();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [createPriority, setCreatePriority] = useState<TaskPriorityType>(TaskPriorityType.medium);
	const [dataSectionList, setDataSectionList] = useState<TaskSectionProps[]>([]);


	const fetchList = async () => {
		const items = await getList();
		const sections = groupByDateForSectionList(items, 'updatedAt');
		setDataSectionList(sections.map((section) => ({
			date: section.title,
			data: section.data
		})))
	}

	const refresh = async () => {
		await fetchList();
	}

	useFocusEffect(
		useCallback(() => {
			refresh();
		}, [items])
	)

  const renderItem = ({ item }: { item: Task }) => (
		<TaskItem item={item} onToggle={async () => {
			await update(item.id, {
				priority: item.priority,
				status: item.status === TaskStatusType.completed ? TaskStatusType.pending : TaskStatusType.completed,
				title: item.title
			})
			await refresh();
		}}
			onPress={() => {
				navigation.navigate('TaskDetail', {
					id: item.id
				})
			}}
			onLongPress={() => {
				setSelectedTask(item);
				setModalDeleteVisible(true);
			}}
		></TaskItem>
	);


	const handleDeleteSubmit = async () => {
		if (selectedTask === undefined) {
			setModalDeleteVisible(false);
			return;
		}

		await remove(selectedTask.id);

		setSelectedTask(undefined);
		setModalDeleteVisible(false);
	}

  const handleCreateSubmit = async () => {
    if (title === '') {
      return;
    }

    await create({
      title,
      description,
      priority: createPriority,
      status: TaskStatusType.pending
    })

    setTitle('');
    setDescription('');
    setCreatePriority(TaskPriorityType.medium);
    setModalCreateVisible(false);
  }

  return {
    renderItem,
    modalDeleteVisible,
    setModalDeleteVisible,
    modalTooltipVisible,
    setModalTooltipVisible,
    modalCreateVisible, setModalCreateVisible,
    title, setTitle,
    description, setDescription,
    createPriority, setCreatePriority,
    handleDeleteSubmit,
    handleCreateSubmit,
    dataSectionList, setDataSectionList,
  }
}

const styles = StyleSheet.create({
	saveButton: {
		backgroundColor: '#28a745',
		padding: 10,
		borderRadius: 5,
		width: '45%',
	},
	buttonText: {
		color: '#fff',
		fontSize: 16,
		textAlign: 'center'
	},
});