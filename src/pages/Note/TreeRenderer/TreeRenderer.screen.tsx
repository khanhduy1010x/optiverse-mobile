import React, { useEffect, useRef } from "react";
import { ScrollView, Animated, View } from "react-native";
import TreeItem from "./TreeItem.screen";
import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";
import { useTreeRenderer } from "@/hooks/note/useTreeRenderer";


const TreeRenderer: React.FC = () => {
  const { treeData, slideAnim } = useTreeRenderer();

  const renderTreeItems = () =>
    treeData.map((nodeData, index) => {
      if (nodeData.type === "folder") {
        return (
          <TreeItem
            key={nodeData.key}
            item={nodeData.item as FolderNode}
            type="folder"
            index={index}
          />
        );
      }
      return (
        <TreeItem
          key={nodeData.key}
          item={nodeData.item as Note}
          type="note"
          index={index}
        />
      );
    });

  return (
    <Animated.View style={{ flex: 1, position: 'relative', overflow: 'visible', transform: [{ translateX: slideAnim }] }}>
      <ScrollView>{renderTreeItems()}</ScrollView>
    </Animated.View>
  );
};

export default TreeRenderer;
