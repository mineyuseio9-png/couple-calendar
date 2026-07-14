import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { CalendarEvent } from '../types/event';
import { getMonthGrid } from '../utils/date';

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

interface Props {
  year: number;
  /** 0始まり */
  month: number;
  selectedKey: string;
  todayKey: string;
  eventsByDate: Record<string, CalendarEvent[]>;
  onSelectDate: (key: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function MonthCalendar({
  year,
  month,
  selectedKey,
  todayKey,
  eventsByDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: Props) {
  const weeks = getMonthGrid(year, month);

  return (
    <View>
      <View style={styles.header}>
        <Pressable
          onPress={onPrevMonth}
          style={styles.navButton}
          hitSlop={8}
          accessibilityLabel="前の月"
        >
          <Text style={styles.navButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.monthLabel}>
          {year}年{month + 1}月
        </Text>
        <Pressable
          onPress={onNextMonth}
          style={styles.navButton}
          hitSlop={8}
          accessibilityLabel="次の月"
        >
          <Text style={styles.navButtonText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((label, i) => (
          <Text
            key={label}
            style={[
              styles.weekdayLabel,
              i === 0 && { color: colors.sunday },
              i === 6 && { color: colors.saturday },
            ]}
          >
            {label}
          </Text>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} style={styles.weekRow}>
          {week.map((day, di) => {
            const isSelected = day.key === selectedKey;
            const isToday = day.key === todayKey;
            const hasEvents = (eventsByDate[day.key]?.length ?? 0) > 0;
            return (
              <Pressable
                key={day.key}
                style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                onPress={() => onSelectDate(day.key)}
              >
                <View style={[styles.dayNumberWrap, isToday && styles.todayCircle]}>
                  <Text
                    style={[
                      styles.dayNumber,
                      !day.inCurrentMonth && styles.dayNumberOutside,
                      di === 0 && day.inCurrentMonth && { color: colors.sunday },
                      di === 6 && day.inCurrentMonth && { color: colors.saturday },
                      isToday && styles.todayNumber,
                    ]}
                  >
                    {day.date.getDate()}
                  </Text>
                </View>
                <View style={[styles.eventDot, !hasEvents && styles.eventDotHidden]} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 12,
  },
  navButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  navButtonText: {
    fontSize: 24,
    lineHeight: 28,
    color: colors.accent,
  },
  monthLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
  },
  weekRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 10,
  },
  dayCellSelected: {
    backgroundColor: colors.accentSoft,
  },
  dayNumberWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  todayCircle: {
    backgroundColor: colors.accent,
  },
  dayNumber: {
    fontSize: 14,
    color: colors.text,
  },
  dayNumberOutside: {
    color: colors.border,
  },
  todayNumber: {
    color: '#fff',
    fontWeight: '700',
  },
  eventDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 2,
    backgroundColor: colors.accent,
  },
  eventDotHidden: {
    opacity: 0,
  },
});
