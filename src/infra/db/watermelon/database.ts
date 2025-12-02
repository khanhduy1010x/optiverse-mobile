import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import TaskModel, { TaskEventModel } from './models/Task.model';
import FolderModel from './models/Folder.model';
import NoteModel from './models/Note.model';
import { schema } from './schema';
import { FlashcardDeckModel, FlashcardModel, ReviewModel } from './models/Flashcard.model';
import FocusSessionModel from './models/Focus.model';
import TagModel from './models/Tag.model';
import TaskTagModel from './models/TaskTag.model';
import DeckTagModel from './models/DeckTag.model';
import FocusTagModel from './models/FocusTag.model';

const adapter = new SQLiteAdapter({ schema, jsi: true });
export const wmelonDb = new Database({ adapter, modelClasses: [TaskModel, TaskEventModel, FlashcardDeckModel, FlashcardModel, ReviewModel, FolderModel, NoteModel, FocusSessionModel, TagModel, TaskTagModel, DeckTagModel, FocusTagModel] });
