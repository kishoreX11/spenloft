import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  RefreshControl,
  ViewStyle,
  TextStyle,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useFinance } from '../lib/FinanceContext';
import { Transaction, categoryMeta, money } from '../lib/data';

const weightMap: Record<string, string> = {
  '400': 'Regular',
  '500': 'Medium',
  '600': 'SemiBold',
  '700': 'Bold',
  '800': 'ExtraBold',
};

export function T({
  children,
  size = 14,
  weight = '400',
  color,
  style,
  numberOfLines,
  ...rest
}: {
  children?: React.ReactNode;
  size?: number;
  weight?: '400' | '500' | '600' | '700' | '800';
  color?: string;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
  [key: string]: any;
}) {
  const { colors } = useFinance();
  return (
    <Text
      {...rest}
      numberOfLines={numberOfLines}
      style={[
        {
          fontFamily: `Manrope_${weight}${weightMap[weight]}`,
          fontSize: size,
          color: color || colors.text,
          lineHeight: size * 1.5,
          letterSpacing: 0,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Icon({
  name,
  size = 20,
  color,
  style,
}: {
  name: string;
  size?: number;
  color?: string;
  style?: any;
}) {
  const { colors } = useFinance();
  return <Ionicons name={name as any} size={size} color={color || colors.text} style={style} />;
}

export function Action({
  children,
  onPress,
  style,
  label,
  disabled = false,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: any;
  label?: string;
  disabled?: boolean;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={5}
      disabled={disabled}
      onPressIn={() => { scale.value = withSpring(0.97, { damping: 20, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 20, stiffness: 300 }); }}
      onPress={onPress}
      style={({ pressed, hovered }: any) => [
        style,
        {
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
          ...(hovered && Platform.OS === 'web' ? { filter: 'brightness(0.97)' } : {}),
        },
      ]}
    >
      <Animated.View style={animStyle}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  icon,
  secondary,
  small,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: string;
  secondary?: boolean;
  small?: boolean;
  disabled?: boolean;
  style?: any;
}) {
  const { colors, dark } = useFinance();
  return (
    <Action
      onPress={onPress}
      label={title}
      disabled={disabled}
      style={[
        {
          minHeight: small ? 38 : 46,
          paddingHorizontal: small ? 14 : 20,
          backgroundColor: secondary ? colors.surface : dark ? '#87D6AD' : colors.green,
          borderRadius: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          borderWidth: secondary ? 1 : 0,
          borderColor: colors.line,
          ...(Platform.OS === 'web' && !secondary
            ? {
                boxShadow: dark
                  ? '0 2px 8px rgba(109, 212, 163, 0.2)'
                  : '0 2px 8px rgba(8, 123, 87, 0.22)',
              }
            : {}),
        },
        style,
      ]}
    >
      {icon && (
        <Icon
          name={icon}
          size={small ? 16 : 18}
          color={secondary ? colors.text : dark ? '#153B29' : '#FFFFFF'}
        />
      )}
      <T
        weight="700"
        size={small ? 12 : 13}
        color={secondary ? colors.text : dark ? '#153B29' : '#FFFFFF'}
      >
        {title}
      </T>
    </Action>
  );
}

export function Row({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: any;
}) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>
      {children}
    </View>
  );
}

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
}) {
  const { colors, dark } = useFinance();
  const cardStyle = [
    {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.line,
      overflow: 'hidden',
      ...(Platform.OS === 'web'
        ? {
            boxShadow: dark
              ? '0 4px 16px rgba(0, 0, 0, 0.25)'
              : '0 2px 10px rgba(18, 38, 33, 0.04), 0 1px 3px rgba(18, 38, 33, 0.02)',
          }
        : {}),
    },
    style,
  ];
  return onPress ? (
    <Action onPress={onPress} style={cardStyle}>
      {children}
    </Action>
  ) : (
    <View style={cardStyle}>{children}</View>
  );
}

export function Pill({
  label,
  icon,
  color,
  bg,
  style,
}: {
  label: string;
  icon?: string;
  color?: string;
  bg?: string;
  style?: any;
}) {
  const { colors } = useFinance();
  return (
    <Row
      style={[
        {
          gap: 5,
          alignSelf: 'flex-start',
          backgroundColor: bg || colors.mint,
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 7,
        },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={12} color={color || colors.greenText} />}
      <T size={10} weight="600" color={color || colors.greenText}>
        {label}
      </T>
    </Row>
  );
}

export function SectionHeading({
  title,
  action,
  onPress,
  caption,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
  caption?: string;
}) {
  const { colors } = useFinance();
  return (
    <Row style={{ justifyContent: 'space-between', marginBottom: 18 }}>
      <View style={{ flex: 1 }}>
        <T weight="700" size={16}>{title}</T>
        {caption && (
          <T size={12} color={colors.secondary} style={{ marginTop: 3 }}>
            {caption}
          </T>
        )}
      </View>
      {action && (
        <Action
          label={action}
          onPress={onPress!}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32 }}
        >
          <T size={11} weight="600" color={colors.greenText}>{action}</T>
          <Icon name="arrow-forward" size={13} color={colors.greenText} />
        </Action>
      )}
    </Row>
  );
}

