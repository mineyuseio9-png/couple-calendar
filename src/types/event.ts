/**
 * 予定1件のデータモデル。
 * 将来 Supabase の events テーブルの行とそのまま対応させる想定。
 */
export interface CalendarEvent {
  id: string;
  /** 'YYYY-MM-DD' 形式。タイムゾーン問題を避けるため端末ローカル日付の文字列で持つ */
  date: string;
  title: string;
  /** 'HH:mm' 形式。時刻未定の予定は null */
  startTime: string | null;
  memo: string;
  /** ISO 8601。同期時の競合解決に使う想定 */
  createdAt: string;
}

/** 新規作成時にクライアントが指定するフィールド */
export type NewCalendarEvent = Omit<CalendarEvent, 'id' | 'createdAt'>;
