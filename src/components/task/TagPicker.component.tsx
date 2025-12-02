import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Alert, Modal, ScrollView } from 'react-native';
import COLORS from '@/constants/colors.constant';
import { container } from '@/depend_inject/container';
import { Tag } from '@/domain/entities/Tag.entity';
import ColorPicker from 'react-native-wheel-color-picker';

export type TagPickerProps = {
    selected: string[];
    onChange: (ids: string[]) => void;
    title?: string;
};

export function TagPicker({ selected, onChange, title = 'Tags' }: TagPickerProps) {
    const [tags, setTags] = useState<Tag[]>([]);
    const [showSelectModal, setShowSelectModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTagTitle, setNewTagTitle] = useState('');
    const [newTagColor, setNewTagColor] = useState<string | undefined>(undefined);
    const [isCreating, setIsCreating] = useState(false);
    const [draftSelected, setDraftSelected] = useState<string[]>(selected || []);
    // Edit modal state
    const [showEditModal, setShowEditModal] = useState(false);
    const [editTagId, setEditTagId] = useState<string | null>(null);
    const [editTagTitle, setEditTagTitle] = useState('');
    const [editTagColor, setEditTagColor] = useState<string | undefined>(undefined);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        let unsub: any;
        const repo = container.tagRepo;
        const obs = repo.observeAll?.();
        if (obs?.subscribe) {
            unsub = obs.subscribe((models: any[]) => {
                const list = models.map((m: any) => ({ id: m.id, title: m.title, color: (m as any).color, updatedAt: m.updatedAt })) as Tag[];
                setTags(list);
            });
        } else {
            repo.list().then(setTags).catch(() => setTags([]));
        }
        return () => unsub?.unsubscribe?.();
    }, []);

    useEffect(() => {
        // keep draftSelected in sync when external selected changes
        setDraftSelected(selected || []);
    }, [selected]);

    const selectedSet = useMemo(() => new Set(selected), [selected]);
    const draftSet = useMemo(() => new Set(draftSelected), [draftSelected]);

    const toggleDraft = (id: string) => {
        const next = new Set(draftSet);
        if (next.has(id)) next.delete(id); else next.add(id);
        setDraftSelected(Array.from(next));
    };

    const openSelectModal = () => {
        setDraftSelected(selected || []);
        setShowSelectModal(true);
    };

    const handleSaveSelection = () => {
        onChange([...draftSelected]);
        setShowSelectModal(false);
    };

    const handleCreateTag = async () => {
        const trimmedTitle = newTagTitle.trim();
        if (!trimmedTitle) {
            Alert.alert('Error', 'Please enter a tag name');
            return;
        }
        const existingTag = tags.find(tag => tag.title.toLowerCase() === trimmedTitle.toLowerCase());
        if (existingTag) {
            Alert.alert('Error', 'A tag with this name already exists');
            return;
        }

        setIsCreating(true);
        try {
            const colorToUse = newTagColor || `#${Math.floor(Math.random() * 16777215).toString(16)}`;
            const created = await container.tagRepo.create({
                title: trimmedTitle,
                color: colorToUse,
            });
            const next = new Set(draftSelected);
            next.add(created.tagId);
            setDraftSelected(Array.from(next));
            setNewTagTitle('');
            setNewTagColor(undefined);
            setShowCreateModal(false);
        } catch (error) {
            Alert.alert('Error', 'Failed to create tag');
            console.error('Failed to create tag:', error);
        } finally {
            setIsCreating(false);
        }
    };

    const openEditTagModal = (tag: Tag) => {
        setEditTagId(tag.id);
        setEditTagTitle(tag.title);
        setEditTagColor(tag.color);
        setShowEditModal(true);
    };

    const handleUpdateTag = async () => {
        const id = editTagId;
        if (!id) return;
        const trimmedTitle = editTagTitle.trim();
        if (!trimmedTitle) {
            Alert.alert('Error', 'Please enter a tag name');
            return;
        }
        // Prevent duplicate titles except for the same tag
        const dup = tags.find(t => t.title.toLowerCase() === trimmedTitle.toLowerCase() && t.id !== id);
        if (dup) {
            Alert.alert('Error', 'A tag with this name already exists');
            return;
        }

        setIsUpdating(true);
        try {
            await container.tagRepo.update(id, { title: trimmedTitle, color: editTagColor });
            setShowEditModal(false);
            setEditTagId(null);
            setEditTagTitle('');
            setEditTagColor(undefined);
        } catch (error) {
            Alert.alert('Error', 'Failed to update tag');
            console.error('Failed to update tag:', error);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleCancelEdit = () => {
        setShowEditModal(false);
        setEditTagId(null);
        setEditTagTitle('');
        setEditTagColor(undefined);
    };

    const handleDeleteTag = async () => {
        const id = editTagId;
        if (!id) return;
        Alert.alert(
            'Delete Tag',
            'Deleting this tag will remove all relationships between the tag and related tasks. Are you sure?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await container.tagRepo.delete(id);
                            // remove from current draft selection if present
                            setDraftSelected(prev => prev.filter(tid => tid !== id));
                            handleCancelEdit();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete tag');
                            console.error('Failed to delete tag:', error);
                        }
                    }
                }
            ]
        );
    };

    const selectedTags = useMemo(() => tags.filter(t => selectedSet.has(t.id)), [tags, selectedSet]);

    return (
        <View style={{ gap: 8, width: '100%' }}>
            <View style={styles.headerRow}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <TouchableOpacity style={styles.manageButton} onPress={openSelectModal}>
                    <Text style={styles.manageButtonText}>Manage</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.chipRow}>
                {selectedTags.map(tag => (
                    <TouchableOpacity key={tag.id} style={[styles.chip, styles.chipActive, tag.color ? { borderColor: tag.color, backgroundColor: `${tag.color}22` } : {}]} onPress={openSelectModal}>
                        <View style={[styles.colorDot, { backgroundColor: tag.color || COLORS.black300 }]} />
                        <Text style={[styles.chipText, styles.chipTextActive]}>{tag.title}</Text>
                    </TouchableOpacity>
                ))}
                {selectedTags.length === 0 && (
                    <Text style={{ color: COLORS.black300 }}>No tags selected</Text>
                )}
            </View>

            {/* Select Tags Modal */}
            <Modal
                visible={showSelectModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowSelectModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeaderRow}>
                            <Text style={styles.modalTitle}>Select Tags</Text>
                            <TouchableOpacity style={styles.addSmallButton} onPress={() => setShowCreateModal(true)}>
                                <Text style={styles.addSmallButtonText}>+ Add</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView contentContainerStyle={styles.modalChipContainer}>
                            {tags.map(tag => {
                                const isActive = new Set(draftSelected).has(tag.id);
                                const colorStyle = tag.color ? { borderColor: tag.color, backgroundColor: isActive ? `${tag.color}22` : COLORS.white900 } : {};
                                return (
                                    <TouchableOpacity
                                        key={tag.id}
                                        style={[styles.chip, isActive && styles.chipActive, colorStyle]}
                                        onPress={() => {
                                            const next = new Set(draftSelected);
                                            if (next.has(tag.id)) next.delete(tag.id); else next.add(tag.id);
                                            setDraftSelected(Array.from(next));
                                        }}
                                        onLongPress={() => openEditTagModal(tag)}
                                    >
                                        <View style={[styles.colorDot, { backgroundColor: tag.color || COLORS.black300 }]} />
                                        <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{tag.title}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                            {tags.length === 0 && (
                                <Text style={{ color: COLORS.black300 }}>No tags yet. Tap "+ Add" to create.</Text>
                            )}
                        </ScrollView>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setShowSelectModal(false)}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.createButton]} onPress={handleSaveSelection}>
                                <Text style={styles.createButtonText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Create Tag Modal */}
            <Modal
                visible={showCreateModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => { setShowCreateModal(false); setNewTagTitle(''); setNewTagColor(undefined); }}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Create New Tag</Text>

                        <TextInput
                            style={styles.modalInput}
                            placeholder="Enter tag name..."
                            value={newTagTitle}
                            onChangeText={setNewTagTitle}
                            onSubmitEditing={handleCreateTag}
                            returnKeyType="done"
                            editable={!isCreating}
                            autoFocus={true}
                        />

                        <View style={styles.colorWheelContainer}>
                            <ColorPicker
                                color={newTagColor || '#ff0000'}
                                onColorChange={(c: string) => setNewTagColor(c)}
                                onColorChangeComplete={(c: string) => setNewTagColor(c)}
                                thumbSize={24}
                                sliderSize={18}
                                gapSize={8}
                                noSnap={true}
                                row={false}
                                swatches={false}
                                useNativeLayout={true}
                            />
                            <View style={styles.selectedColorPreview}>
                                <View style={[styles.colorDot, { backgroundColor: newTagColor || '#ff0000' }]} />
                                <Text style={styles.selectedColorText}>{(newTagColor || '#ff0000').toUpperCase()}</Text>
                            </View>
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => { setShowCreateModal(false); setNewTagTitle(''); setNewTagColor(undefined); }}
                                disabled={isCreating}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.createButton, isCreating && styles.createButtonDisabled]}
                                onPress={handleCreateTag}
                                disabled={isCreating}
                            >
                                <Text style={[styles.createButtonText, isCreating && styles.createButtonTextDisabled]}>
                                    {isCreating ? 'Creating...' : 'Create'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Edit Tag Modal */}
            <Modal
                visible={showEditModal}
                transparent={true}
                animationType="fade"
                onRequestClose={handleCancelEdit}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Edit Tag</Text>

                        <TextInput
                            style={styles.modalInput}
                            placeholder="Enter tag name..."
                            value={editTagTitle}
                            onChangeText={setEditTagTitle}
                            onSubmitEditing={handleUpdateTag}
                            returnKeyType="done"
                            editable={!isUpdating}
                            autoFocus={true}
                        />


                        {/* Color palette for edit */}
                        <View style={styles.colorWheelContainer}>
                            <ColorPicker
                                color={editTagColor || '#ff0000'}
                                onColorChange={(c: string) => setEditTagColor(c)}
                                onColorChangeComplete={(c: string) => setEditTagColor(c)}
                                thumbSize={24}
                                sliderSize={18}
                                gapSize={8}
                                noSnap={true}
                                row={false}
                                swatches={false}
                                useNativeLayout={true}
                            />
                            <View style={styles.selectedColorPreview}>
                                <View style={[styles.colorDot, { backgroundColor: editTagColor || '#ff0000' }]} />
                                <Text style={styles.selectedColorText}>{(editTagColor || '#ff0000').toUpperCase()}</Text>
                            </View>
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={handleCancelEdit}
                                disabled={isUpdating}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.deleteButton]}
                                onPress={handleDeleteTag}
                                disabled={isUpdating}
                            >
                                <Text style={styles.deleteButtonText}>Delete</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.createButton, isUpdating && styles.createButtonDisabled]}
                                onPress={handleUpdateTag}
                                disabled={isUpdating}
                            >
                                <Text style={[styles.createButtonText, isUpdating && styles.createButtonTextDisabled]}>
                                    {isUpdating ? 'Saving...' : 'Save'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: { fontSize: 14, fontWeight: '600', color: COLORS.black700 },
    manageButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: COLORS.red500,
        borderRadius: 16,
    },
    manageButtonText: {
        color: COLORS.white900,
        fontSize: 12,
        fontWeight: '600',
    },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 16,
        backgroundColor: COLORS.white900,
    },
    chipActive: { borderColor: COLORS.red500, backgroundColor: '#ffecec' },
    chipText: { color: COLORS.black700, fontSize: 14 },
    chipTextActive: { color: COLORS.red500, fontWeight: '600' },
    colorDot: { width: 10, height: 10, borderRadius: 5 },

    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: COLORS.white900,
        borderRadius: 12,
        padding: 20,
        width: '100%',
        maxWidth: 340,
    },
    modalHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.black700,
    },
    addSmallButton: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: COLORS.red500,
        borderRadius: 12,
    },
    addSmallButtonText: {
        color: COLORS.white900,
        fontSize: 12,
        fontWeight: '600',
    },
    modalChipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingVertical: 8,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 16,
        marginVertical: 16,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#f5f5f5',
    },
    cancelButtonText: {
        color: COLORS.black700,
        fontSize: 16,
        fontWeight: '500',
    },
    createButton: {
        backgroundColor: COLORS.green500,
    },
    createButtonDisabled: {
        backgroundColor: COLORS.black300,
    },
    createButtonText: {
        color: COLORS.white900,
        fontSize: 16,
        fontWeight: '600',
    },
    createButtonTextDisabled: {
        color: COLORS.black500,
    },
    colorRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 12,
    },
    colorCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#fff',
    },
    colorCircleSelected: {
        borderColor: COLORS.black700,
        borderWidth: 2,
    },
    colorWheelContainer: {
        marginBottom: 12,
        gap: 12,
        height: 300,
    },
    colorWheelCard: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#eee',
        padding: 8,
        backgroundColor: COLORS.white900,
    },
    colorWheel: {
        height: 220,
        width: '100%',
    },
    selectedColorPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    selectedColorText: {
        fontSize: 12,
        color: COLORS.black500,
    },
    deleteButton: {
        backgroundColor: COLORS.red500,
    },
    deleteButtonText: {
        color: COLORS.white900,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default TagPicker;