import Icon from "@/components/common/Icon/Icon.component";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { showFabMenu } from "@/redux/selectors/folderNoteUI.selector";
import { handleActiveFabMenu } from "@/redux/slices/folderNoteUI.slice";
import { FabMenuProps } from "@/types/Note/FabMenu.props";
import React, { useState, useRef, useEffect } from "react";
import {
    View,
    StyleSheet,
    Text,
    Platform,
    Animated,
    TouchableOpacity,
} from "react-native";

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function FabMenu({ onNewFolder, onNewNote }: FabMenuProps) {

    const open = useAppSelector(showFabMenu);
    const dispatch = useAppDispatch();
    const folderAnim = useRef(new Animated.Value(0)).current;
    const noteAnim = useRef(new Animated.Value(0)).current;
    const folderScale = useRef(new Animated.Value(0)).current;
    const noteScale = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (open) {
            Animated.parallel([
                Animated.timing(folderAnim, {
                    toValue: 1,
                    duration: 0,
                    useNativeDriver: true,
                }),
                Animated.timing(noteAnim, {
                    toValue: 1,
                    duration: 0,
                    useNativeDriver: true,
                }),
                Animated.timing(folderScale, {
                    toValue: 1,
                    duration: 0,
                    useNativeDriver: true,
                }),
                Animated.timing(noteScale, {
                    toValue: 1,
                    duration: 0,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(folderAnim, {
                    toValue: 0,
                    duration: 0,
                    useNativeDriver: true,
                }),
                Animated.timing(noteAnim, {
                    toValue: 0,
                    duration: 0,
                    useNativeDriver: true,
                }),
                Animated.timing(folderScale, {
                    toValue: 0,
                    duration: 0,
                    useNativeDriver: true,
                }),
                Animated.timing(noteScale, {
                    toValue: 0,
                    duration: 0,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, []);
    const toggleMenu = () => {
        if (open) {
            Animated.parallel([
                Animated.timing(folderAnim, {
                    toValue: 0,
                    duration: 500,
                    useNativeDriver: true,
                }),
                Animated.timing(noteAnim, {
                    toValue: 0,
                    duration: 500,
                    useNativeDriver: true,
                }),
                Animated.timing(folderScale, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(noteScale, {
                    toValue: 0,
                    duration: 200,
                    delay: 50,
                    useNativeDriver: true,
                }),
            ]).start(() => dispatch((handleActiveFabMenu())));
        } else {
            dispatch(handleActiveFabMenu())
            Animated.parallel([
                Animated.timing(folderAnim, {
                    toValue: 1,
                    duration: 500,
                    delay: 50,
                    useNativeDriver: true,
                }),
                Animated.timing(noteAnim, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }),
                Animated.timing(folderScale, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.timing(noteScale, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    };

    return (
        <View style={styles.wrap}>

            <View style={styles.container}>
                {/* Folder */}
                <AnimatedTouchable
                    activeOpacity={0.8}
                    style={[
                        styles.actionButton,
                        {
                            position: "absolute",
                            bottom: 10,
                            right: 5,
                            transform: [
                                {
                                    translateX: folderAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [20, -210],
                                    }),
                                },
                                { scale: folderScale },
                            ],
                        },
                    ]}
                    onPress={() => {
                        toggleMenu();
                        onNewFolder();
                    }}
                    disabled={!open}
                >
                    <Icon name="folder" size={18} color="#007AFF" />
                    <Text style={styles.actionText}>Folder</Text>
                </AnimatedTouchable>

                <AnimatedTouchable
                    activeOpacity={0.8}
                    style={[
                        styles.actionButton,
                        {
                            position: "absolute",
                            bottom: 10,
                            right: 5,
                            transform: [
                                {
                                    translateX: noteAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, -65],
                                    }),
                                },
                                { scale: noteScale },
                            ],
                        },
                    ]}
                    onPress={() => {
                        toggleMenu();
                        onNewNote();
                    }}
                    disabled={!open}
                >
                    <Icon name="noteFile" size={18} color="#007AFF" />
                    <Text style={styles.actionText}>Note</Text>
                </AnimatedTouchable>

                {/* FAB */}
                <TouchableOpacity style={styles.fab} activeOpacity={0.8} onPress={toggleMenu}>
                    <Icon name={open ? "close" : "add"} size={22} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        backgroundColor: 'white',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 85,
        elevation: 32, borderTopWidth: 1,
        borderTopColor: '#ddd',

    },

    container: {
        position: "absolute",
        bottom: 16,
        right: 16,
    },
    fab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#007AFF",
        justifyContent: "center",
        alignItems: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOpacity: 0.2,
                shadowOffset: { width: 0, height: 4 },
                shadowRadius: 6,
            },
            android: { elevation: 6 },
        }),
    },
    actionButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
        minWidth: 125,
        justifyContent: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOpacity: 0.1,
                shadowOffset: { width: 0, height: 2 },
                shadowRadius: 4,
            },
            android: { elevation: 3 },
        }),
    },
    actionText: {
        marginLeft: 6,
        color: "#007AFF",
        fontWeight: "500",
    },

    topShadow: {
        position: "absolute",
        top: -6, // đặt ngay trên wrap
        left: 0,
        right: 0,
        height: 12,
    },
});
