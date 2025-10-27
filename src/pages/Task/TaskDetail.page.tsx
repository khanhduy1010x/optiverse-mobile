import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Button,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  SectionList,
  ScrollView,
  Alert,
} from "react-native";
import DatePicker from "react-native-date-picker";
import { ButtonIcon } from "@/components/common/Button/Button.component";
import { useDeckList } from "@/hooks/flashcard/useDeckList";
import COLORS from "@/constants/colors.constant";
import { Header } from "@/components/common/Header/Header.component";
import { useFlashcardList } from "@/hooks/flashcard/useFlashcardList";
import { DeckItem } from "@/components/flashcard/CardItem.component";
import { useTaskList } from "@/hooks/task/useTaskList";
import { useTaskDetail } from "@/hooks/task/useTaskDetail";
import Icon from "@/components/common/Icon/Icon.component";
import { TaskStatusType } from "@/domain/entities/Task.entity";
import { formatDateTime } from "@/utils/task/time.util";
import TagPicker from '@/components/task/TagPicker.component';

export default function TaskDetail({ navigation, route }: any) {
  const {
    handleDeleteSubmit,
    handleUpdateSubmit,
    handleUpdateDescription,
    handleUpdateTitle,
    handleTogglePriority,
    handleUpdateStartTime,
    handleUpdateEndTime,
    handleToggleRepeatType,
    task,
    setTask,
    taskEvent,
    setTaskEvent,
    isEditingDescription,
    setIsEditingDescription,
    editingDescription,
    setEditingDescription,
    isEditingTitle,
    setIsEditingTitle,
    editingTitle,
    setEditingTitle,
    handleUpdateTags,
  } = useTaskDetail({ navigation, route });

  const [isStartPickerOpen, setIsStartPickerOpen] = useState(false);
  const [isEndPickerOpen, setIsEndPickerOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Initialize selectedTags when task changes
  useEffect(() => {
    if (task?.tags) {
      setSelectedTags(task.tags.map(t => t.id));
    }
  }, [task?.tags]);


  return (
    <View style={styles.container}>
      <Header title={"Task"} hasBack={true}></Header>

      {task && (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 8, gap: 16 }}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => {
              setEditingTitle(task.title || "");
              setIsEditingTitle(true);
            }}
          >
            {isEditingTitle ? (
              <TextInput
                value={editingTitle}
                onChangeText={setEditingTitle}
                onBlur={async () => {
                  await handleUpdateTitle(editingTitle);
                  setIsEditingTitle(false);
                }}
                style={{
                  fontWeight: "bold",
                  fontSize: 18,
                  textTransform: "capitalize",
                  flex: 1,
                  color: COLORS.black500,
                }}
                multiline
                autoFocus
              />
            ) : (
              <Text
                style={{
                  fontWeight: "bold",
                  fontSize: 18,
                  textTransform: "capitalize",
                  flex: 1,
                }}
              >
                {task.title}
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={handleUpdateSubmit}>
            <View
              style={[
                styles.circle,
                task.status === TaskStatusType.completed &&
                  styles.circleCompleted,
                task.status === TaskStatusType.overdue && styles.circleOverdue,
                task.status === TaskStatusType.pending && styles.circlePending,
              ]}
            >
              {task.status === TaskStatusType.completed && (
                <Icon name="check" color={COLORS.white900} size={14}></Icon>
              )}
            </View>
            <View>
              <Text>
                {task.status === TaskStatusType.completed
                  ? "Completed"
                  : task.status === TaskStatusType.overdue
                    ? "Overdue"
                    : "On Progress"}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.row]} onPress={handleTogglePriority}>
            <View style={{ marginRight: -4 }}>
              <Icon name="flag" color={COLORS.black500} size={24}></Icon>
            </View>
            <View style={{ flex: 1 }}>
              <Text>
                Priority: <Text style={styles.emphaText}>{task.priority}</Text>
              </Text>
            </View>
          </TouchableOpacity>

          {/* Tag Picker for editing tags */}
          <View style={{ gap: 6 }}>
            <TagPicker
              selected={selectedTags}
              onChange={(newSelectedTags) => {
                setSelectedTags(newSelectedTags);
                handleUpdateTags(newSelectedTags);
              }}
              title="Tags"
            />
          </View>
          {taskEvent && (
            <View style={{ gap: 14 }}>
              {taskEvent.startTime !== 0 && (
                <TouchableOpacity style={[styles.row]} onPress={() => setIsStartPickerOpen(true)}>
                  <View
                    style={{
                      marginHorizontal: -4,
                    }}
                  >
                    <Icon
                      name="calendar"
                      color={COLORS.black500}
                      size={28}
                    ></Icon>
                  </View>
                  <View>
                    <Text>
                      From:{" "}
                      <Text style={styles.emphaText}>
                        {formatDateTime(taskEvent.startTime)}
                      </Text>
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              {taskEvent.endTime !== 0 && (
                <TouchableOpacity style={[styles.row]} onPress={() => setIsEndPickerOpen(true)}>
                  <View
                    style={{
                      marginHorizontal: -4,
                    }}
                  >
                    <Icon
                      name="calendar"
                      color={COLORS.black500}
                      size={28}
                    ></Icon>
                  </View>
                  <View>
                    <Text>
                      To:{" "}
                      <Text style={styles.emphaText}>
                        {formatDateTime(taskEvent.endTime)}
                      </Text>
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={[styles.row, { gap: 11 }]} onPress={handleToggleRepeatType}> 
                <View style={{}}> 
                  <Icon name="repeat" color={COLORS.black500} size={18}></Icon> 
                </View> 
                <View> 
                  <Text> 
                    Repeat type:{" "} 
                    <Text style={styles.emphaText}>{taskEvent.repeatType}</Text> 
                  </Text> 
                </View> 
              </TouchableOpacity>
            </View>
          )}
          <TouchableOpacity
            style={[styles.row]}
            onPress={() => {
              setEditingDescription(task.description || "");
              setIsEditingDescription(true);
            }}
          >
            <View style={{ marginLeft: -4 }}>
              <Icon name="description" color={COLORS.black500} size={24}></Icon>
            </View>
            <View style={{ flex: 1 }}>
              {isEditingDescription ? (
                <TextInput
                  value={editingDescription}
                  onChangeText={setEditingDescription}
                  onBlur={async () => {
                    await handleUpdateDescription(editingDescription);
                    setIsEditingDescription(false);
                  }}
                  style={{ fontSize: 14, color: COLORS.black500 }}
                  multiline
                  autoFocus
                />
              ) : (
                <Text style={{}}>
                  {task.description}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </ScrollView>
      )}
      <DatePicker
        modal
        open={isStartPickerOpen}
        date={new Date(
          (() => {
            const start = taskEvent?.startTime || 0;
            const end = taskEvent?.endTime || 0;
            if (start && (!end || start < end)) {
              return start;
            }
            const base = end && end > 0 ? end : Date.now();
            return base - 60 * 1000; // default to 1 minute before end
          })()
        )}
        mode="datetime"
        onConfirm={(date) => {
          const end = taskEvent?.endTime || 0;
          const selected = date.getTime();
          if (end && selected >= end) {
            setIsStartPickerOpen(false);
            Alert.alert(
              "Invalid start time",
              "Start time must be before end time"
            );
            return;
          }
          setIsStartPickerOpen(false);
          handleUpdateStartTime(selected);
        }}
        onCancel={() => setIsStartPickerOpen(false)}
      />
      <DatePicker
        modal
        open={isEndPickerOpen}
        date={new Date(
          (() => {
            const start = taskEvent?.startTime || 0;
            const end = taskEvent?.endTime || 0;
            if (end && (!start || end > start)) {
              return end;
            }
            const base = start && start > 0 ? start : Date.now();
            return base + 60 * 1000; // default to 1 minute after start
          })()
        )}
        mode="datetime"
        onConfirm={(date) => {
          const start = taskEvent?.startTime || 0;
          const selected = date.getTime();
          if (start && selected <= start) {
            // Ensure picker can be re-opened by resetting the modal state
            setIsEndPickerOpen(false);
            Alert.alert(
              "Invalid end time",
              "End time must be after start time"
            );
            return;
          }
          setIsEndPickerOpen(false);
          handleUpdateEndTime(selected);
        }}
        onCancel={() => setIsEndPickerOpen(false)}
      />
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
    alignItems: "center",
    justifyContent: "center",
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
  row: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 8,
  },
  emphaText: { fontWeight: "bold", textTransform: "capitalize" },
});
