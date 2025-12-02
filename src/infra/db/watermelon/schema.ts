import { appSchema, tableSchema } from "@nozbe/watermelondb";

export const schema = appSchema({
  version: 11,
  tables: [
    tableSchema({
      name: "tasks",
      columns: [
        { name: "title", type: "string", isOptional: false },
        { name: "description", type: "string" },
        { name: "status", type: "string" },
        { name: "priority", type: "string" },
        { name: "created_at", type: "number", isIndexed: true },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "task_events",
      columns: [
        { name: "task_id", type: "string", isIndexed: true },
        { name: "start_time", type: "number" },
        { name: "end_time", type: "number" },
        { name: "repeat_type", type: "string" },
        { name: "repeat_days", type: "string", isOptional: true },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "folders",
      columns: [
        { name: "title", type: "string", isOptional: false },
        {
          name: "folder_id",
          type: "string",
          isOptional: true,
          isIndexed: true,
        },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "notes",
      columns: [
        { name: "title", type: "string", isOptional: false },
        { name: "content", type: "string", isOptional: true },
        {
          name: "folder_id",
          type: "string",
          isOptional: true,
          isIndexed: true,
        },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "flashcard_decks",
      columns: [
        { name: "title", type: "string", isOptional: false },
        { name: "description", type: "string" },
        { name: "next_review", type: "number" },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "flashcards",
      columns: [
        { name: "deck_id", type: "string", isIndexed: true },
        { name: "front", type: "string" },
        { name: "back", type: "string" },

        { name: "difficulty", type: "number" },
        { name: "stability", type: "number" },
        { name: "retrievability", type: "number" },

        { name: "last_review", type: "number" },
        { name: "next_review", type: "number" },
        { name: "review_count", type: "number" },

        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "reviews",
      columns: [
        { name: "flashcard_id", type: "string", isIndexed: true },
        { name: "timestamp", type: "number", isIndexed: true },
        { name: "grade", type: "number" },
        { name: "interval", type: "number" },
        { name: "old_stability", type: "number" },
        { name: "new_stability", type: "number" },
        { name: "new_difficulty", type: "number" },
      ],
    }),
    tableSchema({
      name: "focus_sessions",
      columns: [
        { name: "mode", type: "string" },
        { name: "start_time", type: "number" },
        { name: "end_time", type: "number", isOptional: true },
        { name: "elapsed_ms", type: "number" },
        { name: "target_ms", type: "number", isOptional: true },
        { name: "auto_start", type: "boolean" },
        { name: "status", type: "string" },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "tags",
      columns: [
        { name: "title", type: "string", isOptional: false },
        { name: "color", type: "string", isOptional: true },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "task_tags",
      columns: [
        { name: "task_id", type: "string", isIndexed: true },
        { name: "tag_id", type: "string", isIndexed: true },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "deck_tags",
      columns: [
        { name: "deck_id", type: "string", isIndexed: true },
        { name: "tag_id", type: "string", isIndexed: true },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
    tableSchema({
      name: "focus_tags",
      columns: [
        { name: "focus_id", type: "string", isIndexed: true },
        { name: "tag_id", type: "string", isIndexed: true },
        { name: "updated_at", type: "number", isIndexed: true },
      ],
    }),
  ],
});
