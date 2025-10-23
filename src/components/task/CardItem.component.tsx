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
        <TouchableOpacity style={[styles.circle, (item.status === TaskStatusType.completed) && styles.circleSelected]} onPress={onToggle}>
            {
                item.status === TaskStatusType.completed && <Icon name="check" color={COLORS.white900} size={14}></Icon>
            }
        </TouchableOpacity>
        <TouchableOpacity onPress={onPress} onLongPress={onLongPress} style={{flex: 1, justifyContent: 'center', }}>
            <Text style={styles.label}>{item.title}</Text>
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
    label: {
        fontSize: 12,
        color: COLORS.black500,
        textTransform: 'capitalize',
        flex: 1,
        textAlign: 'left',
        textAlignVertical: 'center'
    },
});