import React from 'react';
import { View, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Action, Brand, Icon, Row, T } from './ui';
import { useFinance } from '../lib/FinanceContext';

const icons: Record<string, string> = {
  Overview: 'grid-outline',
  Activity: 'swap-horizontal-outline',
  Insights: 'pie-chart-outline',
  Goals: 'flag-outline',
  'FinX AI': 'sparkles-outline',
};

export function HeaderActions() {
  const { colors, setOverlay, name, width, dark } = useFinance();
  return (
    <Row style={{ gap: 16 }}>
      <Action
        label="Notifications"
        onPress={() => setOverlay({ type: 'notifications' })}
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: dark ? '#1E2E27' : colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: colors.line,
        }}
      >
        <Icon name="notifications-outline" size={19} color={colors.text} />
        <View
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: colors.green,
            position: 'absolute',
            right: 8,
            top: 7,
            borderWidth: 1.5,
            borderColor: colors.surface,
          }}
        />
      </Action>
      <View style={{ width: 1, height: 24, backgroundColor: colors.line }} />
      <Action
        label="Profile and settings"
        onPress={() => setOverlay({ type: 'profile' })}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: dark ? '#283B32' : '#F0E8DB',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
            borderColor: colors.green,
          }}
        >
          <T size={12} weight="700" color={dark ? '#A4D9BE' : '#726044'}>
            {name.slice(0, 1).toUpperCase()}A
          </T>
        </View>
        {width > 1050 && (
          <Row style={{ gap: 4 }}>
            <T size={12} weight="600">{name}</T>
            <Icon name="chevron-down" size={13} color={colors.secondary} />
          </Row>
        )}
      </Action>
    </Row>
  );
}

export function MobileHeader() {
  const { colors, width } = useFinance();
  return (
    <Row
      style={{
        height: 64,
        paddingHorizontal: width < 380 ? 14 : 20,
        justifyContent: 'space-between',
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderColor: colors.line,
      }}
    >
      <Brand />
      <HeaderActions />
    </Row>
  );
}

export function ResponsiveNavigation({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors, width, wide, dark } = useFinance();

  const items = state.routes.map((route, index) => {
    const focused = state.index === index;
    return (
      <Action
        key={route.key}
        label={route.name}
        onPress={() => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        }}
        style={{
          flexDirection: wide ? 'row' : 'column',
          alignItems: 'center',
          gap: wide ? 8 : 3,
          paddingHorizontal: wide ? 16 : 2,
          paddingVertical: wide ? 10 : 6,
          borderRadius: 9,
          backgroundColor: focused && wide ? colors.mint : 'transparent',
          flex: wide ? undefined : 1,
          minHeight: wide ? 42 : 48,
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            paddingHorizontal: wide ? 0 : 12,
            paddingVertical: wide ? 0 : 3,
            borderRadius: 12,
            backgroundColor: focused && !wide ? colors.mint : 'transparent',
          }}
        >
          <Icon
            name={icons[route.name]}
            size={wide ? 18 : 20}
            color={focused ? colors.greenText : colors.secondary}
          />
        </View>
        <T
          size={wide ? 13 : 10}
          weight={focused ? '700' : '500'}
          color={focused ? colors.greenText : colors.secondary}
          numberOfLines={1}
        >
          {route.name}
        </T>
      </Action>
    );
  });

  if (wide) {
    return (
      <View
        style={{
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderColor: colors.line,
          ...(Platform.OS === 'web'
            ? {
                boxShadow: dark
                  ? '0 1px 4px rgba(0, 0, 0, 0.2)'
                  : '0 1px 3px rgba(18, 38, 33, 0.03)',
              }
            : {}),
        }}
      >
        <Row
          style={{
            height: 74,
            paddingHorizontal: 36,
            maxWidth: 1280,
            width: '100%',
            alignSelf: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Action label="Go to overview" onPress={() => navigation.navigate('Overview')}>
            <Brand />
          </Action>
          <Row style={{ gap: 6 }}>{items}</Row>
          <HeaderActions />
        </Row>
      </View>
    );
  }

  return (
    <Row
      style={{
        gap: 0,
        paddingTop: 6,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingHorizontal: 8,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderColor: colors.line,
        ...(Platform.OS === 'web'
          ? {
              boxShadow: dark
                ? '0 -2px 10px rgba(0, 0, 0, 0.25)'
                : '0 -2px 10px rgba(18, 38, 33, 0.04)',
            }
          : {}),
      }}
    >
      {items}
    </Row>
  );
}
