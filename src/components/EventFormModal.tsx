import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../theme';
import { CalendarEvent, NewCalendarEvent } from '../types/event';
import { formatDateKeyLong } from '../utils/date';

const TIME_PATTERN = /^([01]?\d|2[0-3]):[0-5]\d$/;

interface Props {
  visible: boolean;
  /** 新規作成時に予定を入れる日付 */
  dateKey: string;
  /** 編集対象。null なら新規作成モード */
  event: CalendarEvent | null;
  onClose: () => void;
  onSubmit: (input: NewCalendarEvent) => Promise<void>;
}

/** 予定の新規作成・編集共用のフォームモーダル */
export function EventFormModal({ visible, dateKey, event, onClose, onSubmit }: Props) {
  const isEditing = event !== null;
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [memo, setMemo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // モーダルを開くたびに、編集ならその予定の内容で、新規なら空でフォームを初期化する
  useEffect(() => {
    if (visible) {
      setTitle(event?.title ?? '');
      setStartTime(event?.startTime ?? '');
      setMemo(event?.memo ?? '');
      setError(null);
      setSaving(false);
    }
  }, [visible, event]);

  const canSubmit = title.trim() !== '' && !saving;

  const handleSubmit = async () => {
    const trimmedTime = startTime.trim();
    if (trimmedTime !== '' && !TIME_PATTERN.test(trimmedTime)) {
      setError('開始時刻は「19:00」の形式で入力してください');
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        date: event?.date ?? dateKey,
        title: title.trim(),
        startTime: trimmedTime === '' ? null : trimmedTime.padStart(5, '0'),
        memo: memo.trim(),
      });
      onClose();
    } catch {
      setError('保存に失敗しました。もう一度お試しください');
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <Text style={styles.heading}>{isEditing ? '予定を編集' : '予定を追加'}</Text>
          <Text style={styles.dateLabel}>{formatDateKeyLong(event?.date ?? dateKey)}</Text>

          <Text style={styles.fieldLabel}>タイトル *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="例：ディナーの予約"
            placeholderTextColor={colors.textMuted}
            autoFocus
          />
          {title.trim() === '' && <Text style={styles.hint}>タイトルを入力してください</Text>}

          <Text style={styles.fieldLabel}>開始時刻（任意）</Text>
          <TextInput
            style={styles.input}
            value={startTime}
            onChangeText={setStartTime}
            placeholder="例：19:00"
            placeholderTextColor={colors.textMuted}
            keyboardType="numbers-and-punctuation"
          />

          <Text style={styles.fieldLabel}>メモ（任意）</Text>
          <TextInput
            style={[styles.input, styles.memoInput]}
            value={memo}
            onChangeText={setMemo}
            placeholder="例：お店の場所、持ち物など"
            placeholderTextColor={colors.textMuted}
            multiline
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.buttonRow}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.cancelButtonText}>キャンセル</Text>
            </Pressable>
            <Pressable
              style={[styles.button, styles.submitButton, !canSubmit && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={!canSubmit}
            >
              <Text style={styles.submitButtonText}>
                {saving ? '保存中…' : isEditing ? '保存する' : '追加する'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  dateLabel: {
    fontSize: 14,
    color: colors.accent,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  memoInput: {
    minHeight: 64,
    textAlignVertical: 'top',
  },
  hint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.surface,
  },
  cancelButtonText: {
    color: colors.text,
    fontSize: 15,
  },
  submitButton: {
    backgroundColor: colors.accent,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
