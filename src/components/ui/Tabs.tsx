import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { createStyles } from '@/shared/theme/create-styles';
import { Text } from './Text';
import { Touchable } from './Touchable';

export interface TabItem {
  key: string;
  label: string;
}

export interface TabsProps {
  tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  /** `segment` chia đều bề ngang, hợp với 2 đến 4 mục. `underline` cuộn ngang được, hợp khi có nhiều mục. */
  variant?: 'segment' | 'underline';
  testID?: string;
}

// Thanh chọn mục ngang. Chỉ là phần giao diện, muốn vuốt giữa các trang thì dùng `TopTabs`.
export const Tabs = ({ variant = 'segment', ...rest }: TabsProps) =>
  variant === 'segment' ? <SegmentTabs {...rest} /> : <UnderlineTabs {...rest} />;

type TabBarProps = Omit<TabsProps, 'variant'>;

// Các mục rộng bằng nhau, có miếng nền trượt theo mục đang chọn
const SegmentTabs = ({ tabs, activeKey, onChange, testID }: TabBarProps) => {
  const styles = useStyles();
  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = barWidth / Math.max(tabs.length, 1);
  const activeIndex = Math.max(
    tabs.findIndex(tab => tab.key === activeKey),
    0,
  );

  // Chỉ đổi vị trí bằng transform nên chạy trọn trên luồng giao diện, không giật
  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(activeIndex * tabWidth) }],
  }));

  return (
    <View style={styles.segmentBar} accessibilityRole="tablist" testID={testID}>
      <View
        style={styles.segmentRow}
        onLayout={event => setBarWidth(event.nativeEvent.layout.width)}
      >
        <Animated.View style={[styles.indicator, { width: tabWidth }, indicatorStyle]} />
        {tabs.map(tab => (
          <TabButton
            key={tab.key}
            label={tab.label}
            isActive={tab.key === activeKey}
            activeTone="onPrimary"
            onPress={() => onChange(tab.key)}
            style={styles.segment}
          />
        ))}
      </View>
    </View>
  );
};

// Các mục rộng theo chữ, mục đang chọn có gạch chân
const UnderlineTabs = ({ tabs, activeKey, onChange, testID }: TabBarProps) => {
  const styles = useStyles();

  return (
    <View style={styles.underlineBar} accessibilityRole="tablist" testID={testID}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {tabs.map(tab => {
          const isActive = tab.key === activeKey;
          return (
            <TabButton
              key={tab.key}
              label={tab.label}
              isActive={isActive}
              activeTone="primary"
              onPress={() => onChange(tab.key)}
              style={[styles.underlineTab, isActive && styles.underlineActive]}
            />
          );
        })}
      </ScrollView>
    </View>
  );
};

interface TabButtonProps {
  label: string;
  isActive: boolean;
  activeTone: 'onPrimary' | 'primary';
  onPress: () => void;
  style: React.ComponentProps<typeof Touchable>['style'];
}

// Một mục trên thanh
const TabButton = ({ label, isActive, activeTone, onPress, style }: TabButtonProps) => (
  <Touchable
    accessibilityRole="tab"
    accessibilityLabel={label}
    accessibilityState={{ selected: isActive }}
    onPress={onPress}
    style={style}
  >
    <Text variant="label" tone={isActive ? activeTone : 'textSecondary'} numberOfLines={1}>
      {label}
    </Text>
  </Touchable>
);

const useStyles = createStyles((theme, rs) => ({
  segmentBar: {
    padding: rs.space(4),
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceVariant,
  },
  segmentRow: { flexDirection: 'row' },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: rs.controlHeight('sm'),
  },
  indicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primary,
  },
  underlineBar: { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  underlineTab: {
    justifyContent: 'center',
    minHeight: rs.controlHeight('md'),
    paddingHorizontal: rs.space(16),
    borderBottomWidth: rs.space(2),
    borderBottomColor: 'transparent',
  },
  underlineActive: { borderBottomColor: theme.colors.primary },
}));
