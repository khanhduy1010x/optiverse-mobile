import { FocusSession, FocusSessionFinishInput, FocusSessionStartInput } from '../entities/Focus.entity';

export interface IFocusRepository {
  observeAll?(): any;
  list(): Promise<FocusSession[]>;
  start(input: FocusSessionStartInput): Promise<{ sessionId: string }>; 
  finish(id: string, input: FocusSessionFinishInput): Promise<{ sessionId: string }>;
  delete(id: string): Promise<void>;
}