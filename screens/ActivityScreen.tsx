import React, { useMemo, useState } from 'react';
import { View, FlatList, TextInput, RefreshControl, Platform, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFinance } from '../lib/FinanceContext';
import { categories, money, Transaction } from '../lib/data';
import { Action, Button, Card, EmptyState, Icon, PageHeading, Row, T, TransactionRow, friendlyDateHeader } from '../components/ui';

export default function ActivityScreen() {
  const { transactions, colors, setOverlay, openSpendLab, income, spent, notify, width, currency } = useFinance();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All activity');
  const [category, setCategory] = useState('All categories');
  const [refreshing, setRefreshing] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  const filtered = useMemo(
    () =>
      transactions
        .filter(
          t =>
            (filter === 'All activity' || (filter === 'Income' ? t.amount > 0 : t.amount < 0)) &&
            (category === 'All categories' || t.category === category) &&
            `${t.merchant} ${t.category} ${t.note || ''}`
              .toLowerCase()
              .includes(search.toLowerCase())
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, filter, category, search]
  );

  const exportCSV = async () => {
    const quote = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [
      'Date,Merchant,Category,Amount,Payment method',
      ...filtered.map(t => [t.date, t.merchant, t.category, t.amount, t.method].map(quote).join(',')),
    ].join('\n');
    try {
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'spenloft-transactions.csv';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ message: csv, title: 'Spenloft transactions' });
      }
      notify('Your transaction export is ready');
    } catch {
      notify("Export couldn't be completed. Please try again.");
    }
  };

  const header = (
    <View>
      <PageHeading
        eyebrow="YOUR FINANCIAL TIMELINE"
        title="Every move, in the picture."
        subtitle="Little purchases. Big milestones. All right here."
        action={
          <Row style={{ gap: 8 }}>
            <Button secondary title={width > 650 ? 'SpendLab' : ''} icon="flask-outline" onPress={() => openSpendLab()} />
            <Button title={width > 650 ? 'Add transaction' : 'Add'} icon="add" onPress={() => setOverlay({ type: 'add' })} />
          </Row>
        }
      />

      <Card style={{ marginVertical: 24, padding: 24 }}>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
          <Row style={{ gap: width > 700 ? 64 : 25 }}>
            <View>
              <Row style={{ gap: 5 }}>
                <Icon name="arrow-down-circle-outline" size={15} color={colors.greenText} />
                <T size={11} color={colors.secondary}>Money in · September</T>
              </Row>
              <T size={27} weight="700" style={{ marginTop: 7, letterSpacing: -1 }} numberOfLines={1}>
                {money(income, 2)}
              </T>
            </View>
            <View>
              <Row style={{ gap: 5 }}>
                <Icon name="arrow-up-circle-outline" size={15} color="#B38B65" />
                <T size={11} color={colors.secondary}>Money out · September</T>
              </Row>
              <T size={27} weight="700" style={{ marginTop: 7, letterSpacing: -1 }} numberOfLines={1}>
                {money(spent, 2)}
              </T>
            </View>
          </Row>
          <Button secondary small title="Export CSV" icon="download-outline" onPress={exportCSV} />
        </Row>
      </Card>

      {/* Filters row */}
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 20 }}>
        <Row style={{ gap: 3, backgroundColor: colors.line, padding: 4, borderRadius: 10 }}>
          {['All activity', 'Expenses', 'Income'].map(label => (
            <Action
              key={label}
              onPress={() => setFilter(label)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 7,
                backgroundColor: filter === label ? colors.surface : 'transparent',
              }}
            >
              <T size={11} weight={filter === label ? '700' : '500'} color={filter === label ? colors.text : colors.secondary}>
                {label}
              </T>
            </Action>
          ))}
        </Row>
        <T size={10} color={colors.secondary}>{filtered.length} transactions</T>
      </Row>

      {/* Search + category filter */}
      <Row style={{ marginBottom: 16 }}>
        <Row
          style={{
            flex: 1,
            height: 45,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
            borderRadius: 10,
            paddingHorizontal: 14,
            gap: 9,
          }}
        >
          <Icon name="search-outline" size={17} color={colors.secondary} />
          <TextInput
            accessibilityLabel="Search transactions"
            placeholder="Search merchants, categories…"
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            style={{
              flex: 1,
              color: colors.text,
              fontFamily: 'Manrope_400Regular',
              fontSize: 12,
              height: '100%',
              outlineWidth: 0,
            } as any}
          />
          {search !== '' && (
            <Action label="Clear search" onPress={() => setSearch('')}>
              <Icon name="close-circle" size={17} color={colors.muted} />
            </Action>
          )}
        </Row>
        <Button
          secondary
          title={width > 650 ? category : 'Filter'}
          icon="options-outline"
          onPress={() => setShowCategories(!showCategories)}
        />
      </Row>

      {showCategories && (
        <Card style={{ padding: 12, marginBottom: 18 }}>
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {['All categories', ...categories, 'Income'].map(c => (
              <Action
                key={c}
                onPress={() => { setCategory(c); setShowCategories(false); }}
                style={{
                  padding: 9,
                  backgroundColor: c === category ? colors.mint : colors.surfaceAlt,
                  borderRadius: 7,
                }}
              >
                <T size={11} color={c === category ? colors.greenText : colors.secondary}>{c}</T>
              </Action>
            ))}
          </Row>
        </Card>
      )}
    </View>
  );

  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={filtered}
        keyExtractor={t => t.id}
        ListHeaderComponent={header}
        renderItem={({ item, index }) => (
          <View>
            {(index === 0 || filtered[index - 1].date !== item.date) && (
              <T
                size={10}
                weight="700"
                color={colors.secondary}
                style={{ letterSpacing: 1.2, marginTop: 17, marginBottom: 10 }}
              >
                {friendlyDateHeader(item.date)}
              </T>
            )}
            <View style={{ paddingHorizontal: 19, backgroundColor: colors.surface, borderRadius: 10 }}>
              <TransactionRow
                transaction={item}
                last={index === filtered.length - 1 || filtered[index + 1].date !== item.date}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Card>
            <EmptyState
              icon="search-outline"
              title="Nothing here just yet"
              subtitle={
                search || category !== 'All categories'
                  ? 'Try a different search or clear your filters.'
                  : 'Your next financial chapter starts with a transaction.'
              }
              action={
                <Button
                  secondary
                  small
                  title="Clear filters"
                  onPress={() => { setSearch(''); setFilter('All activity'); setCategory('All categories'); }}
                />
              }
            />
          </Card>
        }
        contentContainerStyle={{
          padding: width >= 900 ? 36 : 20,
          paddingBottom: 40,
          maxWidth: 1120,
          width: '100%',
          alignSelf: 'center',
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 500); }}
            tintColor={colors.green}
          />
        }
      />
    </SafeAreaView>
  );
}