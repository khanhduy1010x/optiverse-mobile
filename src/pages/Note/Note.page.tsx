import React from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import Sidebar from './Sidebar.screen';
import Editor from './Editor.screen';
import { useNotePage } from '@/hooks/useNotePage';
import Icon from '@/components/common/Icon/Icon.component';

const { width } = Dimensions.get('window');
const SIDEBAR_WIDTH = width * 0.7;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Note() {
  const { selectedNote, isOpen, handleSelectNote, handleNoteUpdate, toggleSidebar } = useNotePage();

  const handleToggleSidebar = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    toggleSidebar();
  };

  return (
    <View style={styles.container}>
      {/* Editor */}
      <View style={styles.editor}>
        <Editor selectedNote={selectedNote} onNoteUpdate={handleNoteUpdate} />
      </View>

      {isOpen && (
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleToggleSidebar} />
      )}

      {/* Sidebar */}
      {isOpen && (
        <View style={[styles.sidebar, { width: SIDEBAR_WIDTH }]}>
          <Sidebar onSelectNote={handleSelectNote} selectedNoteId={selectedNote?.id} />
        </View>
      )}

      {/* Toggle Button */}
      <TouchableOpacity
        style={[styles.toggleButton, { left: isOpen ? SIDEBAR_WIDTH : 0 }]}
        onPress={handleToggleSidebar}
      >
        {isOpen ? (
          <Icon
            name="chevron"
            size={16}
            color={'#000000'}
            style={{ transform: [{ rotate: '180deg' }] }}
          />
        ) : (
          <Icon name="chevron" size={16} color={'#000000'} />
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  editor: {
    flex: 1,
    backgroundColor: '#fff',
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#f5f5f5',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    zIndex: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 15,
  },
  toggleButton: {
    position: 'absolute',
    top: 15,
    width: 30,
    height: 40,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
    zIndex: 25,
  },
});
