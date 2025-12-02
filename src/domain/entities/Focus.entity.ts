import { Tag } from './Tag.entity';

export type FocusMode = 'countUp' | 'countDown';

export enum FocusSessionStatus {
  running = 'running',
  completed = 'completed',
}

export type FocusSession = {
  id: string;
  mode: FocusMode;
  startTime: number;
  endTime?: number;
  elapsedMs: number;
  targetMs?: number;
  autoStart: boolean;
  status: FocusSessionStatus;
  updatedAt: number;
  tags?: Tag[];
};

export type FocusSessionStartInput = {
  mode: FocusMode;
  startTime: number;
  targetMs?: number;
  autoStart?: boolean;
};

export type FocusSessionFinishInput = {
  endTime: number;
  elapsedMs: number;
  status: FocusSessionStatus.completed;
};