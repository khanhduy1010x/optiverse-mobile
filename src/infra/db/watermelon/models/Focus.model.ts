import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class FocusSessionModel extends Model {
  static table = 'focus_sessions';

  @text('mode') mode!: 'countUp' | 'countDown';
  @field('start_time') startTime!: number;
  @field('end_time') endTime?: number;
  @field('elapsed_ms') elapsedMs!: number;
  @field('target_ms') targetMs?: number;
  @field('auto_start') autoStart!: boolean;
  @text('status') status!: 'running' | 'completed';
  @field('updated_at') updatedAt!: number;
}