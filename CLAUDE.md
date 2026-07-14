@AGENTS.md

# couple-calendar

カップル2人のための共有カレンダーアプリ。予定の共有を軸に、将来的にチャット入力や割り勘機能まで広げる。

## 全体構想

| フェーズ | 内容 | 状態 |
|---|---|---|
| 1 | ローカルで動く月表示カレンダー（予定のCRUD、AsyncStorage 保存） | ✅ 完了 |
| 2 | Supabase 導入：認証、カップルのペアリング、予定のリアルタイム同期 | 未着手 |
| 3 | 自然言語チャットでの予定入力（Claude API。「金曜19時にディナー」→ 予定化） | 未着手 |
| 4 | 割り勘機能：レシート読み取り（カメラ + Claude API の画像認識）＆スワイプで「自分/相手/折半」に振り分け | 未着手 |

### フェーズ1 チェックリスト（2026-07-14 完了）

- [x] 月表示カレンダー（今月表示、前月/次月移動、日曜始まり）
- [x] 日付タップでその日の予定一覧を表示
- [x] 予定の追加（タイトル、日付、開始時刻、メモ）
- [x] 予定の編集（一覧の予定をタップ → 同じフォームで変更・保存）
- [x] 予定の削除（確認ダイアログ付き。Web では window.confirm にフォールバック）
- [x] AsyncStorage による永続化（再起動してもデータが残る）
- [x] 予定がある日にドット表示
- [x] バリデーション（タイトル空欄時は保存ボタン無効化＋ヒント表示、時刻は HH:mm 形式チェック）
- [x] Web での動作確認環境（react-dom / react-native-web 導入済み、`npx expo start --web`）

備考: カレンダーは react-native-calendars を使わず自作（`MonthCalendar.tsx`）。ドット表示・月ナビ含め要件を満たしており、依存を増やさないため。将来週表示や複雑なマーキングが必要になったら再検討。

## 技術スタック

- **Expo SDK 57** / React Native 0.86 / React 19 / TypeScript（strict）
- 状態管理: React hooks のみ（フェーズ1では外部ライブラリ不使用）
- 永続化: `@react-native-async-storage/async-storage`（フェーズ2で Supabase に置き換え）
- UI: 素の React Native コンポーネント + `react-native-safe-area-context`。ナビゲーションライブラリは未導入（画面が増えたら expo-router を検討）
- 将来: Supabase（Auth / Postgres / Realtime）、Claude API（`claude-api` スキル参照）

## ディレクトリ構成

```
App.tsx                        エントリ（SafeArea + CalendarScreen）
src/
  screens/CalendarScreen.tsx   メイン画面（月カレンダー + 選択日の予定一覧 + FAB）
  components/
    MonthCalendar.tsx          月グリッド（日曜始まり、前月/次月ナビ、予定ドット）
    DayEventList.tsx           選択日の予定一覧（タップで編集、削除ボタン）
    EventFormModal.tsx         予定の新規作成・編集共用のボトムシート
  hooks/useEvents.ts           予定のCRUD。UIはこのフック経由でのみデータに触る
  repositories/
    eventRepository.ts         EventRepository インターフェース（データ層の抽象）
    asyncStorageEventRepository.ts  フェーズ1の AsyncStorage 実装
  types/event.ts               CalendarEvent / NewCalendarEvent
  utils/date.ts                日付キー変換・月グリッド生成
  theme.ts                     共通カラーパレット
```

## 設計方針（Supabase 移行を見据えて）

- **データアクセスは必ず `EventRepository` インターフェース経由。** UI・フックが AsyncStorage を直接触ることは禁止。フェーズ2では `SupabaseEventRepository` を実装して `asyncStorageEventRepository.ts` のシングルトン export を差し替えるだけで移行できるようにしてある。そのためリポジトリのメソッドはローカル保存でもすべて `Promise` を返す。
- **`CalendarEvent` は将来の DB テーブルの行を意識した形。** `id`（文字列）、`createdAt`（ISO 8601）を持つ。フェーズ2で `coupleId` / `createdBy` カラムを追加する想定。
- **日付は `'YYYY-MM-DD'`、時刻は `'HH:mm'` の文字列で保持。** Date オブジェクトの直列化やタイムゾーンずれを避けるため。表示・グリッド計算のときだけ Date に変換する（`src/utils/date.ts`）。
- **リアルタイム同期は `useEvents` に閉じ込める。** フェーズ2では Supabase Realtime の購読をこのフック内に追加し、コンポーネント側のインターフェース（`eventsByDate`, `addEvent`, `deleteEvent`）は変えない。
- UIテキストは日本語。月グリッドは日曜始まり、日曜=赤・土曜=青。

## 開発コマンド

```
npm start          # Expo dev server 起動（Expo Go で QR を読む）
npx tsc --noEmit   # 型チェック
```

テストは未導入。追加する場合は jest-expo を使う。
