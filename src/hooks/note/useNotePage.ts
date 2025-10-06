import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
  currentNoteSelected,
  isShowSlidebar,
} from "@/redux/selectors/folderNoteUI.selector";
import { setIsOpenSlideBar } from "@/redux/slices/folderNoteUI.slice";
import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions } from "react-native";

export const useNotePage = () => {
  const { width } = Dimensions.get("window");
  const SIDEBAR_WIDTH = width * 0.9;
  const isOpen = useAppSelector(isShowSlidebar);
  const dispatch = useAppDispatch();
  const slideAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: isOpen ? 0 : -SIDEBAR_WIDTH,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: isOpen ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isOpen]);

  const toggleSidebar = () => {
    dispatch(setIsOpenSlideBar());
  };
  return {
    isOpen,
    toggleSidebar,
    slideAnim,
    fadeAnim,
    SIDEBAR_WIDTH,
  };
};
