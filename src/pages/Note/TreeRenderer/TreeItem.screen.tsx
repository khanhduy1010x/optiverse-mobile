import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import Icon from "@/components/common/Icon/Icon.component";

import { TreeItemProps } from "@/types/Note/TreeItem.props";
import { useTreeItem } from "@/hooks/note/useTreeItem";
import { useDispatch } from "react-redux";
import { showContextMenu } from "@/redux/slices/folderNoteUI.slice";
import { useAppSelector } from "@/redux/hook";
import { currentNoteSelected, getCurrentNotes } from "@/redux/selectors/folderNoteUI.selector";



const TreeItem: React.FC<TreeItemProps> = ({ item, type, index }) => {
  const dispatch = useDispatch();
  const { isPressed, setIsPressed, getItemCount, hasChildren, handleSelect } =
    useTreeItem({ item, type });
  const currentSelectedNote = useAppSelector(currentNoteSelected)

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: index % 2 != 0 ? "#FFFFFF" : "#FAFAFA" },
        isPressed && styles.pressedItemContent,
      ]}
      onPress={handleSelect}
      onLongPress={() => dispatch(showContextMenu({ item, type }))}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      activeOpacity={1}
    >
      <View style={styles.contentWrapper}>
        {/* Icon */}
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: type === "folder" ? "#FFF3E0" : "#E3F2FD" },
          ]}
        >
          <Icon
            name={type === "folder" ? "folder" : "noteFile"}
            size={18}
            color={type === "folder" ? "#FFA500" : "#4A90E2"}
          />
        </View>

        {/* Title + Count */}
        <View style={styles.textContainer}>
          <Text style={styles.itemText} numberOfLines={1} ellipsizeMode="tail">
            {item.title}
          </Text>

          {item.id === currentSelectedNote?.id && (
            <View style={styles.eyeWrapper}>
              <Icon name="eye" color="#4A90E2" size={15} />
            </View>
          )}

          {type === "folder" && getItemCount() > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{getItemCount()}</Text>
            </View>
          )}
        </View>



        {/* Toggle Icon */}
        {type === "folder" && hasChildren() && (
          <TouchableOpacity style={styles.toggleButton}>
            <View style={styles.toggleIconWrapper}>
              <Icon name="chevron" size={16} color="#666" />
            </View>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E5E5",
  },
  eyeWrapper: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 1,
  },
  pressedItemContent: {
    backgroundColor: "#F0F0F0",
  },
  contentWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
    gap: 8,
  },
  itemText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#1A1A1A",
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  countBadge: {
    backgroundColor: "#F0F0F0",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    minWidth: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    color: "#666",
    fontSize: 12,
    fontWeight: "600",
  },
  toggleButton: {
    padding: 8,
    marginLeft: 4,
  },
  toggleIconWrapper: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default TreeItem;
