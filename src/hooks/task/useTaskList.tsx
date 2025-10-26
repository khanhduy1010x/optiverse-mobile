import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { Flashcard, FlashcardDeck, FlashcardInput } from '@/domain/entities/Flashcard.entity';
import { useFocusEffect } from '@react-navigation/native';
import { Task, TaskPriorityType, TaskStatusType, EventRepeatType } from '@/domain/entities/Task.entity';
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
	const [searchQuery, setSearchQuery] = useState('');
	const [filterPriority, setFilterPriority] = useState<'all' | TaskPriorityType>('all');
	const [filterStatus, setFilterStatus] = useState<'all' | TaskStatusType>('all');
	const [filterStartTime, setFilterStartTime] = useState<number | null>(null);
	const [filterEndTime, setFilterEndTime] = useState<number | null>(null);
	const [createSelectedTags, setCreateSelectedTags] = useState<string[]>([]);
	const [filterSelectedTags, setFilterSelectedTags] = useState<string[]>([]);

	const fetchList = async () => {
		const list = await getList();
		computeSections(list);
	}

	const [refreshing, setRefreshing] = useState(false);

	const refresh = async () => {
		try {
			setRefreshing(true);
			await fetchList();
		} finally {
			setRefreshing(false);
		}
	}

	const computeSections = useCallback((tasks: Task[]) => {
		let filtered = tasks;

		if (searchQuery.trim() !== '') {
			const q = searchQuery.toLowerCase();
			filtered = filtered.filter(t =>
				(t.title?.toLowerCase().includes(q)) ||
				(t.description?.toLowerCase().includes(q))
			);
		}

		if (filterPriority !== 'all') {
			filtered = filtered.filter(t => t.priority === filterPriority);
		}

		if (filterStatus !== 'all') {
			if (filterStatus === TaskStatusType.overdue) {
				filtered = filtered.filter(t => {
					const evList = Array.isArray(t.taskEvents) ? t.taskEvents : [];
					const latest = evList.reduce((acc: any, cur: any) => {
						if (!acc) return cur;
						return cur.updatedAt > acc.updatedAt ? cur : acc;
					}, null);
					return !!latest && latest.endTime < Date.now() && t.status !== TaskStatusType.completed;
				});
			} else {
				filtered = filtered.filter(t => t.status === filterStatus);
			}
		}

		if (filterStartTime !== null) {
			filtered = filtered.filter(t => {
				const evList = Array.isArray(t.taskEvents) ? t.taskEvents : [];
				const ev = evList.reduce((acc: any, cur: any) => {
					if (!acc) return cur;
					return cur.updatedAt > acc.updatedAt ? cur : acc;
				}, null);
				return !!ev && ev.startTime >= filterStartTime;
			});
		}

		if (filterEndTime !== null) {
			filtered = filtered.filter(t => {
				const evList = Array.isArray(t.taskEvents) ? t.taskEvents : [];
				const ev = evList.reduce((acc: any, cur: any) => {
					if (!acc) return cur;
					return cur.updatedAt > acc.updatedAt ? cur : acc;
				}, null);
				return !!ev && ev.endTime <= filterEndTime;
			});
		}

		if (filterSelectedTags.length > 0) {
			filtered = filtered.filter(t => {
				const tagIds = Array.isArray(t.tags)
					? t.tags.map((tag: any) => (typeof tag === 'string' ? tag : tag.id))
					: [];
				return filterSelectedTags.every((tagId: string) => tagIds.includes(tagId));
			});
		}

		const now = Date.now();
		const sections = groupByDateForSectionList(
			filtered.map((t) => {
				const evList = Array.isArray(t.taskEvents) ? t.taskEvents : [];
				const latest = evList.reduce((acc: any, cur: any) => {
					if (!acc) return cur;
					return cur.updatedAt > acc.updatedAt ? cur : acc;
				}, null);
				const maxEnd = evList.length
					? Math.max(
						...evList.map((ev: any) =>
							typeof ev.endTime === 'number' ? ev.endTime : Number.NEGATIVE_INFINITY
						)
					  )
					: null;

				let groupingTs = (maxEnd ?? t.updatedAt ?? t.createdAt);
				if (latest && latest.repeatType === EventRepeatType.daily) {
					const inWindow = typeof latest.startTime === 'number' && typeof latest.endTime === 'number'
						&& now >= latest.startTime && now <= latest.endTime;
					const notCompletedToday = t.status !== TaskStatusType.completed; // no per-day completion, fallback to overall
					if (inWindow && notCompletedToday) {
						groupingTs = now; // force group to Today
					}
				}

				return {
					...t,
					updatedAt: groupingTs
				} as Task;
			}),
			'updatedAt'
		);

		// Ensure Today section appears first
		const todayIndex = sections.findIndex(s => s.title.startsWith('Today'));
		if (todayIndex > 0) {
			const [todaySection] = sections.splice(todayIndex, 1);
			sections.unshift(todaySection);
		}

		// Reorder items inside each section by status: overdue -> pending -> completed
		const reorderByStatus = (arr: Task[]) => {
			const overdue = arr.filter(d => d.status === TaskStatusType.overdue);
			const pending = arr.filter(d => d.status === TaskStatusType.pending);
			const completed = arr.filter(d => d.status === TaskStatusType.completed);
			return [...overdue, ...pending, ...completed];
		};
		const sectionReordered = sections.map((section) => ({
			title: section.title,
			data: reorderByStatus(section.data as Task[]),
		}));

		setDataSectionList(sectionReordered.map((section) => ({
			date: section.title,
			data: section.data
		})));
	}, [searchQuery, filterPriority, filterStatus, filterStartTime, filterEndTime, filterSelectedTags]);

	useEffect(() => {
		computeSections(items);
	}, [items, searchQuery, filterPriority, filterStatus, filterStartTime, filterEndTime, filterSelectedTags, computeSections]);

	// Auto-update status to overdue when latest event endTime is past
	useEffect(() => {
		const now = Date.now();
		(async () => {
			const candidates = items.filter((t) => {
				const evList = Array.isArray(t.taskEvents) ? t.taskEvents : [];
				const latest = evList.reduce((acc: any, cur: any) => {
					if (!acc) return cur;
					return cur.updatedAt > acc.updatedAt ? cur : acc;
				}, null);
				return (
					!!latest && latest.endTime < now && t.status !== TaskStatusType.completed && t.status !== TaskStatusType.overdue
				);
			});
			for (const t of candidates) {
				try {
					await update(t.id, {
						title: t.title,
						description: t.description,
						priority: t.priority,
						status: TaskStatusType.overdue,
					});
				} catch (e) {
					// ignore update errors to avoid blocking UI
				}
			}
		})();
	}, [items]);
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
			status: TaskStatusType.pending,
			tags: createSelectedTags,
		})

		setTitle('');
		setDescription('');
		setCreatePriority(TaskPriorityType.medium);
		setCreateSelectedTags([]);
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
		searchQuery, setSearchQuery,
		filterPriority, setFilterPriority,
		filterStatus, setFilterStatus,
		filterStartTime, setFilterStartTime,
		filterEndTime, setFilterEndTime,
		filterSelectedTags, setFilterSelectedTags,
		refreshing,
		refresh,
		createSelectedTags, setCreateSelectedTags,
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