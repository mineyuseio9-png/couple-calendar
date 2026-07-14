import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalendarEvent, NewCalendarEvent } from '../types/event';
import { EventRepository } from './eventRepository';

const STORAGE_KEY = '@couple-calendar/events';

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** AsyncStorage に予定の配列を JSON で保存するフェーズ1実装 */
export class AsyncStorageEventRepository implements EventRepository {
  async getAll(): Promise<CalendarEvent[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as CalendarEvent[];
    } catch {
      // 壊れたデータは捨てて空から始める
      await AsyncStorage.removeItem(STORAGE_KEY);
      return [];
    }
  }

  async add(input: NewCalendarEvent): Promise<CalendarEvent> {
    const event: CalendarEvent = {
      ...input,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const all = await this.getAll();
    await this.save([...all, event]);
    return event;
  }

  async update(id: string, input: NewCalendarEvent): Promise<CalendarEvent> {
    const all = await this.getAll();
    const existing = all.find((e) => e.id === id);
    if (!existing) {
      throw new Error(`Event not found: ${id}`);
    }
    const updated: CalendarEvent = { ...existing, ...input };
    await this.save(all.map((e) => (e.id === id ? updated : e)));
    return updated;
  }

  async remove(id: string): Promise<void> {
    const all = await this.getAll();
    await this.save(all.filter((e) => e.id !== id));
  }

  private save(events: CalendarEvent[]): Promise<void> {
    return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }
}

/** アプリ全体で共有するリポジトリのシングルトン。Supabase 移行時はここを差し替える */
export const eventRepository: EventRepository = new AsyncStorageEventRepository();
