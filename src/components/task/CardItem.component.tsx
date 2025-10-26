import COLORS from "@/constants/colors.constant";
import { Task, TaskStatusType } from "@/domain/entities/Task.entity";
import { TouchableOpacity, TouchableOpacityProps, View, Text, StyleSheet } from "react-native";
import Icon from "../common/Icon/Icon.component";

interface TaskItemProps extends TouchableOpacityProps {
    item: Task;
    onToggle: () => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ item, onToggle, onPress, onLongPress, ...props }) => {
    return <View  {...props} style={styles.container}>
        <TouchableOpacity style={[
            styles.circle,
            (item.status === TaskStatusType.completed) && styles.circleSelected,
            (item.status === TaskStatusType.overdue) && styles.circleOverdue
        ]} onPress={onToggle}>
            {
                item.status === TaskStatusType.completed && <Icon name="check" color={COLORS.white900} size={14}></Icon>
            }
        </TouchableOpacity>
        <TouchableOpacity onPress={onPress} onLongPress={onLongPress} style={{flex: 1, justifyContent: 'center'}}>
            <View style={styles.row}>
                <Text
                  style={[styles.label, item.status === TaskStatusType.overdue && styles.labelOverdue]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <View style={[
                  styles.statusChip,
                  item.status === TaskStatusType.completed
                    ? styles.statusCompleted
                    : item.status === TaskStatusType.overdue
                      ? styles.statusOverdue
                      : styles.statusPending
                ]}>
                  <Text style={[
                    styles.statusText,
                    item.status === TaskStatusType.completed
                      ? styles.statusTextCompleted
                      : item.status === TaskStatusType.overdue
                        ? styles.statusTextOverdue
                        : styles.statusTextPending
                  ]}>
                    {item.status === TaskStatusType.completed
                      ? 'Completed'
                      : item.status === TaskStatusType.overdue
                        ? 'Overdue'
                        : 'Pending'}
                  </Text>
                </View>
            </View>
        </TouchableOpacity>
    </View>
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 40,
        gap: 8,
        borderBottomWidth: 0.5,
        borderColor: COLORS.black200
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
    circleSelected: {
        borderColor: COLORS.black500,
        backgroundColor: COLORS.black500,
    },
    circleOverdue: {
        borderColor: COLORS.red500,
        backgroundColor: COLORS.white900,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    label: {
        fontSize: 12,
        color: COLORS.black500,
        textTransform: 'capitalize',
        flex: 1,
        textAlign: 'left',
        textAlignVertical: 'center'
    },
    labelOverdue: {
        color: COLORS.red500,
        fontWeight: '600'
    },
    statusChip: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        borderWidth: 1,
    },
    statusPending: {
        backgroundColor: '#f5f5f5',
        borderColor: '#ddd',
    },
    statusCompleted: {
        backgroundColor: '#e6e6e6',
        borderColor: COLORS.black500,
    },
    statusOverdue: {
        backgroundColor: '#ffecec',
        borderColor: COLORS.red500,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '600',
    },
    statusTextPending: {
        color: COLORS.black300,
    },
    statusTextCompleted: {
        color: COLORS.black500,
    },
    statusTextOverdue: {
        color: COLORS.red500,
    },
});