import { useCallback, useEffect, useMemo, useState } from 'react';
import { eventRepository } from '../repositories/asyncStorageEventRepository';
import { CalendarEvent, NewCalendarEvent } from '../types/event';

/**
 * 予定データの読み込み・追加・削除を提供するフック。
 * リポジトリ経由でのみ永続化にアクセスする（Supabase 移行時もこのフックの
 * インターフェースは変えない。リアルタイム同期は購読をここに足す）。
 */
export function useEvents() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    eventRepository
      .getAll()
      .then((all) => {
        if (!cancelled) setEvents(all);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** 日付キー（YYYY-MM-DD）→ その日の予定（開始時刻順） */
  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const e of events) {
      (map[e.date] ??= []).push(e);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99'));
    }
    return map;
  }, [events]);

  const addEvent = useCallback(async (input: NewCalendarEvent) => {
    const created = await eventRepository.add(input);
    setEvents((prev) => [...prev, created]);
  }, []);

  const updateEvent = useCallback(async (id: string, input: NewCalendarEvent) => {
    const updated = await eventRepository.update(id, input);
    setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
  }, []);

  const deleteEvent = useCallback(async (id: string) => {
    await eventRepository.remove(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { events, eventsByDate, loading, addEvent, updateEvent, deleteEvent };
}
