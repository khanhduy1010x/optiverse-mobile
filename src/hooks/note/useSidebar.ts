import { useEffect, useRef, useState } from "react";
import { useFolder } from "../database/useFolder";
import { useNote } from "../database/useNote";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getBreadcrumb } from "@/redux/selectors/folderNoteUI.selector";
import { Animated, Easing, ScrollView } from "react-native";
import {
  clearSelection,
  goBackFolder,
} from "@/redux/slices/folderNoteUI.slice";

export const useSidebar = () => {
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showCreateNote, setShowCreateNote] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newNoteName, setNewNoteName] = useState("");
  const [showScrollIndicator, setShowScrollIndicator] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const { createFolder } = useFolder();
  const { createNote } = useNote();
  const dispatch = useAppDispatch();
  const bereadcrumb = useAppSelector(getBreadcrumb);
  const breadcrumb = useAppSelector(getBreadcrumb);

  const folderId = bereadcrumb[bereadcrumb.length - 1]?.id || undefined;

  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [breadcrumb]);
  useEffect(() => {
    if (showScrollIndicator && scrollOffset === 0) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.8,
            duration: 500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [showScrollIndicator, scrollOffset]);

  const handleContentSizeChange = (contentWidth: number) => {
    setShowScrollIndicator(contentWidth > 300);
  };

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    setScrollOffset(offsetX);
  };

  const handleNavigate = (id?: string) => {
    if (!id) {
      dispatch(clearSelection());
    } else {
      dispatch(goBackFolder(id));
    }
  };

  const handleCreateFolder = async () => {
    if (newFolderName.trim()) {
      await createFolder({
        title: newFolderName.trim(),
        folder_id: folderId || undefined,
        updatedAt: Date.now(),
      });
      setNewFolderName("");
      setShowCreateFolder(false);
    }
  };
  const handleCreateNote = async () => {
    if (newNoteName.trim()) {
      await createNote({
        title: newNoteName.trim(),
        content: "",
        folder_id: folderId || undefined,
        updatedAt: Date.now(),
      });
      setNewNoteName("");
      setShowCreateNote(false);
    }
  };

  return {
    // State
    showCreateFolder,
    showCreateNote,
    newFolderName,
    newNoteName,

    // Setters
    setShowCreateFolder,
    setShowCreateNote,
    setNewFolderName,
    setNewNoteName,

    //Create note and folder
    handleCreateNote,
    handleCreateFolder,
    handleNavigate,
    handleScroll,
    handleContentSizeChange,
    scrollViewRef,
  };
};
