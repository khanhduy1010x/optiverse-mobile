import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";

import { loadFolderTreeThunk } from "@/redux/slices/folderNoteUI.slice";
import { TreeNodeData } from "@/types/Note/TreeRender.props";

import {
  getBreadcrumb,
  getCurrentFolders,
  getCurrentNotes,
  getFolderTree,
  getRootNote,
} from "@/redux/selectors/folderNoteUI.selector";
import { Animated } from "react-native";

export const useTreeRenderer = () => {
  const dispatch = useAppDispatch();

  const currentFolders = useAppSelector(getCurrentFolders);
  const currentNotes = useAppSelector(getCurrentNotes);
  const breadcrumb = useAppSelector(getBreadcrumb);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const prevLength = useRef(breadcrumb.length);
  useEffect(() => {
    dispatch(loadFolderTreeThunk());
  }, [dispatch]);

  useEffect(() => {
    const currentLength = breadcrumb.length;
    let fromValue = 0;
    if (currentLength > prevLength.current) {
      fromValue = 30;
    } else if (currentLength < prevLength.current) {
      fromValue = -30;
    }
    slideAnim.setValue(fromValue);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
    prevLength.current = currentLength;
  }, [breadcrumb, slideAnim]);

  const buildCurrentItems = (): TreeNodeData[] => {
    const items: TreeNodeData[] = [];

    currentFolders &&
      currentFolders.forEach((folder) => {
        items.push({
          key: `folder-${folder.id}`,
          item: folder,
          type: "folder",
        });
      });

    currentNotes.forEach((note) => {
      items.push({
        key: `note-${note.id}`,
        item: note,
        type: "note",
      });
    });

    return items;
  };

  return {
    treeData: buildCurrentItems(),
    slideAnim,
  };
};
