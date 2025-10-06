import { INoteRepository } from "@/domain/ports/Note.repository.interface";
import { Note } from "@/domain/entities/Note.entity";
import { wmelonDb } from "./database";
import NoteModel from "./models/Note.model";
import { Q } from "@nozbe/watermelondb";

export class NoteRepository implements INoteRepository {
  private collection = wmelonDb.get<NoteModel>("notes");

  observeAll() {
    return this.collection.query().observe();
  }

  async list(): Promise<Note[]> {
    const notes = await this.collection.query().fetch();
    return notes.map((note) => ({
      id: note.id,
      title: note.title,
      content: note.content,
      folder_id: note.folder_id,
      updatedAt: note.updatedAt,
    }));
  }

  async create(input: Omit<Note, "id">): Promise<string> {
    const note = await wmelonDb.write(async () => {
      return await this.collection.create((note) => {
        note.title = input.title;
        note.content = input.content;
        note.folder_id = input.folder_id;
        note.updatedAt = Date.now();
      });
    });
    return note.id;
  }

  async update(id: string, input: Partial<Omit<Note, "id">>): Promise<void> {
    await wmelonDb.write(async () => {
      const note = await this.collection.find(id);
      await note.update((note) => {
        if (input.title !== undefined) note.title = input.title;
        if (input.content !== undefined) note.content = input.content;
        if (input.folder_id !== undefined) note.folder_id = input.folder_id;
        note.updatedAt = Date.now();
      });
    });
  }

  async delete(id: string): Promise<void> {
    await wmelonDb.write(async () => {
      const note = await this.collection.find(id);
      await note.destroyPermanently();
    });
  }

  async getById(id: string): Promise<Note | null> {
    try {
      const note = await this.collection.find(id);
      return {
        id: note.id,
        title: note.title,
        content: note.content,
        folder_id: note.folder_id,
        updatedAt: note.updatedAt,
      };
    } catch {
      return null;
    }
  }

  async getByFolderId(folderId?: string): Promise<Note[]> {
    const query = folderId
      ? this.collection.query(Q.where("folder_id", folderId))
      : this.collection.query(Q.where("folder_id", Q.eq(null)));

    const notes = await query.fetch();
    return notes.map((note) => ({
      id: note.id,
      title: note.title,
      content: note.content,
      folder_id: note.folder_id,
      updatedAt: note.updatedAt,
    }));
  }
  async findByTitle(title: string): Promise<Note[]> {
    const notes = await this.collection.query().fetch();
    const lower = title.toLowerCase();

    const filtered = notes.filter((note) =>
      (note.title?.toLowerCase() || "").includes(lower)
    );

    return filtered.map((note) => ({
      id: note.id,
      title: note.title,
      content: note.content,
      folder_id: note.folder_id,
      updatedAt: note.updatedAt,
    }));
  }
}
