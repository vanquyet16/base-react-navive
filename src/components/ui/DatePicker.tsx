import { useState } from 'react';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import type { Theme } from '@/shared/theme/theme';
import { useTheme } from '@/shared/theme/use-theme';
import { formatDate, fromDateKey, toDateKey } from '@/shared/utils/date';
import { Modal } from './Modal';
import { ModalActions } from './ModalActions';
import { PickerField, type PickerFieldProps } from './PickerField';

// Đổi lịch sang tiếng Việt
LocaleConfig.locales.vi = {
  monthNames: Array.from({ length: 12 }, (_, index) => `Tháng ${index + 1}`),
  monthNamesShort: Array.from({ length: 12 }, (_, index) => `Th${index + 1}`),
  dayNames: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
  dayNamesShort: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
  today: 'Hôm nay',
};
LocaleConfig.defaultLocale = 'vi';

export interface DatePickerProps extends Omit<PickerFieldProps, 'value' | 'onPress' | 'icon'> {
  value: Date | null;
  onChange: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
}

// Ô chọn ngày, bấm vào thì mở lịch
export const DatePicker = ({
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = 'dd/mm/yyyy',
  ...fieldProps
}: DatePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);

  // Đóng lịch mà không đổi gì
  const close = () => setIsOpen(false);

  return (
    <>
      <PickerField
        {...fieldProps}
        icon="calendar"
        placeholder={placeholder}
        value={value ? formatDate(value) : undefined}
        onPress={() => setIsOpen(true)}
      />
      <Modal visible={isOpen} onClose={close} title={fieldProps.label ?? 'Chọn ngày'}>
        <CalendarBody
          initialDate={value}
          minDate={minDate}
          maxDate={maxDate}
          onCancel={close}
          onConfirm={date => {
            onChange(date);
            close();
          }}
        />
      </Modal>
    </>
  );
};

interface CalendarBodyProps {
  initialDate: Date | null;
  minDate?: Date;
  maxDate?: Date;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
}

// Tờ lịch và hai nút. Ngày đang chọn dở nằm ở đây, bấm "Hủy" là tự mất.
const CalendarBody = ({
  initialDate,
  minDate,
  maxDate,
  onCancel,
  onConfirm,
}: CalendarBodyProps) => {
  const theme = useTheme();
  const [selected, setSelected] = useState(toDateKey(initialDate ?? new Date()));

  return (
    <>
      <Calendar
        // Lịch chỉ đọc màu lúc tạo, nên đổi sáng/tối thì phải tạo lại
        key={theme.isDark ? 'dark' : 'light'}
        current={selected}
        minDate={minDate && toDateKey(minDate)}
        maxDate={maxDate && toDateKey(maxDate)}
        markedDates={{ [selected]: { selected: true } }}
        onDayPress={day => setSelected(day.dateString)}
        theme={getCalendarTheme(theme)}
        enableSwipeMonths
      />
      <ModalActions
        confirmLabel="Chọn"
        onConfirm={() => onConfirm(fromDateKey(selected))}
        onCancel={onCancel}
      />
    </>
  );
};

// Đổi màu của app sang tên màu mà thư viện lịch hiểu
const getCalendarTheme = ({ colors }: Theme) => ({
  calendarBackground: colors.surface,
  dayTextColor: colors.text,
  monthTextColor: colors.text,
  textSectionTitleColor: colors.textSecondary,
  textDisabledColor: colors.placeholder,
  todayTextColor: colors.primary,
  arrowColor: colors.primary,
  selectedDayBackgroundColor: colors.primary,
  selectedDayTextColor: colors.onPrimary,
});
