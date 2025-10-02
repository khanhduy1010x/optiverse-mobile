import { FolderNode } from "@/domain/entities/Folder.entity";
import { Note } from "@/domain/entities/Note.entity";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
  getFolderTree,
  getRootNote,
} from "@/redux/selectors/folderNoteUI.selector";
import { loadFolderTreeThunk } from "@/redux/slices/folderNoteUI.slice";
import { useEffect } from "react";

interface TreeNodeData {
  key: string;
  item: FolderNode | Note;
  type: "folder" | "note";
  level: number;
  isLast: boolean;
  parentLines: boolean[];
  isExpanded?: boolean;
  isSelected: boolean;
  isEditing: boolean;
  hasChildren?: boolean;
}

export interface UseTreeRendererProps {
  folderTree: FolderNode[];
  expandedFolders: Set<string>;
  selectedNoteId?: string;
  selectedFolderId?: string;
  lastSelectedType: "note" | "folder" | null;
  onSelectNote: (note: Note) => void;
  onSelectFolder: (folderId: string) => void;
  onToggleFolder: (folderId: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onRenameFolder: (folderId: string, newName: string) => void;
  onRenameNote: (noteId: string, newName: string) => void;
  onLongPressFolder: (folder: FolderNode) => void;
  onLongPressNote: (note: Note) => void;
  editingItemId: string | null;
  editingItemType: "note" | "folder" | null;
  onCancelEdit: () => void;
}

export const useTreeRenderer = ({
  expandedFolders,
  selectedNoteId,
  selectedFolderId,
  lastSelectedType,
  onSelectNote,
  onSelectFolder,
  onToggleFolder,
  onRenameFolder,
  onRenameNote,
  onLongPressFolder,
  onLongPressNote,
  editingItemId,
  editingItemType,
  onCancelEdit,
}: UseTreeRendererProps) => {
  const dispatch = useAppDispatch();
  const folderTree = useAppSelector(getFolderTree);
  const rootNotes: Note[] = useAppSelector(getRootNote);
  useEffect(() => {
    dispatch(loadFolderTreeThunk());
  }, [dispatch]);

  const buildTreeNodeData = (
    node: FolderNode,
    level: number,
    isLast: boolean,
    parentLines: boolean[] = []
  ): TreeNodeData[] => {
    const items: TreeNodeData[] = [];
    const isExpanded = expandedFolders.has(node.id);
    const hasChildren = node.children.length > 0 || node.notes.length > 0;

    items.push({
      key: `folder-${node.id}`,
      item: node,
      type: "folder",
      level,
      isLast,
      parentLines,
      isExpanded,
      isSelected: lastSelectedType === "folder" && selectedFolderId === node.id,
      isEditing: editingItemId === node.id && editingItemType === "folder",
      hasChildren,
    });

    if (isExpanded) {
      const allChildren = [
        ...node.children.map((child) => ({ type: "folder", item: child })),
        ...node.notes.map((note) => ({ type: "note", item: note })),
      ];

      allChildren.forEach((child, index) => {
        const isLastChild = index === allChildren.length - 1;
        const nextParentLines =
          level === 0 ? parentLines : [...parentLines, !isLast];

        if (child.type === "folder") {
          items.push(
            ...buildTreeNodeData(
              child.item as FolderNode,
              level + 1,
              isLastChild,
              nextParentLines
            )
          );
        } else {
          const note = child.item as Note;
          items.push({
            key: `note-${note.id}`,
            item: note,
            type: "note",
            level: level + 1,
            isLast: isLastChild,
            parentLines: nextParentLines,
            isSelected:
              lastSelectedType === "note" && selectedNoteId === note.id,
            isEditing: editingItemId === note.id && editingItemType === "note",
          });
        }
      });
    }

    return items;
  };

  const buildRootItemsData = (): TreeNodeData[] => {
    const items: TreeNodeData[] = [];
    if (!folderTree) return [];
    folderTree.forEach((folder, index) => {
      const isLast = index === folderTree.length - 1 && rootNotes.length === 0;
      items.push(...buildTreeNodeData(folder, 0, isLast, []));
    });

    rootNotes.forEach((note, index) => {
      const isLast = index === rootNotes.length - 1;
      items.push({
        key: `root-note-${note.id}`,
        item: note,
        type: "note",
        level: 0,
        isLast,
        parentLines: [],
        isSelected: lastSelectedType === "note" && selectedNoteId === note.id,
        isEditing: editingItemId === note.id && editingItemType === "note",
      });
    });

    return items;
  };

  const getHandlers = () => ({
    onSelectNote,
    onSelectFolder,
    onToggleFolder,
    onLongPressFolder,
    onLongPressNote,
    onRenameFolder,
    onRenameNote,
    onCancelEdit,
  });

  return {
    treeData: buildRootItemsData(),
    handlers: getHandlers(),
  };
};
