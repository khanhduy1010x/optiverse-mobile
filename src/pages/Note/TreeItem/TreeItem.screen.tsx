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
import { useSelector } from 'react-redux';
import {
  lastSelectedType,
  selectedFolderId,
  selectedNoteId,
} from '@/redux/selectors/folderNoteUI.selector';

const INDENT = 20;
const TRANSLATE_X = 3;

const TreeItem: React.FC<TreeItemProps> = (props) => {
  const {
    item,
    type,
    level,
    isLast = false,
    parentLines = [],
    onToggle,
    isExpanded = false,
    isEditing = false,
    onRename,
    onCancelEdit,
  } = props;

  const {
    isPressed,
    setIsPressed,
    editingName,
    setEditingName,
    getItemCount,
    hasChildren,
    handleSubmitEditing,
    handleBlur,
    handleSelect,
    handleShowContextMenu
  } = useTreeItem({
    item,
    type,
    onRename,
    onCancelEdit,
  });

  const activeNoteId = useSelector(selectedNoteId);
  const activeFolderId = useSelector(selectedFolderId);
  const lastActiveType = useSelector(lastSelectedType);

  const isSelected = activeNoteId === item.id || activeFolderId === item.id;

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
          <View
            style={[
              styles.verticalTop,
              level === 1 && !isLast && { marginTop: 6 },
            ]}
          />
          <View style={styles.horizontalLine} />
          {!isLast && <View style={styles.verticalBottom} />}
        </View>
      );
    }

    return lines;
  };

  return (
    <TouchableOpacity
      style={[styles.container]}
      onPress={() => handleSelect(type, item.id, item)}
      onLongPress={isEditing ? undefined : () => handleShowContextMenu()}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      activeOpacity={1}
    >
      <View style={styles.rowContainer}>
        <View style={styles.linesContainer}>{renderConnectingLines()}</View>

        <View
          style={[
            styles.itemContent,
            level === 0 && styles.rootItemContent,
            isSelected && lastActiveType === type && styles.selectedItemContent,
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
            <Text
              style={styles.itemText}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.title}
              {type === 'folder' && getItemCount() > 0 && (
                <Text style={styles.countText}> ({getItemCount()})</Text>
              )}
            </Text>
          )}

          {type === 'folder' && hasChildren() && (
            <TouchableOpacity onPress={onToggle} style={styles.toggleButton}>
              <Icon
                name={isExpanded ? 'unfoldLess' : 'unfoldMore'}
                size={14}
                color="#666"
              />
            </TouchableOpacity>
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
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },
  linesContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  levelContainer: {
    width: INDENT,
    height: 45,
    position: 'relative',
    alignItems: 'center',
  },
  verticalLine: {
    position: 'absolute',
    top: -4,
    bottom: 0,
    left: '50%',
    width: 2,
    backgroundColor: '#ccc',
    transform: [{ translateX: TRANSLATE_X }],
  },
  verticalTop: {
    position: 'absolute',
    left: '50%',
    top: -9,
    height: 32,
    width: 2,
    backgroundColor: '#ccc',
    transform: [{ translateX: TRANSLATE_X }],
  },
  verticalBottom: {
    position: 'absolute',
    left: '50%',
    top: 21,
    height: 21,
    width: 2,
    backgroundColor: '#ccc',
    transform: [{ translateX: TRANSLATE_X }],
  },
  horizontalLine: {
    position: 'absolute',
    top: 21,
    left: '50%',
    width: INDENT * 0.75,
    height: 2,
    backgroundColor: '#ccc',
    transform: [{ translateX: TRANSLATE_X }],
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  rootItemContent: {
    paddingVertical: 6,
  },
  selectedItemContent: {
    backgroundColor: '#e3f2fd',
    borderRadius: 6,
  },
  pressedItemContent: {
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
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
});

export default TreeItem;
