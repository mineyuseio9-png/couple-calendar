import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { CalendarEvent } from '../types/event';
import { formatDateKeyLong } from '../utils/date';

interface Props {
  dateKey: string;
  events: CalendarEvent[];
  onEdit: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
}

export function DayEventList({ dateKey, events, onEdit, onDelete }: Props) {
  const confirmDelete = (event: CalendarEvent) => {
    const message = `「${event.title}」を削除しますか？`;
    // Alert.alert は Web では動作しないため window.confirm にフォールバック
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(message)) onDelete(event.id);
      return;
    }
    Alert.alert('予定を削除', message, [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => onDelete(event.id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{formatDateKeyLong(dateKey)}</Text>
      {events.length === 0 ? (
        <Text style={styles.empty}>予定はありません</Text>
      ) : (
        events.map((event) => (
          <Pressable
            key={event.id}
            style={styles.card}
            onPress={() => onEdit(event)}
            accessibilityLabel={`${event.title}を編集`}
          >
            <View style={styles.timeColumn}>
              <Text style={styles.time}>{event.startTime ?? '終日'}</Text>
            </View>
            <View style={styles.body}>
              <Text style={styles.title}>{event.title}</Text>
              {event.memo !== '' && <Text style={styles.memo}>{event.memo}</Text>}
            </View>
            <Pressable
              onPress={() => confirmDelete(event)}
              hitSlop={8}
              style={styles.deleteButton}
              accessibilityLabel={`${event.title}を削除`}
            >
              <Text style={styles.deleteButtonText}>削除</Text>
            </Pressable>
          </Pressable>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
  },
  heading: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 14,
    paddingVertical: 12,
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  timeColumn: {
    width: 52,
  },
  time: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.accent,
  },
  body: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    color: colors.text,
  },
  memo: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  deleteButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.danger,
  },
  deleteButtonText: {
    fontSize: 12,
    color: colors.danger,
  },
});
