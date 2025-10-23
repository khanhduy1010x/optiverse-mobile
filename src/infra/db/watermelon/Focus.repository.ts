import { Q } from '@nozbe/watermelondb';
import { wmelonDb } from './database';
import FocusSessionModel from './models/Focus.model';
import { IFocusRepository } from '@/domain/ports/Focus.repository.interface';
import { FocusSession, FocusSessionFinishInput, FocusSessionStartInput, FocusSessionStatus } from '@/domain/entities/Focus.entity';

export class FocusRepository implements IFocusRepository {
  private col = wmelonDb.get<FocusSessionModel>('focus_sessions');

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
    return rows.map((m) => ({
      id: m.id,
      mode: m.mode,
      startTime: m.startTime,
      endTime: m.endTime,
      elapsedMs: m.elapsedMs,
      targetMs: m.targetMs,
      autoStart: m.autoStart,
      status: m.status as FocusSessionStatus,
      updatedAt: m.updatedAt,
    }));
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
    await wmelonDb.write(async () => {
      const session = await this.col.find(id);
      await session.destroyPermanently();
    });
  }
}