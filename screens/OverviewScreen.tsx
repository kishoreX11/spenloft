import React, { useState } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import { useFinance } from '../lib/FinanceContext';
import { money, goalImages } from '../lib/data';
import { PacePilotCard } from '../components/PacePilotCard';
import {
  Action,
  Button,
  Card,
  Icon,
  PageHeading,
  Pill,
  Progress,
  Row,
  Screen,
  SectionHeading,
  Sparkline,
  T,
  TransactionRow,
  EmptyState,
  MerchantIcon,
} from '../components/ui';

export default function OverviewScreen() {
  const {
    colors,
    dark,
    name,
    balance,
    income,
    spent,
    savings,
    budget,
    goals,
    transactions,
    upcomingBills,
    openSpendLab,
    setOverlay,
    activeMonth,
    width,
    wide,
    tablet,
    currency,
    currencyConfig,
  } = useFinance();
  const navigation = useNavigation<any>();
  const [visible, setVisible] = useState(true);
  const goal = goals[0];

  const spendingGroups = [
    { name: 'Home & bills', color: '#2B6C57' },
    { name: 'Food & groceries', color: '#7FAD98' },
    { name: 'Shopping', color: '#B1CCB6' },
    { name: 'Other', color: '#DFE8D8' },
  ].map(c => ({
    ...c,
    amount:
      c.name === 'Other'
        ? -transactions
            .filter(
              t =>
                t.amount < 0 &&
                !['Home & bills', 'Food & groceries', 'Shopping'].includes(t.category) &&
                t.date.startsWith(activeMonth)
            )
            .reduce((s, t) => s + t.amount, 0)
        : -transactions
            .filter(t => t.category === c.name && t.date.startsWith(activeMonth))
            .reduce((s, t) => s + t.amount, 0),
  }));

  // Format active month as "September 2026"
  const monthLabel = activeMonth
    ? new Date(activeMonth + '-01T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'This month';

  const top = (
    <PageHeading
      title={`A little more peace of mind, ${name}.`}
      subtitle="Your money, in a good place. Guided by PacePilot and SpendLab."
      action={
        wide ? (
          <Row style={{ gap: 10 }}>
            <Row style={{ gap: 7, padding: 12 }}>
              <Icon name="calendar-outline" size={15} color={colors.secondary} />
              <T size={11} color={colors.secondary}>{monthLabel}</T>
            </Row>
            <Button title="SpendLab" icon="flask-outline" secondary onPress={() => openSpendLab()} />
            <Button title="Add transaction" icon="add" onPress={() => setOverlay({ type: 'add' })} />
          </Row>
        ) : (
          <Row style={{ gap: 8 }}>
            <Action
              label="Open SpendLab simulator"
              onPress={() => openSpendLab()}
              style={{
                width: 43,
                height: 43,
                borderRadius: 14,
                backgroundColor: dark ? '#1C3127' : colors.mint,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: colors.line,
              }}
            >
              <Icon name="flask-outline" size={20} color={colors.greenText} />
            </Action>
            <Action
              label="Add transaction"
              onPress={() => setOverlay({ type: 'add' })}
              style={{
                width: 43,
                height: 43,
                borderRadius: 14,
                backgroundColor: colors.green,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Icon name="add" size={24} color={dark ? '#103A27' : '#FFF'} />
            </Action>
          </Row>
        )
      }
    />
  );

  const balanceCard = (
    <LinearGradient
      colors={['#123B30', '#214F40']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        flex: wide ? 1.3 : undefined,
        borderRadius: 18,
        minHeight: 250,
        padding: wide ? 26 : 23,
        overflow: 'hidden',
      }}
    >
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ gap: 8 }}>
          <T size={10} weight="600" color="#C6D7CE" style={{ letterSpacing: 1.5 }}>
            TOTAL BALANCE
          </T>
          <Action
            label={visible ? 'Hide amounts' : 'Show amounts'}
            onPress={() => setVisible(!visible)}
            style={{ padding: 3 }}
          >
            <Icon name={visible ? 'eye-outline' : 'eye-off-outline'} size={15} color="#91B0A0" />
          </Action>
        </Row>
        <Pill label="All accounts" icon="wallet-outline" bg="#FFFFFF10" color="#D4E6DB" />
      </Row>

      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12 }}>
        <View style={{ flex: 1, minWidth: 160 }}>
          <T
            size={wide ? 44 : width < 380 ? 32 : 38}
            weight="700"
            color="#FFFFFF"
            style={{ letterSpacing: -1.5, lineHeight: wide ? 52 : 44 }}
            numberOfLines={1}
          >
            {visible ? money(balance, 2) : '••,•••.••'}
          </T>
          <Row style={{ gap: 7, marginTop: 8 }}>
            <Row style={{ gap: 4, alignItems: 'center' }}>
              <Icon name="trending-up" size={13} color="#ABE5C0" />
              <T size={11} weight="700" color="#B9E9C9">12.8%</T>
            </Row>
            <T size={10} color="#99B6A7">vs. last month</T>
          </Row>
        </View>
        {(wide || width >= 430) && (
          <View style={{ paddingBottom: 4, opacity: 0.85 }}>
            <Sparkline width={wide ? 166 : 112} height={52} />
          </View>
        )}
      </Row>

      <View style={{ height: 1, backgroundColor: '#FFFFFF18', marginTop: 25, marginBottom: 19 }} />

      <Row style={{ justifyContent: 'space-between', gap: 4 }}>
        {[
          { title: 'Income', amount: income, icon: 'arrow-down', color: '#A2E4BA' },
          { title: 'Expenses', amount: spent, icon: 'arrow-up', color: '#D7BCA3' },
          { title: 'Saved', amount: savings, icon: 'shield-checkmark-outline', color: '#B4CDBC' },
        ].map((item, i) => (
          <View
            key={item.title}
            style={{
              flex: 1,
              borderLeftWidth: i > 0 ? 1 : 0,
              borderColor: '#FFFFFF18',
              paddingLeft: i > 0 ? (width < 380 ? 8 : 16) : 0,
            }}
          >
            <Row style={{ gap: 5 }}>
              <Icon name={item.icon} size={12} color={item.color} />
              <T size={10} color="#ADC3B6">{item.title}</T>
            </Row>
            <T
              size={wide ? 19 : width < 380 ? 15 : 17}
              weight="700"
              color="#FAFCF9"
              style={{ marginTop: 5, letterSpacing: -0.45 }}
              numberOfLines={1}
            >
              {visible ? money(item.amount) : '••,•••'}
            </T>
          </View>
        ))}
      </Row>
    </LinearGradient>
  );

  const hero = (
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20 }}>
      {balanceCard}
      <PacePilotCard style={{ flex: wide ? 1.2 : undefined }} />
    </View>
  );

  const ai = (
    <Card
      style={{
        backgroundColor: dark ? '#213A2D' : '#EDF4EB',
        borderColor: dark ? '#304D3B' : '#E2ECDF',
        padding: 18,
      }}
    >
      <Row style={{ gap: 14 }}>
        <View
          style={{
            width: 42,
            height: 42,
            backgroundColor: dark ? '#304D3B' : '#DDEBD8',
            borderRadius: 13,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="sparkles-outline" color={colors.greenText} size={23} />
        </View>
        <View style={{ flex: 1 }}>
          <Row style={{ gap: 8, marginBottom: 3 }}>
            <T size={10} weight="800" color={colors.greenText} style={{ letterSpacing: 0.8 }}>
              FINX INTELLIGENCE
            </T>
            <View style={{ height: 3, width: 3, borderRadius: 2, backgroundColor: colors.muted }} />
            <T size={9} color={colors.secondary}>PacePilot insight</T>
          </Row>
          <T size={12} weight="500" style={{ lineHeight: 21 }}>
            You have ample safe-to-spend room. Thinking about a trip or major purchase? Test it in{' '}
            <T size={12} weight="800">SpendLab</T> to see the exact daily impact.
          </T>
          {!wide && (
            <Row style={{ gap: 14, marginTop: 10 }}>
              <Action
                onPress={() => openSpendLab({ amount: 350, category: 'Shopping', name: 'Planned Purchase' })}
                style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}
              >
                <T size={11} weight="700" color={colors.greenText}>Simulate {money(350)} in SpendLab</T>
                <Icon name="arrow-forward" size={13} color={colors.greenText} />
              </Action>
            </Row>
          )}
        </View>
        {wide && (
          <Button
            title="Launch SpendLab"
            icon="flask-outline"
            secondary
            small
            style={{ backgroundColor: 'transparent', borderColor: '#CDDBCA', marginLeft: 10 }}
            onPress={() => openSpendLab()}
          />
        )}
      </Row>
    </Card>
  );

  const spending = (
    <Card style={{ flex: 1, padding: 20 }}>
      <SectionHeading title="Spending, in perspective" action="Details" onPress={() => navigation.navigate('Insights')} />
      <Row style={{ alignItems: 'flex-end', gap: 5 }}>
        <T size={28} weight="700" style={{ letterSpacing: -1 }}>{money(spent)}</T>
        <T size={10} color={colors.secondary} style={{ paddingBottom: 5 }}>of {money(budget)} budget</T>
      </Row>
      <View
        style={{
          height: 12,
          borderRadius: 5,
          flexDirection: 'row',
          overflow: 'hidden',
          gap: 3,
          marginTop: 18,
          marginBottom: 19,
        }}
      >
        {spendingGroups.map(c => (
          <View key={c.name} style={{ flex: c.amount || 1, backgroundColor: c.color }} />
        ))}
        <View style={{ flex: Math.max(1, budget - spent), backgroundColor: colors.line }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 13 }}>
        {spendingGroups.map(c => (
          <Row key={c.name} style={{ width: '46%', gap: 7 }}>
            <View style={{ width: 7, height: 7, backgroundColor: c.color, borderRadius: 2 }} />
            <T size={10} color={colors.secondary}>{c.name}</T>
          </Row>
        ))}
      </View>
      <Row style={{ gap: 6, marginTop: 22 }}>
        <Icon
          name="checkmark-circle"
          size={13}
          color={spent <= budget ? colors.greenText : '#B57F3D'}
        />
        <T size={10} color={colors.secondary}>
          {spent <= budget
            ? `${money(budget - spent)} left. You're right on track.`
            : `${money(spent - budget)} over. Let's revisit your budget.`}
        </T>
      </Row>
    </Card>
  );

  const goalCard = (
    <Card style={{ flex: 1, padding: 20 }}>
      <SectionHeading title="A future worth saving for" action="All goals" onPress={() => navigation.navigate('Goals')} />
      {goal ? (
        <Action onPress={() => setOverlay({ type: 'fund', goal })}>
          <View style={{ height: 98, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.mint }}>
            {goal.image && (
              <Image source={goalImages[goal.image]} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={250} />
            )}
            <LinearGradient colors={['transparent', '#091E19B0']} style={{ position: 'absolute', inset: 0 }} />
            <Row style={{ position: 'absolute', bottom: 11, left: 13, right: 13, justifyContent: 'space-between' }}>
              <T size={14} weight="700" color="#FFFFFF">{goal.name}</T>
              <View
                style={{
                  width: 25,
                  height: 25,
                  backgroundColor: '#FFFFFF25',
                  borderRadius: 13,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={goal.icon} size={13} color="#FFFFFF" />
              </View>
            </Row>
          </View>
          <Row style={{ justifyContent: 'space-between', marginTop: 15 }}>
            <T size={13} weight="700">
              {money(goal.saved)} <T size={10} color={colors.secondary}>of {money(goal.target)}</T>
            </T>
            <T size={10} weight="700" color={colors.greenText}>
              {Math.round((goal.saved / goal.target) * 100)}%
            </T>
          </Row>
          <Progress value={(goal.saved / goal.target) * 100} height={5} style={{ marginTop: 9 }} />
          <T size={10} color={colors.secondary} style={{ marginTop: 11 }}>
            A little closer to your next big memory.
          </T>
        </Action>
      ) : (
        <EmptyState
          title="What's next?"
          subtitle="Give your savings something to look forward to."
          action={<Button small title="Add a goal" onPress={() => setOverlay({ type: 'goal' })} />}
        />
      )}
    </Card>
  );

  const upcomingCard = (
    <Card style={{ flex: 1, padding: 20 }}>
      <SectionHeading title="On the horizon" action="View all" onPress={() => setOverlay({ type: 'upcoming' })} />
      {(upcomingBills || []).slice(0, 3).map((u, i) => (
        <Action
          key={u.id}
          onPress={() => setOverlay({ type: 'upcoming' })}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingVertical: 10,
            borderBottomWidth: i < 2 ? 1 : 0,
            borderColor: colors.line,
          }}
        >
          <MerchantIcon
            merchant={u.merchant}
            category={u.category}
            size={35}
            style={{ opacity: u.isPaid ? 0.5 : 1 }}
          />
          <View style={{ flex: 1 }}>
            <T size={11} weight="600" style={{ textDecorationLine: u.isPaid ? 'line-through' : 'none' }}>
              {u.merchant}
            </T>
            <T size={9} color={colors.secondary}>
              {u.date} · {u.isPaid ? 'Paid' : 'Autopay reserved'}
            </T>
          </View>
          <T size={12} weight="700" color={u.isPaid ? colors.muted : colors.text}>
            {money(u.amount, 2)}
          </T>
        </Action>
      ))}
      <Row style={{ gap: 5, marginTop: 10 }}>
        <Icon name="shield-checkmark-outline" size={12} color={colors.greenText} />
        <T size={9} color={colors.secondary}>Committed in PacePilot daily calculations.</T>
      </Row>
    </Card>
  );

  const lower = (
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20 }}>
      {spending}
      {tablet && !wide ? (
        <Row style={{ alignItems: 'stretch', gap: 20 }}>
          {goalCard}
          {upcomingCard}
        </Row>
      ) : (
        <>
          {goalCard}
          {upcomingCard}
        </>
      )}
    </View>
  );

  const recent = (
    <Card style={{ paddingHorizontal: 22, paddingTop: 19, paddingBottom: 3 }}>
      <SectionHeading
        title="Your money, on the move"
        action="All activity"
        caption="The latest in your financial story."
        onPress={() => navigation.navigate('Activity')}
      />
      {transactions.length ? (
        transactions.slice(0, 4).map((t, i) => (
          <TransactionRow key={t.id} transaction={t} last={i === 3} />
        ))
      ) : (
        <EmptyState
          title="A fresh start"
          subtitle="Add your first transaction to start your financial story."
        />
      )}
    </Card>
  );

  const footer = (
    <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
      <Row style={{ gap: 5 }}>
        <Icon name="lock-closed-outline" size={11} color={colors.muted} />
        <T size={9} color={colors.muted}>Spenloft · Intentional spending. Effortless clarity.</T>
      </Row>
      <T size={9} color={colors.muted}>Demo workspace · All amounts in {currencyConfig.code}</T>
    </Row>
  );

  return <Screen sections={[top, hero, ai, lower, recent, footer]} />;
}