export function Screen({
  sections,
  refreshingAction,
}: {
  sections: React.ReactNode[];
  refreshingAction?: () => void;
}) {
  const { colors, storageError, width } = useFinance();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => {
    setRefreshing(true);
    refreshingAction?.();
    setTimeout(() => setRefreshing(false), 550);
  };

  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={sections}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeInDown.duration(370).delay(Math.min(index * 50, 200))}
            style={{ marginBottom: 22 }}
          >
            {item}
          </Animated.View>
        )}
        ListHeaderComponent={
          storageError ? (
            <T color="#B3793C" style={{ paddingBottom: 16 }}>
              {storageError}
            </T>
          ) : null
        }
        contentContainerStyle={{
          paddingTop: width >= 900 ? 32 : 22,
          paddingHorizontal: width >= 900 ? 36 : 20,
          paddingBottom: 30,
          maxWidth: 1280,
          width: '100%',
          alignSelf: 'center',
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.green}
          />
        }
      />
    </SafeAreaView>
  );
}

export function PageHeading({
  title,
  subtitle,
  action,
  eyebrow,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
  eyebrow?: string;
}) {
  const { colors, width } = useFinance();
  const stacked = width < 650 && !!eyebrow;
  return (
    <Row
      style={{
        justifyContent: 'space-between',
        alignItems: stacked ? 'flex-start' : 'center',
        flexDirection: stacked ? 'column' : 'row',
        gap: 16,
      }}
    >
      <View style={{ flex: stacked ? undefined : 1, width: stacked ? '100%' : undefined }}>
        {eyebrow && (
          <T size={10} weight="700" color={colors.greenText} style={{ letterSpacing: 1.7, marginBottom: 6 }}>
            {eyebrow}
          </T>
        )}
        <T
          accessibilityRole="header"
          size={width > 600 ? 30 : 27}
          weight="700"
          style={{ letterSpacing: -1.1, lineHeight: 39 }}
        >
          {title}
        </T>
        <T size={12} color={colors.secondary} style={{ marginTop: 5 }}>
          {subtitle}
        </T>
      </View>
      {action}
    </Row>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  const { colors } = useFinance();
  return (
    <Row style={{ gap: 8, alignItems: 'center' }}>
      <Svg width={26} height={26} viewBox="0 0 32 32">
        <Path
          d="M16 2L28 8V24L16 30L4 24V8L16 2Z"
          fill="none"
          stroke={colors.green}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <Path
          d="M11 17L15 21L21 11"
          stroke={colors.green}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      {!compact && (
        <T size={23} weight="800" style={{ letterSpacing: -0.9 }}>
          Spenloft<T size={23} weight="800" color={colors.green}>.</T>
        </T>
      )}
    </Row>
  );
}

export function Sparkline({
  color = '#90C6AD',
  width = 185,
  height = 52,
}: {
  color?: string;
  width?: number;
  height?: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 200 56">
      <Defs>
        <SvgGradient id="spark" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity=".22" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </SvgGradient>
      </Defs>
      <Path
        d="M0 49 L15 45 L23 47 L34 33 L46 36 L59 28 L69 30 L83 21 L96 24 L106 16 L118 19 L131 13 L139 17 L152 11 L164 14 L175 5 L188 8 L200 1 L200 56 L0 56Z"
        fill="url(#spark)"
      />
      <Path
        d="M0 49 L15 45 L23 47 L34 33 L46 36 L59 28 L69 30 L83 21 L96 24 L106 16 L118 19 L131 13 L139 17 L152 11 L164 14 L175 5 L188 8 L200 1"
        stroke={color}
        strokeWidth={2}
        fill="none"
      />
    </Svg>
  );
}

export function Progress({
  value,
  color,
  height = 6,
  style,
}: {
  value: number;
  color?: string;
  height?: number;
  style?: any;
}) {
  const { colors } = useFinance();
  return (
    <View style={[{ height, backgroundColor: colors.line, borderRadius: height, overflow: 'hidden' }, style]}>
      <View
        style={{
          height: '100%',
          width: `${Math.min(100, Math.max(0, value))}%`,
          borderRadius: height,
          backgroundColor: color || colors.green,
        }}
      />
    </View>
  );
}

import { SmartMerchantIcon } from './SmartMerchantIcon';
export { SmartMerchantIcon } from './SmartMerchantIcon';
export { BrandLogo } from './BrandLogo';
export { CategoryIcon } from './CategoryIcon';

export function MerchantIcon({
  transaction: t,
  size = 39,
  merchant,
  category,
  style,
}: {
  transaction?: Transaction;
  size?: number;
  merchant?: string;
  category?: string;
  style?: any;
}) {
  return (
    <SmartMerchantIcon
      transaction={t}
      merchant={merchant}
      category={category}
      size={size}
      style={style}
    />
  );
}

function friendlyTransactionDate(dateStr: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const yd = new Date();
  yd.setDate(yd.getDate() - 1);
  const yesterday = yd.toISOString().slice(0, 10);
  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function friendlyDateHeader(dateStr: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const yd = new Date();
  yd.setDate(yd.getDate() - 1);
  const yesterday = yd.toISOString().slice(0, 10);
  const pretty = new Date(dateStr + 'T12:00:00')
    .toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    .toUpperCase();
  if (dateStr === today) return `TODAY · ${pretty}`;
  if (dateStr === yesterday) return `YESTERDAY · ${pretty}`;
  return new Date(dateStr + 'T12:00:00')
    .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    .toUpperCase();
}

export function TransactionRow({
  transaction: t,
  last = false,
}: {
  transaction: Transaction;
  last?: boolean;
}) {
  const { colors, setOverlay, width, currency } = useFinance();
  return (
    <Action
      onPress={() => setOverlay({ type: 'transaction', transaction: t })}
      style={{
        paddingVertical: 14,
        borderBottomWidth: last ? 0 : 1,
        borderColor: colors.line,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <MerchantIcon transaction={t} />
      <View style={{ flex: 1 }}>
        <T size={12} weight="600">{t.merchant}</T>
        <T size={10} color={colors.secondary} style={{ marginTop: 2 }}>
          {t.category}
        </T>
      </View>
      {width >= 900 && (
        <T size={10} color={colors.secondary} style={{ marginRight: 25 }}>
          {t.method}
        </T>
      )}
      <View style={{ alignItems: 'flex-end' }}>
        <T size={13} weight="700" color={t.amount > 0 ? colors.greenText : colors.text}>
          {t.amount > 0 ? '+' : '-'}{money(Math.abs(t.amount), 2)}
        </T>
        <T size={10} color={colors.secondary} style={{ marginTop: 2 }}>
          {friendlyTransactionDate(t.date)}
        </T>
      </View>
    </Action>
  );
}

export function EmptyState({
  icon = 'leaf-outline',
  title,
  subtitle,
  action,
}: {
  icon?: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  const { colors } = useFinance();
  return (
    <View style={{ alignItems: 'center', padding: 36, gap: 12 }}>
      <View style={{ padding: 18, backgroundColor: colors.mint, borderRadius: 24 }}>
        <Icon name={icon} size={26} color={colors.green} />
      </View>
      <T size={18} weight="700">{title}</T>
      <T size={12} color={colors.secondary} style={{ textAlign: 'center', maxWidth: 280 }}>
        {subtitle}
      </T>
      {action}
    </View>
  );
}