import { Q } from '@nozbe/watermelondb';
import { v4 as uuidv4 } from 'uuid';
import { wmelonDb } from './database';
import TagModel from './models/Tag.model';
import TaskTagModel from './models/TaskTag.model';
import DeckTagModel from './models/DeckTag.model';
import FocusTagModel from './models/FocusTag.model';
import { ITagRepository } from '@/domain/ports/Tag.repository.interface';
import { Tag, TagInput } from '@/domain/entities/Tag.entity';

export class TagRepository implements ITagRepository {
  private col = wmelonDb.get<TagModel>('tags');
  private pivotCol = wmelonDb.get<TaskTagModel>('task_tags');
  private deckPivotCol = wmelonDb.get<DeckTagModel>('deck_tags');
  private focusPivotCol = wmelonDb.get<FocusTagModel>('focus_tags');

  observeAll() {
    return this.col.query(Q.sortBy('updated_at', Q.desc)).observeWithColumns(['updated_at']);
  }

  async list(): Promise<Tag[]> {
    const rows = await this.col.query(Q.sortBy('updated_at', Q.desc)).fetch();
    return rows.map((m) => ({
      id: m.id,
      title: m.title,
      color: (m as any).color,
      updatedAt: m.updatedAt,
    }));
  }

  async get(id: string): Promise<Tag> {
    const rec = await this.col.find(id);
    return {
      id: rec.id,
      title: rec.title,
      color: (rec as any).color,
      updatedAt: rec.updatedAt,
    };
  }

  async create(input: TagInput): Promise<{ tagId: string }> {
    const tagId = uuidv4();
    const now = Date.now();
    const tagRec = this.col.prepareCreate((rec: TagModel) => {
      (rec as any)._raw.id = tagId;
      rec.title = input.title;
      if (input.color !== undefined) {
        (rec as any).color = input.color;
      }
      rec.updatedAt = now;
    });

    await wmelonDb.write(async () => {
      await wmelonDb.batch(tagRec);
    });

    return { tagId };
  }

  async update(id: string, input: TagInput): Promise<{ tagId: string }> {
    const now = Date.now();

    // Step 1: Clean up any pending changes on the tag
    await wmelonDb.write(async () => {
      const rec = await this.col.find(id);
      const status = ((rec as any)?._raw?._status ?? 'synced') as string;
      
      if (status !== 'synced' && (rec as any).markAsSynced) {
        await (rec as any).markAsSynced();
      }
    });

    // Step 2: Fetch the tag again after syncing to get clean reference
    const rec = await this.col.find(id);
    const patch = rec.prepareUpdate((r: TagModel) => {
      if (input.title !== undefined) {
        r.title = input.title;
      }
      if (input.color !== undefined) {
        (r as any).color = input.color;
      }
      r.updatedAt = now;
    });

    await wmelonDb.write(async () => {
      await wmelonDb.batch(patch);
    });

    return { tagId: id };
  }

  async delete(id: string): Promise<void> {
    const tag = await this.col.find(id);
    const taskPivots = await this.pivotCol.query(Q.where('tag_id', id)).fetch();
    const deckPivots = await this.deckPivotCol.query(Q.where('tag_id', id)).fetch();
    const focusPivots = await this.focusPivotCol.query(Q.where('tag_id', id)).fetch();

    const getStatus = (m: any) => (m?._raw?._status ?? 'synced') as string;

    // Step 1: Sync the tag and all related pivots if they have pending changes
    await wmelonDb.write(async () => {
      const tagStatus = getStatus(tag);
      if (tagStatus !== 'synced' && (tag as any).markAsSynced) {
        await (tag as any).markAsSynced();
      }

      const allPivots = [
        ...taskPivots,
        ...deckPivots,
        ...focusPivots,
      ];

      for (const p of allPivots) {
        const s = getStatus(p as any);
        if (s !== 'synced' && (p as any).markAsSynced) {
          await (p as any).markAsSynced();
        }
      }
    });

    // Step 2: Fetch clean references and delete
    const refreshedTag = await this.col.find(id);
    const refreshedTaskPivots = await this.pivotCol.query(Q.where('tag_id', id)).fetch();
    const refreshedDeckPivots = await this.deckPivotCol.query(Q.where('tag_id', id)).fetch();
    const refreshedFocusPivots = await this.focusPivotCol.query(Q.where('tag_id', id)).fetch();

    await wmelonDb.write(async () => {
      const deletions: any[] = [];

      const allPivots = [
        ...refreshedTaskPivots,
        ...refreshedDeckPivots,
        ...refreshedFocusPivots,
      ];

      for (const p of allPivots) {
        deletions.push(p.prepareDestroyPermanently());
      }

      // Delete tag permanently
      deletions.push(refreshedTag.prepareDestroyPermanently());

      if (deletions.length > 0) {
        await wmelonDb.batch(...deletions);
      }
    });
  }
}