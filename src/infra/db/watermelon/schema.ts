import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 2,
  tables: [
    tableSchema({
      name: 'tasks',
      columns: [
        { name: 'title', type: 'string', isOptional: false },
        { name: 'description', type: 'string'},
        { name: 'status', type: 'string' },
        { name: 'priority', type: 'string'},
        { name: 'updated_at', type: 'number', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'task_events',
      columns: [
        { name: 'task_id', type: 'string', isIndexed: true},
        { name: 'start_time', type: 'number'},
        { name: 'end_time', type: 'number'},
        { name: 'repeat_type', type: 'string'},
        { name: 'repeat_days', type: 'string', isOptional: true},
        { name: 'updated_at', type: 'number', isIndexed: true },
      ]
    }),
    tableSchema({
      name: 'folders',
      columns: [
        { name: 'title', type: 'string', isOptional: false },
        { name: 'folder_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'updated_at', type: 'number', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'notes',
      columns: [
        { name: 'title', type: 'string', isOptional: false },
        { name: 'content', type: 'string', isOptional: true },
        { name: 'folder_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'updated_at', type: 'number', isIndexed: true },
      ],
    })
  ],
});