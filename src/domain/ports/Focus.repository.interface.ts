import { FocusSession, FocusSessionFinishInput, FocusSessionStartInput } from '../entities/Focus.entity';

export interface IFocusRepository {
  observeAll?(): any;
  list(): Promise<FocusSession[]>;
  start(input: FocusSessionStartInput): Promise<{ sessionId: string }>; 
  finish(id: string, input: FocusSessionFinishInput): Promise<{ sessionId: string }>;
  updateTags(id: string, tagIds: string[]): Promise<void>;
  getTags(id: string): Promise<{ id: string; title: string; color?: string; updatedAt: number }[]>;
  delete(id: string): Promise<void>;
}