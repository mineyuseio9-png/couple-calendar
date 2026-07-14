/** Date → 'YYYY-MM-DD'（端末ローカル日付） */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 'YYYY-MM-DD' → 表示用 '7月14日（月）' */
export function formatDateKeyLong(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getDay()];
  return `${m}月${d}日（${weekday}）`;
}

export interface MonthDay {
  date: Date;
  key: string;
  inCurrentMonth: boolean;
}

/**
 * 指定した年月のカレンダーグリッド（週ごとの2次元配列）を返す。
 * 週は日曜始まり。前後の月の日付もグリッドを埋めるために含まれる。
 * @param month 0始まり（0 = 1月）
 */
export function getMonthGrid(year: number, month: number): MonthDay[][] {
  const firstOfMonth = new Date(year, month, 1);
  const cursor = new Date(year, month, 1 - firstOfMonth.getDay());
  const weeks: MonthDay[][] = [];
  do {
    const week: MonthDay[] = [];
    for (let i = 0; i < 7; i++) {
      week.push({
        date: new Date(cursor),
        key: toDateKey(cursor),
        inCurrentMonth: cursor.getMonth() === month,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  } while (cursor.getMonth() === month);
  return weeks;
}

/** 年月に delta ヶ月を加算して正規化した {year, month} を返す */
export function addMonths(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}
