import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';

import Dashboard from '../pages/Dashboard/Dashboard.page';
import Settings from '../pages/Setting/Settings.page';

import {
  DashboardStackParamList, SettingsStackParamList, RootTabParamList,
  FlashcardStackParamList, TaskStackParamList, NoteStackParamList, FocusStackParamList
} from './navigation.types';
import DeckList from '../pages/Flashcard/DeckList.page';
import TaskList from '../pages/Task/TaskList.page';
import TaskDetail from '../pages/Task/TaskDetail.page';
import Note from '../pages/Note/Note.page';
import Focus from '../pages/Focus/Focus.page';
import FocusList from '../pages/Focus/FocusList.page';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, View, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import COLORS from '../constants/colors.constant';
import { IconName } from '../assets/icons';
import Icon from '../components/common/Icon/Icon.component';
import FlashcardList from '@/pages/Flashcard/FlashcardList.page';
import AddFlashcard from '@/pages/Flashcard/AddFlashcard.page';
import EditFlashcard from '@/pages/Flashcard/EditFlashcard.page';
import UpdateFlashcard from '@/pages/Flashcard/UpdateFlashcard.page';
import LearnFlashcard from '@/pages/Flashcard/Learn.page';

import { navigationRef } from './navigationRef';

StatusBar.setBarStyle('dark-content');

const DashboardStack = createStackNavigator<DashboardStackParamList>();
const SettingsStack = createStackNavigator<SettingsStackParamList>();
const FlashcardStack = createStackNavigator<FlashcardStackParamList>();
const TaskStack = createStackNavigator<TaskStackParamList>();
const NoteStack = createStackNavigator<NoteStackParamList>();
const FocusStack = createStackNavigator<FocusStackParamList>();

function TaskStackScreen() {
  return (
    <TaskStack.Navigator screenOptions={
      {
        headerShown: false,
      }
    }>
      <TaskStack.Screen name="TaskList" component={TaskList} />
      <TaskStack.Screen name="TaskDetail" component={TaskDetail} />
    </TaskStack.Navigator>
  );
}

function DashboardStackScreen() {
  return <DashboardStack.Navigator>
    <DashboardStack.Screen name="Dashboard" component={Dashboard} />
  </DashboardStack.Navigator>
}

function SettingsStackScreen() {
  return (
    <SettingsStack.Navigator>
      <SettingsStack.Screen name="Settings" component={Settings} options={{ title: 'Settings' }} />
    </SettingsStack.Navigator>
  );
}

function FlashcardStackScreen() {
  return (
    <FlashcardStack.Navigator screenOptions={
      {
        headerShown: false,
      }
    }>
      <FlashcardStack.Screen name="Deck List" component={DeckList} />
      <FlashcardStack.Screen name="Flashcard List" component={FlashcardList} />
      <FlashcardStack.Screen name="Add Flashcard" component={AddFlashcard} />
      <FlashcardStack.Screen name="Update Flashcard" component={UpdateFlashcard} />
      <FlashcardStack.Screen name="Edit Flashcard" component={EditFlashcard} />
      <FlashcardStack.Screen name='Learn' component={LearnFlashcard} options={{
        ...TransitionPresets.SlideFromRightIOS
      }} />
    </FlashcardStack.Navigator>
  );
}

function NoteStackScreen() {
  return (
    <NoteStack.Navigator>
      <NoteStack.Screen name="Note" component={Note} />
    </NoteStack.Navigator>
  );
}

function FocusStackScreen() {
  return (
    <FocusStack.Navigator screenOptions={
      {
        headerShown: false,
      }
    }>
      <FocusStack.Screen name="Focus" component={Focus} />
      <FocusStack.Screen name="FocusList" component={FocusList} />
    </FocusStack.Navigator>
  );
}

// Tab Navigator
const Tab = createBottomTabNavigator<RootTabParamList>();

interface routeTabType {
  iconName: IconName;
  size?: number;
}

const routeTab: Record<string, routeTabType> = {
  DashboardStack: {
    iconName: "home",
  },
  TaskStack: {
    iconName: "task",
  },
  NoteStack: {
    iconName: "note",
  },
  FocusStack: {
    iconName: "timer",
  },
  FlashcardStack: {
    iconName: "flashcard",
    size: 32,
  },
  SettingsStack: {
    iconName: "setting",
    size: 20
  },
};

const DEFAULT_ICONNAME: IconName = "home";
const DEFAULT_SIZE = 28;


export default function AppNavigator() {
  return (
    <NavigationContainer ref={navigationRef}>
      <Tab.Navigator
        tabBar={(props) => <TabBar {...props}></TabBar>}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
        }}
      >
        {/* <Tab.Screen name="DashboardStack" component={DashboardStackScreen} options={{ title: 'Dashboard' }} /> */}
        <Tab.Screen name="TaskStack" component={TaskStackScreen} options={{ title: 'Task' }} />
        <Tab.Screen name="FlashcardStack" component={FlashcardStackScreen} options={{ title: 'Flashcard' }} />
        <Tab.Screen name="NoteStack" component={NoteStackScreen} options={{ title: 'Note' }} />
        <Tab.Screen name="FocusStack" component={FocusStackScreen} options={{ title: 'Focus' }} />
        {/* <Tab.Screen name="SettingsStack" component={SettingsStackScreen} options={{ title: 'Settings' }} /> */}
      </Tab.Navigator>
    </NavigationContainer>
  );
}

function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const focusedKey = state.routes[state.index].key;
  const focusedOpts = descriptors[focusedKey]?.options;

  // If screen require hide the tabbar (display: 'none')
  if (focusedOpts?.tabBarStyle && (focusedOpts.tabBarStyle as any).display === 'none') {
    return null;
  }
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 12,
        paddingBottom: Math.max(insets.bottom, 16),
        borderTopColor: COLORS.black200,
        borderTopWidth: 1,
        backgroundColor: COLORS.white900
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.name}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            onLongPress={onLongPress}
          >
            {
              <Icon
                name={
                  routeTab[route.name]?.iconName
                    ? routeTab[route.name].iconName
                    : DEFAULT_ICONNAME
                }
                size={
                  routeTab[route.name]?.size
                    ? routeTab[route.name].size
                    : DEFAULT_SIZE
                }
                color={isFocused ? COLORS.black500 : COLORS.black200}
              ></Icon>
            }
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
