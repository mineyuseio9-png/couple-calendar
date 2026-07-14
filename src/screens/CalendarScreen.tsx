import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DayEventList } from '../components/DayEventList';
import { EventFormModal } from '../components/EventFormModal';
import { MonthCalendar } from '../components/MonthCalendar';
import { useEvents } from '../hooks/useEvents';
import { colors } from '../theme';
import { CalendarEvent, NewCalendarEvent } from '../types/event';
import { addMonths, toDateKey } from '../utils/date';

export function CalendarScreen() {
  const today = new Date();
  const todayKey = toDateKey(today);

  const [{ year, month }, setYearMonth] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [formVisible, setFormVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  const { eventsByDate, loading, addEvent, updateEvent, deleteEvent } = useEvents();

  const openAddForm = () => {
    setEditingEvent(null);
    setFormVisible(true);
  };

  const openEditForm = (event: CalendarEvent) => {
    setEditingEvent(event);
    setFormVisible(true);
  };

  const handleSubmit = (input: NewCalendarEvent) =>
    editingEvent ? updateEvent(editingEvent.id, input) : addEvent(input);

  const moveMonth = (delta: number) => {
    setYearMonth(({ year, month }) => addMonths(year, month, delta));
  };

  const handleSelectDate = (key: string) => {
    setSelectedKey(key);
    // 前月・翌月の日付をタップしたらその月に移動する
    const [y, m] = key.split('-').map(Number);
    if (y !== year || m - 1 !== month) {
      setYearMonth({ year: y, month: m - 1 });
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <MonthCalendar
          year={year}
          month={month}
          selectedKey={selectedKey}
          todayKey={todayKey}
          eventsByDate={eventsByDate}
          onSelectDate={handleSelectDate}
          onPrevMonth={() => moveMonth(-1)}
          onNextMonth={() => moveMonth(1)}
        />
        <DayEventList
          dateKey={selectedKey}
          events={eventsByDate[selectedKey] ?? []}
          onEdit={openEditForm}
          onDelete={deleteEvent}
        />
      </ScrollView>

      <Pressable style={styles.fab} onPress={openAddForm} accessibilityLabel="予定を追加">
        <Text style={styles.fabText}>＋</Text>
      </Pressable>

      <EventFormModal
        visible={formVisible}
        dateKey={selectedKey}
        event={editingEvent}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 96,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  fabText: {
    color: '#fff',
    fontSize: 26,
    lineHeight: 30,
  },
});
