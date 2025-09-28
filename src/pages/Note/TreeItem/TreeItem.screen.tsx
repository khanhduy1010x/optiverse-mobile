import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from '@/components/common/Icon/Icon.component';

import { TreeItemProps } from '@/types/Note/TreeItem.props';
import { useTreeItem } from '@/hooks/useTreeItem';

const TreeItem: React.FC<TreeItemProps> = ({
  item,
  type,
  level,
  isLast = false,
  parentLines = [],
  onPress,
  onLongPress,
  onToggle,
  isExpanded = false,
  isSelected = false,
  isEditing = false,
  onRename,
  onCancelEdit,
}) => {
  const {
    isPressed,
    setIsPressed,
    editingName,
    setEditingName,
    getItemCount,
    hasChildren,
    getItemTitle,
    handlePress,
    handleSubmitEditing,
    handleBlur,
  } = useTreeItem({
    item,
    type,
    isEditing,
    onRename,
    onCancelEdit,
    onPress,
    onToggle,
  });

  const renderConnectingLines = () => {
    const lines = [];

    parentLines.forEach((show, i) => {
      lines.push(
        <View key={`col-${i}`} style={styles.levelContainer}>
          {show && <View style={styles.verticalLine} />}
        </View>
      );
    });

    if (level > 0) {
      lines.push(
        <View key={`col-${level}`} style={styles.levelContainer}>
          <View style={styles.verticalTop} />
          <View style={styles.horizontalLine} />
          {!isLast && <View style={styles.verticalBottom} />}
        </View>
      );
    }

    return lines;
  };



  return (
    <TouchableOpacity
      style={[
        styles.container,
        level === 0 && styles.rootContainer,
        
      ]}
      onPress={handlePress}
      onLongPress={isEditing ? undefined : onLongPress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      activeOpacity={1}
    >
      <View style={styles.content}>
        <View style={styles.linesContainer}>{renderConnectingLines()}</View>

        <View
          style={[
            styles.itemContent,
            level === 0 && styles.rootItemContent,
            isSelected && styles.selectedItemContent,
            isPressed && styles.pressedItemContent,
          ]}
        >
          <Icon
            name={type === 'folder' ? 'folder' : 'noteFile'}
            size={16}
            color={type === 'folder' ? '#FFA500' : '#4A90E2'}
          />
          {isEditing ? (
            <TextInput
              style={[styles.itemText, styles.editingInput]}
              value={editingName}
              onChangeText={setEditingName}
              onSubmitEditing={handleSubmitEditing}
              onBlur={handleBlur}
              autoFocus
              selectTextOnFocus
            />
          ) : (
            <Text style={styles.itemText}>
              {getItemTitle()}
              {type === 'folder' && getItemCount() > 0 && (
                <Text style={styles.countText}> ({getItemCount()})</Text>
              )}
            </Text>
          )}

          {type === 'folder' && hasChildren() && (
            <View style={styles.toggleButton}>
              <Icon
                name={isExpanded ? 'unfoldLess' : 'unfoldMore'}
                size={14}
                color="#666"
              />
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    width: '100%',
  },

  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },

  linesContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },

  levelContainer: {
    width: 20,
    height: 45,
    position: 'relative',
    alignItems: 'center',
  },

  verticalTop: {
    position: 'absolute',
    left: '50%',
    top: -7,
    height: 28,
    width: 2,
    backgroundColor: '#ccc',
  },

  verticalBottom: {
    position: 'absolute',
    left: '50%',
    top: 21,
    height: 21,
    width: 2,
    backgroundColor: '#ccc',
  },

  rootContainer: {
    paddingVertical: 8,
    paddingHorizontal: 6,
  },

  horizontalLine: {
    position: 'absolute',
    top: 21,
    right: -5,
    width: 15,
    height: 2,
    backgroundColor: '#ccc',
  },

  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },

  rootItemContent: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    paddingLeft: 16,
  },

  selectedItemContent: {
    backgroundColor: '#e3f2fd',
    borderRadius: 6,
    marginRight: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginLeft: 8,
  },

  pressedItemContent: {
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    marginRight: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginLeft: 8,
  },

  itemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },

  toggleButton: {
    padding: 4,
    marginLeft: 8,
  },

  countText: {
    color: '#666',
    fontSize: 14,
  },

  editingInput: {
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#fff',
  },

  verticalLine: {
    position: 'absolute',
    top: -4,
    bottom: 0,
    left: '50%',
    width: 2,
    backgroundColor: '#ccc',
  },
});

export default TreeItem;
