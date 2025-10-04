import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  Platform,
  UIManager,
} from "react-native";
import Sidebar from "./Sidebar.screen";
import Editor from "./Editor.screen";
import { useNotePage } from "@/hooks/note/useNotePage";
import Icon from "@/components/common/Icon/Icon.component";


export default function Note() {
  const { isOpen, toggleSidebar, slideAnim, fadeAnim, SIDEBAR_WIDTH } = useNotePage();


  return (
    <View style={styles.container}>
      {/* Editor */}
      <View style={styles.editor}>
        <Editor />
      </View>

      {/* Backdrop */}
      <Animated.View
        style={[styles.backdrop, { opacity: fadeAnim, pointerEvents: isOpen ? "auto" : "none" }]}
      >
        <TouchableOpacity
          style={{ flex: 1 }}
          activeOpacity={1}
          onPress={toggleSidebar}
        />
      </Animated.View>

      {/* Sidebar (always mounted, moves by translateX) */}
      <Animated.View
        style={[
          styles.sidebar,
          { width: SIDEBAR_WIDTH, transform: [{ translateX: slideAnim }] },
        ]}
      >
        <Sidebar />
      </Animated.View>

      {/* Toggle Button */}
      <TouchableOpacity
        style={[
          styles.toggleButton,
          { left: isOpen ? SIDEBAR_WIDTH : 0 },
        ]}
        onPress={toggleSidebar}
      >
        <Icon
          name="chevron"
          size={16}
          color={"#000000"}
          style={isOpen ? { transform: [{ rotate: "180deg" }] } : undefined}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  editor: { flex: 1, backgroundColor: "#fff" },
  sidebar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#f5f5f5",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    zIndex: 20,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
    zIndex: 15,
  },
  toggleButton: {
    position: "absolute",
    top: 15,
    width: 30,
    height: 40,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
    zIndex: 25,
  },
});
