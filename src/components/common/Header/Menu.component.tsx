import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Animated } from 'react-native';
import Icon from '../Icon/Icon.component';
import COLORS from '@/constants/colors.constant';

interface MenuItem {
    label: string;
    onPress: () => void;
}

export interface MenuProps {
    items: MenuItem[];
}

export const Menu: React.FC<MenuProps> = ({ items }) => {
    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const [animationValue] = useState(new Animated.Value(0));

    const toggleMenu = () => {
        Animated.timing(animationValue, {
            toValue: isMenuVisible ? 0 : 1,
            duration: 300,
            useNativeDriver: false,
        }).start();

        setIsMenuVisible(!isMenuVisible);
    };

    const menuHeight = animationValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, items.length * 50],
    });

    const menuWidth = animationValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 100],
    });

    const menuPadding = animationValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 12],
    });

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.iconContainer} onPress={toggleMenu}>
                <Icon name="moreVert" />
            </TouchableOpacity>

            <Animated.View style={[styles.menu,
            {
                height: menuHeight,
                width: menuWidth,
                borderWidth: isMenuVisible ? 2 : 0,
            }
            ]}>
                {items.map((item, index) => (
                    <TouchableOpacity key={index} style={styles.menuItem} onPress={item.onPress}>
                        <Text style={styles.menuItemText}>{item.label}</Text>
                    </TouchableOpacity>
                ))}
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        alignItems: 'center',
    },
    iconContainer: {
    },
    menu: {
        position: 'absolute',
        top: 30, // Menu sẽ xổ ra phía dưới icon
        right: -2,
        borderColor: COLORS.black500,
        backgroundColor: COLORS.white900,
        zIndex: 5,
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 4,
    },
    menuItem: {
        width: '100%',
        paddingVertical: 12
    },
    menuItemText: {
        fontSize: 16,
        color: COLORS.black500,
        textAlign: 'center'
    },
});


