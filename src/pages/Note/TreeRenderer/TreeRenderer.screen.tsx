import React from 'react';
import { StyleSheet, View } from 'react-native';
import TreeItem from '../TreeItem/TreeItem.screen';
import { FolderNode } from '@/domain/entities/Folder.entity';
import { Note } from '@/domain/entities/Note.entity';
import { TreeRendererProps } from '@/types/Note/TreeRender.props';
import { useTreeRenderer } from '@/hooks/useTreeRenderer';
import { useAppDispatch } from '@/redux/hook';
import { loadFolderTreeThunk } from '@/redux/slices/folderNoteUI.slice';


const TreeRenderer: React.FC<TreeRendererProps> = (props) => {
  const { treeData, handlers } = useTreeRenderer(props as any);


  const renderTreeItems = () => {
    return treeData.map((nodeData) => {
      const {
        key,
        item,
        type,
        level,
        isLast,
        parentLines,
        isExpanded,
        isEditing,
        hasChildren,
      } = nodeData;
      if (type === 'folder') {
        const folder = item as FolderNode;
        return (
          <TreeItem
            key={key}
            item={folder}
            type="folder"
            level={level}
            isLast={isLast}
            parentLines={parentLines}
            onPress={() => handlers.onSelectFolder(folder.id)}
            onLongPress={() => handlers.onLongPressFolder(folder)}
            onToggle={hasChildren ? () => handlers.onToggleFolder(folder.id) : undefined}
            isExpanded={isExpanded}
            isEditing={isEditing}
            onRename={(newName) => handlers.onRenameFolder(folder.id, newName)}
            onCancelEdit={handlers.onCancelEdit}
          />
        );
      } else {
        const note = item as Note;
        return (
          <TreeItem
            key={key}
            item={note}
            type="note"
            level={level}
            isLast={isLast}
            parentLines={parentLines}
            onPress={() => handlers.onSelectNote(note)}
            onLongPress={() => handlers.onLongPressNote(note)}
            isEditing={isEditing}
            onRename={(newName) => handlers.onRenameNote(note.id, newName)}
            onCancelEdit={handlers.onCancelEdit}
          />
        );
      }
    });
  };

  return <View style={styles.container}>{renderTreeItems()}</View>;
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    paddingHorizontal: 6,
  }
});
export default TreeRenderer;
