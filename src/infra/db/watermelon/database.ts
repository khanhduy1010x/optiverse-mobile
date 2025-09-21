import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import TaskModel, { TaskEventModel } from './models/Task.model';
import { schema } from './schema';

const adapter = new SQLiteAdapter({ schema, jsi: true });
export const wmelonDb = new Database({ adapter, modelClasses: [TaskModel, TaskEventModel] });