import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
  Platform,
  Animated,
} from "react-native";
import { useSidebar } from "@/hooks/note/useSidebar";
import TreeRenderer from "./TreeRenderer/TreeRenderer.screen";
import ContextMenu from "@/pages/Note/ContextMenu/ContextMenu.screen";
import RenameModal from "./ContextMenu/RenameModal.screen";
import { useAppSelector } from "@/redux/hook";
import {
  getBreadcrumb,
  getCurrentFolders,
  getCurrentNotes,
} from "@/redux/selectors/folderNoteUI.selector";
import Icon from "@/components/common/Icon/Icon.component";
import NotchedChip from "@/components/note/NotchedChip.components";
import FabMenu from "./FabMenu.screen";



export default function Sidebar() {
  const {
    showCreateFolder,
    showCreateNote,
    newFolderName,
    newNoteName,
    setShowCreateFolder,
    setShowCreateNote,
    setNewFolderName,
    setNewNoteName,
    handleCreateFolder,
    handleCreateNote,
    handleNavigate,
    handleScroll,
    handleContentSizeChange,
    scrollViewRef,
  } = useSidebar();

  const breadcrumb = useAppSelector(getBreadcrumb);
  const totalFolder = useAppSelector(getCurrentFolders).length;
  const totalNotes = useAppSelector(getCurrentNotes).length;



  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Folders & Notes</Text>
        <Text style={styles.subtitle}>Organize your ideas</Text>
      </View>

      {/* Breadcrumb */}
      <View style={styles.breadcrumbWrapperContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          style={styles.breadcrumbWrapper}
          contentContainerStyle={styles.breadcrumbContainer}
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={handleContentSizeChange}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {/* Home */}
          <TouchableOpacity
            onPress={() => handleNavigate(undefined)}
            style={styles.breadcrumbButton}
            activeOpacity={0.7}
          >
            {breadcrumb.length === 0 ? (
              <NotchedChip isHome />
            ) : (
              <View style={styles.breadcrumbChip}>
                <Icon name="home" color="#007AFF" />
              </View>
            )}
          </TouchableOpacity>

          {/* Breadcrumb trail */}
          {breadcrumb.map((crumb, index) => {
            const isLast = index === breadcrumb.length - 1;
            return (
              <View key={crumb.id} style={styles.breadcrumbSegment}>
                <Text style={styles.breadcrumbSeparator}>›</Text>
                <TouchableOpacity
                  onPress={() => handleNavigate(crumb.id)}
                  activeOpacity={0.7}
                >
                  {isLast ? (
                    <NotchedChip label={crumb.title} />
                  ) : (
                    <View style={styles.breadcrumbChip}>
                      <Text style={styles.breadcrumbItem}>{crumb.title}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>


      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Folders: {totalFolder} / Notes: {totalNotes}
        </Text>
      </View>

      {/* Create Folder Form */}
      {showCreateFolder && (
        <View style={styles.createFormContainer}>
          <View style={styles.createForm}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Tên folder"
                placeholderTextColor="#999"
                value={newFolderName}
                onChangeText={setNewFolderName}
                autoFocus
              />
            </View>
            <View style={styles.formButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCreateFolder(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleCreateFolder}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>Tạo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Create Note Form */}
      {showCreateNote && (
        <View style={styles.createFormContainer}>
          <View style={styles.createForm}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Tên note"
                placeholderTextColor="#999"
                value={newNoteName}
                onChangeText={setNewNoteName}
                autoFocus
              />
            </View>
            <View style={styles.formButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCreateNote(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleCreateNote}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>Tạo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TreeRenderer />
      </ScrollView>

      {/* FAB */}
      <FabMenu
        onNewFolder={() => setShowCreateFolder(true)}
        onNewNote={() => setShowCreateNote(true)}
      />

      <ContextMenu />
      <RenameModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa", borderRightWidth: 1, borderRightColor: "#e5e5e5" },
  header: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  title: { fontSize: 22, fontWeight: "700", color: "#1a1a1a", letterSpacing: -0.3 },
  subtitle: { marginTop: 2, fontSize: 14, color: "#8e8e93", fontWeight: "400" },
  breadcrumbWrapperContainer: { position: "relative", backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#e5e5e5" },
  breadcrumbWrapper: { maxHeight: 56 },
  breadcrumbContainer: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 4 },
  breadcrumbButton: { marginRight: 4 },
  breadcrumbChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(240,240,240,0.7)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    ...Platform.select({ android: { elevation: 1 } }),
  },
  breadcrumbSegment: { flexDirection: "row", alignItems: "center", gap: 4 },
  breadcrumbSeparator: { color: "#999", fontSize: 16, fontWeight: "300" },
  breadcrumbItem: { color: "#007AFF", fontWeight: "500", fontSize: 14, letterSpacing: -0.2 },
  scrollIndicator: {
    position: "absolute",
    right: 5,
    top: "60%",
    transform: [{ translateY: -18 }],
    backgroundColor: "rgba(128,128,128,0.9)",
    width: 26,
    height: 26,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  createFormContainer: { backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#e5e5e5" },
  createForm: { padding: 20, gap: 16 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#D1D1D6",
  },
  input: { flex: 1, paddingVertical: 10, fontSize: 16, fontWeight: "400", color: "#1C1C1E" },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 12 },
  cancelButton: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, backgroundColor: "#F2F2F7", alignItems: "center" },
  cancelButtonText: { color: "#007AFF", fontWeight: "500", fontSize: 15 },
  saveButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, backgroundColor: "#007AFF", alignItems: "center" },
  saveButtonText: { color: "#fff", fontWeight: "600", fontSize: 15 },
  content: { backgroundColor: "#fff", flex: 1 },
  scrollContent: { paddingBottom: 100 },
  fabContainer: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12, gap: 12, borderTopWidth: 1, borderTopColor: "#e5e5e5" },
  fabButton: { flex: 1, backgroundColor: "#007AFF", paddingVertical: 14, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  fabText: { color: "#fff", fontSize: 15, fontWeight: "600", letterSpacing: 0.3 },
  statsContainer: { backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#e5e5e5", paddingHorizontal: 20, paddingVertical: 8 },
  statsText: { fontSize: 14, color: "#666", fontWeight: "500" },

});
