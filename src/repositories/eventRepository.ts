import { CalendarEvent, NewCalendarEvent } from '../types/event';

/**
 * 予定データの永続化インターフェース。
 *
 * フェーズ1では AsyncStorage 実装を使うが、フェーズ2で
 * SupabaseEventRepository に差し替える前提ですべて非同期にしてある。
 * UI・フックはこのインターフェースにのみ依存すること。
 */
export interface EventRepository {
  getAll(): Promise<CalendarEvent[]>;
  add(input: NewCalendarEvent): Promise<CalendarEvent>;
  update(id: string, input: NewCalendarEvent): Promise<CalendarEvent>;
  remove(id: string): Promise<void>;
}
