import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions } from "react-native";

export const useNotePage = () => {
  const { width } = Dimensions.get("window");
  const SIDEBAR_WIDTH = width * 0.9;
  const [isOpen, setIsOpen] = useState(true);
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
    setIsOpen(!isOpen);
  };
  return {
    isOpen,
    toggleSidebar,
    slideAnim,
    fadeAnim,
    SIDEBAR_WIDTH,
  };
};
