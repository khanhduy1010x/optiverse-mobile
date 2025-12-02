import { Q } from '@nozbe/watermelondb';
import { wmelonDb } from './database';
import { v4 as uuidv4 } from 'uuid';
import FocusSessionModel from './models/Focus.model';
import TagModel from './models/Tag.model';
import FocusTagModel from './models/FocusTag.model';
import { IFocusRepository } from '@/domain/ports/Focus.repository.interface';
import { FocusSession, FocusSessionFinishInput, FocusSessionStartInput, FocusSessionStatus } from '@/domain/entities/Focus.entity';

export class FocusRepository implements IFocusRepository {
  private col = wmelonDb.get<FocusSessionModel>('focus_sessions');
  private tagCol = wmelonDb.get<TagModel>('tags');
  private pivotCol = wmelonDb.get<FocusTagModel>('focus_tags');

  observeAll() {
    // Only observe sessions with status 'completed', sorted by updated_at
    return this.col
      .query(
        Q.where('status', Q.eq('completed')),
        Q.sortBy('updated_at', Q.desc)
      )
      .observeWithColumns(['updated_at', 'status']);
  }

  async list(): Promise<FocusSession[]> {
    // Only fetch sessions with status 'completed', sorted by updated_at
    const rows = await this.col
      .query(
        Q.where('status', Q.eq('completed')),
        Q.sortBy('updated_at', Q.desc)
      )
      .fetch();
    const tagCol = this.tagCol;
    const pivotCol = this.pivotCol;

    const results = await Promise.all(
      rows.map(async (m) => {
        let tags: any[] = [];
        try {
          const pivots = await pivotCol.query(Q.where('focus_id', m.id)).fetch();
          const tagIds = pivots.map(p => p.tagId);
          tags = await Promise.all(tagIds.map(async (tid) => {
            try {
              const t = await tagCol.find(tid);
              return { id: t.id, title: t.title, color: (t as any).color, updatedAt: t.updatedAt };
            } catch {
              return null;
            }
          }));
        } catch {
          tags = [];
        }

        return {
          id: m.id,
          mode: m.mode,
          startTime: m.startTime,
          endTime: m.endTime,
          elapsedMs: m.elapsedMs,
          targetMs: m.targetMs,
          autoStart: m.autoStart,
          status: m.status as FocusSessionStatus,
          updatedAt: m.updatedAt,
          tags: tags.filter(Boolean) as any,
        } as FocusSession;
      })
    );

    return results;
  }

  async getTags(id: string): Promise<{ id: string; title: string; color?: string; updatedAt: number }[]> {
    const pivots = await this.pivotCol.query(Q.where('focus_id', id)).fetch();
    const tagIds = pivots.map(p => p.tagId);
    const tags = await Promise.all(tagIds.map(async (tid) => {
      try {
        const t = await this.tagCol.find(tid);
        return { id: t.id, title: t.title, color: (t as any).color, updatedAt: t.updatedAt };
      } catch {
        return null;
      }
    }));
    return tags.filter(Boolean) as any;
  }

  async start(input: FocusSessionStartInput): Promise<{ sessionId: string }> {
    const now = input.startTime ?? Date.now();
    const session = await wmelonDb.write(async () => {
      return await this.col.create((rec) => {
        (rec as any).mode = input.mode;
        rec.startTime = now;
        rec.endTime = undefined as any;
        rec.elapsedMs = 0;
        rec.targetMs = input.targetMs ?? undefined as any;
        rec.autoStart = !!input.autoStart;
        (rec as any).status = FocusSessionStatus.running;
        rec.updatedAt = now;
      });
    });
    return { sessionId: session.id };
  }

  async finish(id: string, input: FocusSessionFinishInput): Promise<{ sessionId: string }> {
    const now = input.endTime ?? Date.now();
    await wmelonDb.write(async () => {
      const session = await this.col.find(id);
      await session.update((rec) => {
        rec.endTime = now;
        rec.elapsedMs = input.elapsedMs;
        (rec as any).status = input.status;
        rec.updatedAt = now;
      });
    });
    return { sessionId: id };
  }

  async delete(id: string): Promise<void> {
    const pivots = await this.pivotCol.query(Q.where('focus_id', id)).fetch();
    const session = await this.col.find(id);

    // Step 1: Sync the session and all related pivot records if they have pending changes
    await wmelonDb.write(async () => {
      const sessionStatus = ((session as any)?._raw?._status ?? 'synced') as string;
      if (sessionStatus !== 'synced' && (session as any).markAsSynced) {
        await (session as any).markAsSynced();
      }

      for (const pivot of pivots) {
        const pivotStatus = ((pivot as any)?._raw?._status ?? 'synced') as string;
        if (pivotStatus !== 'synced' && (pivot as any).markAsSynced) {
          await (pivot as any).markAsSynced();
        }
      }
    });

    // Step 2: Fetch clean references and delete
    const refreshedSession = await this.col.find(id);
    const refreshedPivots = await this.pivotCol.query(Q.where('focus_id', id)).fetch();

    await wmelonDb.write(async () => {
      const deletions = [
        ...refreshedPivots.map(p => p.prepareDestroyPermanently()),
        refreshedSession.prepareDestroyPermanently(),
      ];
      await wmelonDb.batch(...deletions);
    });
  }

  async updateTags(id: string, tagIds: string[]): Promise<void> {
    const now = Date.now();

    // Step 1: Clean up any pending changes on the session and related pivot records
    await wmelonDb.write(async () => {
      const session = await this.col.find(id);
      const status = ((session as any)?._raw?._status ?? 'synced') as string;
      
      if (status !== 'synced' && (session as any).markAsSynced) {
        await (session as any).markAsSynced();
      }

      // Also sync existing pivot records
      const existingPivots = await this.pivotCol.query(Q.where('focus_id', id)).fetch();
      for (const pivot of existingPivots) {
        const pivotStatus = ((pivot as any)?._raw?._status ?? 'synced') as string;
        if (pivotStatus !== 'synced' && (pivot as any).markAsSynced) {
          await (pivot as any).markAsSynced();
        }
      }
    });

    // Step 2: Fetch the session again after syncing to get clean reference
    const session = await this.col.find(id);

    const existingPivots = await this.pivotCol.query(Q.where('focus_id', id)).fetch();
    const existingTagIds = new Set(existingPivots.map(p => p.tagId));
    const newTagIds = new Set(tagIds);

    const toAdd = [...newTagIds].filter(t => !existingTagIds.has(t));
    const toRemove = [...existingTagIds].filter(t => !newTagIds.has(t));

    const patches: any[] = [];

    // Update the session's updatedAt timestamp
    const sessionPatch = session.prepareUpdate((rec) => {
      rec.updatedAt = now;
    });
    patches.push(sessionPatch);

    for (const tagId of toAdd) {
      const pivotId = uuidv4();
      const pivotRec = this.pivotCol.prepareCreate((rec: FocusTagModel) => {
        (rec as any)._raw.id = pivotId;
        (rec as any)._raw.focus_id = id;
        (rec as any)._raw.tag_id = tagId;
        rec.updatedAt = now;
      });
      patches.push(pivotRec);
    }

    for (const tagId of toRemove) {
      const pivot = existingPivots.find(p => p.tagId === tagId);
      if (pivot) {
        const destroy = pivot.prepareDestroyPermanently();
        patches.push(destroy);
      }
    }

    if (patches.length > 0) {
      await wmelonDb.write(async () => {
        await wmelonDb.batch(...patches);
      });
    }
  }
}