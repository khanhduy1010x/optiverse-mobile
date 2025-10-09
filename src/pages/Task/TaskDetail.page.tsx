import React from 'react';
import { View, Text, Button, FlatList, StyleSheet, Modal, TextInput, TouchableOpacity, SectionList, ScrollView } from 'react-native';
import { ButtonIcon } from '@/components/common/Button/Button.component';
import { useDeckList } from '@/hooks/flashcard/useDeckList';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';
import { useFlashcardList } from '@/hooks/flashcard/useFlashcardList';
import { DeckItem } from '@/components/flashcard/CardItem.component';
import { useTaskList } from '@/hooks/task/useTaskList';
import { useTaskDetail } from '@/hooks/task/useTaskDetail';
import Icon from '@/components/common/Icon/Icon.component';
import { TaskStatusType } from '@/domain/entities/Task.entity';
import { formatDateTime } from '@/utils/task/time.util';

export default function TaskDetail({ navigation, route }: any) {

  const {
    handleDeleteSubmit,
    handleUpdateSubmit,
    task, setTask,
    taskEvent, setTaskEvent
  } = useTaskDetail({ navigation, route });

  return (
    <View style={styles.container}>
      <Header title={'Task'} hasBack={true}></Header>

      {
        task && <ScrollView contentContainerStyle={{ flex: 1, padding: 8, gap: 16, }}>
          <TouchableOpacity style={styles.row} >
            <Text style={{ fontWeight: 'bold', fontSize: 18, textTransform: 'capitalize', flex: 1 }}>{task.title}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row}>
            <View style={[
              styles.circle,
              (task.status === TaskStatusType.completed) && styles.circleCompleted,
              (task.status === TaskStatusType.overdue) && styles.circleOverdue,
              (task.status === TaskStatusType.pending) && styles.circlePending,
            ]}>
              {
                task.status === TaskStatusType.completed && <Icon name="check" color={COLORS.white900} size={14}></Icon>
              }
            </View>
            <View>
              <Text>
                {
                  task.status === TaskStatusType.completed ? 'Completed'
                    : task.status === TaskStatusType.overdue ? 'Overdue'
                      : 'On Progress'
                }
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.row,]}>
            <View style={{ marginRight: -4 }}>
              <Icon name="flag" color={COLORS.black500} size={24}></Icon>
            </View>
            <View style={{ flex: 1 }}>
              <Text>Priority: <Text style={styles.emphaText}>{task.priority}</Text></Text>
            </View>
          </TouchableOpacity>
          {
            taskEvent && <View style={{ gap: 14 }}>
              {
                taskEvent.startTime !== 0 &&
                <TouchableOpacity style={[styles.row]}>
                  <View style={{
                    marginHorizontal: -4,
                  }}>
                    <Icon name="calendar" color={COLORS.black500} size={28}></Icon>
                  </View>
                  <View>
                    <Text>From: <Text style={styles.emphaText}>{formatDateTime(taskEvent.startTime)}</Text></Text>
                  </View>
                </TouchableOpacity>
              }
              {
                taskEvent.endTime !== 0 &&
                <TouchableOpacity style={[styles.row]}>
                  <View style={{
                    marginHorizontal: -4,
                  }}>
                    <Icon name="calendar" color={COLORS.black500} size={28}></Icon>
                  </View>
                  <View>
                    <Text>To: <Text style={styles.emphaText}>{formatDateTime(taskEvent.endTime)}</Text></Text>
                  </View>
                </TouchableOpacity>
              }
              <TouchableOpacity style={[styles.row, { gap: 11 }]}>
                <View style={{
                }}>
                  <Icon name="repeat" color={COLORS.black500} size={18}></Icon>
                </View>
                <View>
                  <Text>Repeat type: <Text style={styles.emphaText}>{taskEvent.repeatType}</Text></Text>
                </View>
              </TouchableOpacity>

            </View>
          }
          <TouchableOpacity style={[styles.row,]}>
            <View style={{ marginLeft: -4 }}>
              <Icon name="description" color={COLORS.black500} size={24}></Icon>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{
              }}>{task.description || "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed pharetra egestas viverra. In lacinia nunc at varius elementum. Pellentesque ac nulla metus. Cras tempus dignissim ipsum nec dapibus. Mauris vestibulum, nunc ut pulvinar lacinia, justo quam vehicula quam, et lacinia enim ligula in sapien. Vivamus vestibulum elit at consequat tempus. Donec pretium orci sed magna vestibulum sollicitudin. Ut vulputate ante a diam pellentesque interdum. Pellentesque ut fermentum magna. In hac habitasse platea dictumst. Nulla nec velit et est semper semper. Donec non pretium est. Donec rutrum tristique ex, quis tincidunt est hendrerit sit amet."}</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      }


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: COLORS.black500,
    alignItems: 'center',
    justifyContent: 'center'
  },
  circleCompleted: {
    borderColor: COLORS.black500,
    backgroundColor: COLORS.black500,
  },
  circleOverdue: {
    borderColor: COLORS.red500,
    backgroundColor: COLORS.red500,
  },
  circlePending: {
    borderColor: COLORS.green500,
    backgroundColor: COLORS.green500,
  },
  row: { flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', gap: 8 },
  emphaText: { fontWeight: 'bold', textTransform: 'capitalize' }
});