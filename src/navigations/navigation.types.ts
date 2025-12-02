export type DashboardStackParamList = {
    Dashboard: undefined;
    Settings: { id?: number } | undefined;
};

export type SettingsStackParamList = {
    Settings: undefined;
};

export type FlashcardStackParamList = {
    "Deck List": undefined;
    "Flashcard List": undefined;
    "Add Flashcard": undefined;
    "Update Flashcard": undefined;
    "Edit Flashcard": undefined;
    "Learn": undefined
};

export type TaskStackParamList = {
    TaskList: undefined;
    TaskDetail: undefined;
};

export type NoteStackParamList = {
    Note: undefined;
};

export type FocusStackParamList = {
    Focus: undefined;
    FocusList: undefined;
};

export type RootTabParamList = {
    DashboardStack: undefined;
    FlashcardStack: undefined;
    TaskStack: undefined;
    NoteStack: undefined;
    FocusStack: undefined;
    SettingsStack: undefined;
};