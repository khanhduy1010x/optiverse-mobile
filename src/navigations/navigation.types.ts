export type DashboardStackParamList = {
    Dashboard: undefined;
    Settings: { id?: number } | undefined;
};

export type SettingsStackParamList = {
    Settings: undefined;
};

export type FlashcardStackParamList = {
    Flashcard: undefined;  
};

export type TaskStackParamList = {
    TaskList: undefined;
};

export type NoteStackParamList = {
    Note: undefined;
};

export type FocusStackParamList = {
    Focus: undefined;
};

export type RootTabParamList = {
    DashboardStack: undefined;
    FlashcardStack: undefined;
    TaskStack: undefined;
    NoteStack: undefined;
    FocusStack: undefined;
    SettingsStack: undefined;
};