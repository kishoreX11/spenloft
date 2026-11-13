import React from 'react';
import { View } from 'react-native';
import { useFinance } from '../lib/FinanceContext';
import { money } from '../lib/data';
import { Action, Card, Icon, Pill, Row, T } from './ui';

export function PacePilotCard({ style }: { style?: any }) {
  const { colors, dark, pacePilot, openSpendLab, openPacePilot, width, wide, currency } = useFinance();

  const statusBg =
    pacePilot.status === 'comfortable'
      ? colors.mint
      : pacePilot.status === 'steady'
      ? (dark ? '#1B3528' : '#E8F3EB')
      : pacePilot.status === 'tight'
      ? (dark ? '#332915' : '#FCF4E6')
      : (dark ? '#351C1B' : '#FDEEEE');

  const statusColor =
    pacePilot.status === 'comfortable' || pacePilot.status === 'steady'
      ? colors.greenText
      : pacePilot.status === 'tight'
      ? (dark ? '#E3B567' : '#9E7127')
      : (dark ? '#E6877B' : '#B84539');

  const statusIcon =
    pacePilot.status === 'comfortable'
      ? 'checkmark-circle'
      : pacePilot.status === 'steady'
      ? 'shield-checkmark-outline'
      : pacePilot.status === 'tight'
      ? 'alert-circle-outline'
      : 'warning-outline';

  return (
    <Card
      style={[
        {
          padding: wide ? 24 : 20,
          backgroundColor: dark ? '#13211B' : '#FFFFFF',
          borderColor: dark ? '#243A2F' : colors.line,
          position: 'relative',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {/* Top Banner Row */}
      <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <Row style={{ gap: 8, alignItems: 'center' }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: dark ? '#1B3126' : colors.mint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="compass-outline" size={18} color={colors.greenText} />
          </View>
          <View>
            <Row style={{ gap: 6, alignItems: 'center' }}>
              <T size={10} weight="800" color={colors.greenText} style={{ letterSpacing: 1.2 }}>
                PACEPILOT
              </T>
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.muted }} />
              <T size={10} weight="600" color={colors.secondary}>
                Safe-to-Spend
              </T>
            </Row>
          </View>
        </Row>
        <Pill
          label={pacePilot.statusLabel}
          icon={statusIcon}
          bg={statusBg}
          color={statusColor}
        />
      </Row>

      {/* Main Metric Display */}
      <View style={{ marginVertical: 6 }}>
        <Row style={{ alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
          <T
            size={wide ? 38 : width < 380 ? 28 : 34}
            weight="700"
            color={colors.text}
            style={{ letterSpacing: -1.4, lineHeight: wide ? 46 : width < 380 ? 36 : 42 }}
            numberOfLines={1}
          >
            {money(pacePilot.recommendedDaily, 2)}
          </T>
          <T size={width < 380 ? 12 : 14} weight="600" color={colors.secondary}>
            / day safe pace
          </T>
        </Row>
        <T size={11} color={colors.secondary} style={{ marginTop: 4, lineHeight: 18 }}>
          {pacePilot.advice}
        </T>
      </View>

      {/* Key Supporting Guardrails */}
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: dark ? '#1A2922' : colors.surfaceAlt,
          borderRadius: 12,
          paddingVertical: 12,
          paddingHorizontal: width < 380 ? 8 : 14,
          marginTop: 14,
          marginBottom: 16,
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <T size={width < 380 ? 8 : 9} weight="600" color={colors.secondary} style={{ letterSpacing: 0.5 }} numberOfLines={1}>
            DAYS TO INCOME
          </T>
          <Row style={{ gap: 4, marginTop: 4, alignItems: 'center' }}>
            <Icon name="calendar-outline" size={12} color={colors.greenText} />
            <T size={width < 380 ? 11 : 13} weight="700" numberOfLines={1}>
              {pacePilot.daysRemaining}d
            </T>
          </Row>
        </View>

        <View style={{ width: 1, backgroundColor: colors.line, marginHorizontal: width < 380 ? 4 : 8 }} />

        <View style={{ flex: 1.1, minWidth: 0 }}>
          <T size={width < 380 ? 8 : 9} weight="600" color={colors.secondary} style={{ letterSpacing: 0.5 }} numberOfLines={1}>
            BILLS RESERVED
          </T>
          <Row style={{ gap: 4, marginTop: 4, alignItems: 'center' }}>
            <Icon name="lock-closed-outline" size={12} color="#557DAD" />
            <T size={width < 380 ? 11 : 13} weight="700" numberOfLines={1}>
              {money(pacePilot.committedUpcoming, 0)}
            </T>
          </Row>
        </View>

        <View style={{ width: 1, backgroundColor: colors.line, marginHorizontal: width < 380 ? 4 : 8 }} />

        <View style={{ flex: 1, minWidth: 0 }}>
          <T size={width < 380 ? 8 : 9} weight="600" color={colors.secondary} style={{ letterSpacing: 0.5 }} numberOfLines={1}>
            SAFETY BUFFER
          </T>
          <Row style={{ gap: 4, marginTop: 4, alignItems: 'center' }}>
            <Icon name="shield-outline" size={12} color="#9E7127" />
            <T size={width < 380 ? 11 : 13} weight="700" numberOfLines={1}>
              {money(pacePilot.safetyCushion, 0)}
            </T>
          </Row>
        </View>
      </View>

      {/* Action Footer */}
      <Row style={{ justifyContent: 'space-between', alignItems: 'center', gap: width < 380 ? 6 : 10 }}>
        <Action
          label="Simulate in SpendLab"
          onPress={() => openSpendLab()}
          style={{
            flex: 1.2,
            minHeight: 44,
            paddingVertical: 10,
            paddingHorizontal: width < 380 ? 8 : 14,
            backgroundColor: dark ? '#22382D' : colors.mint,
            borderRadius: 9,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            borderWidth: 1,
            borderColor: dark ? '#2C493B' : colors.line,
          }}
        >
          <Icon name="flask-outline" size={15} color={colors.greenText} />
          <T size={width < 380 ? 10 : 11} weight="700" color={colors.greenText} numberOfLines={1}>
            Simulate in SpendLab
          </T>
        </Action>

        <Action
          label="View PacePilot details"
          onPress={openPacePilot}
          style={{
            flex: 0.9,
            minHeight: 44,
            paddingVertical: 10,
            paddingHorizontal: width < 380 ? 8 : 12,
            borderRadius: 9,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            borderWidth: 1,
            borderColor: colors.line,
            backgroundColor: colors.surface,
          }}
        >
          <T size={width < 380 ? 10 : 11} weight="600" color={colors.secondary} numberOfLines={1}>
            Pace Details
          </T>
          <Icon name="chevron-forward" size={13} color={colors.secondary} />
        </Action>
      </Row>
    </Card>
  );
}
