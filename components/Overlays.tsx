import React, { useMemo, useState } from 'react';
import { View, Modal, FlatList, TextInput, KeyboardAvoidingView, Platform, Switch, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useFinance, Overlay } from '../lib/FinanceContext';
import { categories, categoryMeta, Category, Goal, money, Transaction, upcoming } from '../lib/data';
import { formatMoney, getCurrency, POPULAR_CURRENCIES, searchCurrencies } from '../lib/currencies';
import { Action, Button, Card, Icon, MerchantIcon, BrandLogo, Pill, Progress, Row, T } from './ui';
import { recognizeMerchant } from '../lib/merchants';

function Field({ label, value, onChangeText, placeholder, keyboardType = 'default', multiline = false, ...rest }: any) {
  const { colors } = useFinance();
  return (
    <View style={{ marginBottom: 18 }}>
      <T size={11} weight="600" color={colors.secondary} style={{ marginBottom: 8 }}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        multiline={multiline}
        returnKeyType={multiline ? 'default' : 'done'}
        style={{
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.surfaceAlt,
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 10,
          minHeight: 46,
          fontFamily: 'Manrope_500Medium',
          fontSize: 13,
          color: colors.text,
          outlineWidth: 0,
        } as any}
        {...rest}
      />
    </View>
  );
}

function ErrorText({ error }: { error: string }) {
  const { colors, dark } = useFinance();
  return error ? (
    <Row
      style={{
        backgroundColor: dark ? '#3A1E1C' : '#FBEFED',
        padding: 13,
        borderRadius: 9,
        marginBottom: 16,
      }}
    >
      <Icon name="alert-circle-outline" size={17} color={dark ? '#E08070' : '#B64B3F'} />
      <T size={11} color={dark ? '#E08070' : '#A84A40'} style={{ flex: 1 }}>{error}</T>
    </Row>
  ) : null;
}

function Label({ children }: { children: React.ReactNode }) {
  const { colors } = useFinance();
  return <T size={11} weight="600" color={colors.secondary} style={{ marginBottom: 9 }}>{children}</T>;
}

const validDate = (v: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T12:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

function TransactionForm({ transaction, kind: initialKind }: { transaction?: Transaction; kind?: 'income' | 'expense' }) {
  const { colors, addTransaction, editTransaction, currencyConfig } = useFinance();
  const [kind, setKind] = useState<'expense' | 'income'>(
    transaction ? (transaction.amount > 0 ? 'income' : 'expense') : initialKind || 'expense'
  );
  const [amount, setAmount] = useState(transaction ? String(Math.abs(transaction.amount)) : '');
  const [merchant, setMerchant] = useState(transaction?.merchant || '');
  const [category, setCategory] = useState<Category>(
    transaction?.category === 'Income' ? 'Food & groceries' : transaction?.category || 'Food & groceries'
  );
  const [date, setDate] = useState(transaction?.date || '2026-09-19');
  const [method, setMethod] = useState(transaction?.method || 'Visa •• 4242');
  const [note, setNote] = useState(transaction?.note || '');
  const [receipt, setReceipt] = useState<string | undefined>(transaction?.receipt);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const recognizedBrand = useMemo(() => {
    return merchant.trim() ? recognizeMerchant(merchant.trim()) : null;
  }, [merchant]);

  const save = () => {
    if (submitting) return;
    const n = Number(amount.replace(/,/g, ''));
    if (!Number.isFinite(n) || n <= 0 || n > 100000000) return setError('Enter a valid amount greater than zero.');
    if (!merchant.trim()) return setError(kind === 'income' ? 'Add an income source to keep your timeline clear.' : 'Add a merchant or description for this expense.');
    if (!validDate(date)) return setError('Use a valid date in YYYY-MM-DD format.');

    setSubmitting(true);
    const cleanAmount = (Math.round(n * 100) / 100) * (kind === 'income' ? 1 : -1);
    const cleanCategory: Category = kind === 'income' ? 'Income' : category;

    if (transaction) {
      editTransaction({
        ...transaction,
        merchant: merchant.trim(),
        category: cleanCategory,
        amount: cleanAmount,
        date,
        method,
        note: note.trim(),
        receipt,
      });
    } else {
      addTransaction({
        merchant: merchant.trim(),
        category: cleanCategory,
        amount: cleanAmount,
        date,
        method,
        note: note.trim(),
        receipt,
      });
    }
  };

  const pickReceipt = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, base64: true });
      if (!result.canceled) {
        const asset = result.assets[0];
        setReceipt(asset.base64 ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}` : asset.uri);
      }
    } catch {
      setError('We couldn’t open your photo library. Please check access and try again.');
    }
  };

  return (
    <View>
      <Row style={{ padding: 4, backgroundColor: colors.line, borderRadius: 11, marginBottom: 23 }}>
        {(['expense', 'income'] as const).map(k => (
          <Action
            key={k}
            onPress={() => setKind(k)}
            style={{
              flex: 1,
              padding: 11,
              borderRadius: 8,
              backgroundColor: kind === k ? colors.surface : 'transparent',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
            }}
          >
            <Icon name={k === 'expense' ? 'arrow-up' : 'arrow-down'} size={15} color={kind === k ? colors.greenText : colors.secondary} />
            <T size={12} weight="700" color={kind === k ? colors.greenText : colors.secondary}>
              {k === 'expense' ? 'Expense' : 'Income'}
            </T>
          </Action>
        ))}
      </Row>

      <Label>AMOUNT · {currencyConfig.code}</Label>
      <Row style={{ borderBottomWidth: 1, borderColor: colors.line, marginBottom: 24, gap: 5, paddingBottom: 11 }}>
        <T size={40} weight="500" color={colors.muted}>{currencyConfig.symbol}</T>
        <TextInput
          accessibilityLabel="Amount"
          autoFocus={!transaction}
          value={amount}
          onChangeText={v => setAmount(v.replace(/[^0-9.,]/g, ''))}
          placeholder="0.00"
          placeholderTextColor={colors.muted}
          keyboardType="decimal-pad"
          returnKeyType="next"
          style={{ flex: 1, fontSize: 46, fontFamily: 'Manrope_600SemiBold', color: colors.text, letterSpacing: -1.7, outlineWidth: 0 } as any}
        />
      </Row>

      <Field
        label={kind === 'income' ? 'Income source' : 'Merchant or description'}
        value={merchant}
        onChangeText={setMerchant}
        placeholder={kind === 'income' ? 'e.g. Monthly salary' : 'e.g. Coffee with a friend'}
      />

      {recognizedBrand && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.surfaceAlt,
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 11,
            borderWidth: 1,
            borderColor: colors.line,
            marginTop: -10,
            marginBottom: 20,
            gap: 10,
          }}
        >
          <BrandLogo brand={recognizedBrand} size={32} />
          <View style={{ flex: 1 }}>
            <Row style={{ gap: 6, alignItems: 'center' }}>
              <T size={12} weight="700">{recognizedBrand.name}</T>
              <Pill label="Recognized Brand" color={colors.greenText} bg={colors.mint} style={{ paddingVertical: 2, paddingHorizontal: 6 }} />
            </Row>
            <T size={10} color={colors.secondary}>Auto-detected · Category: {recognizedBrand.category}</T>
          </View>
        </View>
      )}

      {kind === 'expense' && (
        <View style={{ marginBottom: 20 }}>
          <Label>Category</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {categories.map(c => (
              <Action
                key={c}
                onPress={() => setCategory(c)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 11,
                  paddingVertical: 10,
                  borderRadius: 9,
                  borderWidth: 1,
                  borderColor: category === c ? colors.green : colors.line,
                  backgroundColor: category === c ? colors.mint : colors.surface,
                }}
              >
                <Icon name={categoryMeta[c].icon} size={15} color={category === c ? colors.greenText : colors.secondary} />
                <T size={10} weight="600" color={category === c ? colors.greenText : colors.secondary}>{c}</T>
              </Action>
            ))}
          </View>
        </View>
      )}

      <Field label="Date · YYYY-MM-DD" value={date} onChangeText={setDate} placeholder="2026-09-19" maxLength={10} />

      <Label>Payment method</Label>
      <Row style={{ gap: 7, flexWrap: 'wrap', marginBottom: 20 }}>
        {['Visa •• 4242', 'Bank transfer', 'UPI / Instant', 'Cash'].map(m => (
          <Action
            key={m}
            onPress={() => setMethod(m)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 9,
              backgroundColor: method === m ? colors.mint : colors.surfaceAlt,
              borderWidth: 1,
              borderColor: method === m ? colors.green : colors.line,
            }}
          >
            <T size={11} color={method === m ? colors.greenText : colors.secondary}>{m}</T>
          </Action>
        ))}
      </Row>

      <Field label="Note · optional" value={note} onChangeText={setNote} placeholder="Anything you’d like to remember?" />

      {receipt ? (
        <Row style={{ marginBottom: 22 }}>
          <Image source={{ uri: receipt }} style={{ height: 55, width: 55, borderRadius: 8 }} />
          <View style={{ flex: 1 }}>
            <T size={12} weight="600">Receipt attached</T>
            <T size={10} color={colors.secondary}>Saved with this transaction</T>
          </View>
          <Action label="Remove receipt" onPress={() => setReceipt(undefined)} style={{ padding: 8 }}>
            <Icon name="close-circle-outline" size={20} color={colors.secondary} />
          </Action>
        </Row>
      ) : (
        <Action
          onPress={pickReceipt}
          style={{
            borderStyle: 'dashed',
            borderWidth: 1,
            borderColor: colors.line,
            padding: 15,
            borderRadius: 11,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 22,
          }}
        >
          <Icon name="attach-outline" size={19} color={colors.secondary} />
          <T size={11} color={colors.secondary}>Attach a receipt · optional</T>
        </Action>
      )}

      <ErrorText error={error} />
      <Button title={transaction ? 'Save changes' : `Add ${kind}`} icon="checkmark" disabled={submitting} onPress={save} />
      <T size={10} color={colors.muted} style={{ textAlign: 'center', marginTop: 12 }}>
        A small moment of clarity, all taken care of.
      </T>
    </View>
  );
}

function TransactionDetail({ transaction: t }: { transaction: Transaction }) {
  const { colors, removeTransaction, setOverlay } = useFinance();
  const [confirm, setConfirm] = useState(false);
  return (
    <View>
      <View style={{ alignItems: 'center', paddingVertical: 19 }}>
        <MerchantIcon transaction={t} size={62} />
        <T size={20} weight="700" style={{ marginTop: 17 }}>{t.merchant}</T>
        <T size={39} weight="700" color={t.amount > 0 ? colors.greenText : colors.text} style={{ letterSpacing: -1.5, marginTop: 6 }}>
          {t.amount > 0 ? '+' : '−'}{money(Math.abs(t.amount), 2)}
        </T>
        <Pill label="Completed" icon="checkmark-circle" style={{ alignSelf: 'center', marginTop: 10 }} />
      </View>

      <Card style={{ paddingHorizontal: 18, marginVertical: 17 }}>
        {[
          { label: 'Category', value: t.category },
          { label: 'Date', value: new Date(t.date + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) },
          { label: 'Payment method', value: t.method },
          { label: 'Reference', value: t.id.toUpperCase() },
        ].map((item, i) => (
          <Row key={item.label} style={{ justifyContent: 'space-between', paddingVertical: 15, borderTopWidth: i === 0 ? 0 : 1, borderColor: colors.line }}>
            <T size={11} color={colors.secondary}>{item.label}</T>
            <T size={11} weight="600">{item.value}</T>
          </Row>
        ))}
      </Card>

      {t.note && (
        <View style={{ marginBottom: 22 }}>
          <Label>Note</Label>
          <T size={12}>{t.note}</T>
        </View>
      )}

      {t.receipt && (
        <View style={{ marginBottom: 22 }}>
          <Label>Receipt</Label>
          <Image source={{ uri: t.receipt }} style={{ height: 300, width: '100%', borderRadius: 12, backgroundColor: colors.surfaceAlt }} contentFit="contain" />
        </View>
      )}

      {confirm ? (
        <Card style={{ padding: 17, backgroundColor: colors.surfaceAlt }}>
          <T size={13} weight="700">Remove this transaction?</T>
          <T size={11} color={colors.secondary} style={{ marginVertical: 10 }}>
            Your balance and spending totals will update. This can’t be undone.
          </T>
          <Row style={{ gap: 10 }}>
            <Button title="Keep it" secondary onPress={() => setConfirm(false)} style={{ flex: 1 }} />
            <Button title="Remove" onPress={() => removeTransaction(t.id)} style={{ flex: 1, backgroundColor: '#AA5449' }} />
          </Row>
        </Card>
      ) : (
        <Row style={{ gap: 10 }}>
          <Button secondary title="Edit transaction" icon="create-outline" onPress={() => setOverlay({ type: 'edit', transaction: t })} style={{ flex: 1 }} />
          <Button secondary title="Remove transaction" icon="trash-outline" onPress={() => setConfirm(true)} style={{ flex: 1 }} />
        </Row>
      )}
    </View>
  );
}

function CurrencyPicker({ onClose }: { onClose?: () => void }) {
  const { colors, currency, setCurrency, setOverlay } = useFinance();
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => searchCurrencies(query), [query]);

  const select = (code: string) => {
    setCurrency(code);
    if (onClose) onClose();
    else setOverlay({ type: 'profile' });
  };

  return (
    <View>
      <T size={13} color={colors.secondary} style={{ marginBottom: 16, lineHeight: 21 }}>
        Choose your preferred display currency. All amounts across Spenloft will be formatted accordingly without altering underlying financial data.
      </T>

      {/* Search Input */}
      <Row style={{ height: 46, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 13, gap: 8, marginBottom: 16 }}>
        <Icon name="search-outline" size={17} color={colors.secondary} />
        <TextInput
          accessibilityLabel="Search currencies"
          placeholder="Search by currency name, ISO code or symbol..."
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={{ flex: 1, fontFamily: 'Manrope_500Medium', fontSize: 13, color: colors.text, outlineWidth: 0 } as any}
        />
        {query !== '' && (
          <Action label="Clear search" onPress={() => setQuery('')}>
            <Icon name="close-circle" size={16} color={colors.muted} />
          </Action>
        )}
      </Row>

      {/* Popular Currencies Quick Chips */}
      <View style={{ marginBottom: 16 }}>
        <Label>POPULAR CURRENCIES</Label>
        <Row style={{ flexWrap: 'wrap', gap: 6 }}>
          {POPULAR_CURRENCIES.map(code => {
            const config = getCurrency(code);
            const isSelected = currency === code;
            return (
              <Action
                key={code}
                label={`Select ${config.name}`}
                onPress={() => select(code)}
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 7,
                  borderRadius: 8,
                  backgroundColor: isSelected ? colors.mint : colors.surfaceAlt,
                  borderWidth: 1,
                  borderColor: isSelected ? colors.green : colors.line,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <T size={12} weight="700" color={isSelected ? colors.greenText : colors.text}>{config.symbol}</T>
                <T size={11} weight="600" color={isSelected ? colors.greenText : colors.secondary}>{code}</T>
              </Action>
            );
          })}
        </Row>
      </View>

      {/* Full Currencies List */}
      <Label>ALL ISO 4217 CURRENCIES ({filtered.length})</Label>
      <View style={{ maxHeight: 330, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.surfaceAlt, overflow: 'hidden' }}>
        <FlatList
          data={filtered}
          keyExtractor={c => c.code}
          renderItem={({ item: c, index }) => {
            const isSelected = currency === c.code;
            return (
              <Action
                label={`Select ${c.name} (${c.code})`}
                onPress={() => select(c.code)}
                style={{
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  backgroundColor: isSelected ? colors.mint : colors.surface,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderColor: colors.line,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Row style={{ gap: 12, alignItems: 'center', flex: 1 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: isSelected ? colors.surface : colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
                    <T size={14} weight="700" color={isSelected ? colors.greenText : colors.text}>{c.symbol}</T>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Row style={{ gap: 6, alignItems: 'center' }}>
                      <T size={12} weight="700" color={isSelected ? colors.greenText : colors.text}>{c.code}</T>
                      <T size={11} color={colors.secondary} numberOfLines={1}>· {c.name}</T>
                    </Row>
                    <T size={10} color={colors.muted} style={{ marginTop: 2 }}>Sample: {formatMoney(125000, c.code)}</T>
                  </View>
                </Row>
                {isSelected && (
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="checkmark" size={14} color="#FFF" />
                  </View>
                )}
              </Action>
            );
          }}
        />
      </View>
    </View>
  );
}

function GoalForm({ goal }: { goal?: Goal }) {
  const { colors, saveGoal, currencyConfig } = useFinance();
  const [name, setName] = useState(goal?.name || '');
  const [amount, setAmount] = useState(goal ? String(goal.target) : '');
  const [date, setDate] = useState(goal?.date || '2027-01-01');
  const [icon, setIcon] = useState(goal?.icon || 'flag-outline');
  const [error, setError] = useState('');

  const save = () => {
    if (!name.trim()) return setError('Give your goal a name that means something to you.');
    const n = Number(amount.replace(/,/g, ''));
    if (!Number.isFinite(n) || n <= 0) return setError('Enter a target amount greater than zero.');
    if (goal && n < goal.saved) return setError(`Your target can’t be lower than the ${money(goal.saved)} you’ve already saved.`);
    if (!validDate(date)) return setError('Use a valid target date in YYYY-MM-DD format.');
    if (date < '2026-09-19') return setError('Choose a date today or in the future.');
    saveGoal({ id: goal?.id || `g-${Date.now()}`, name: name.trim(), target: n, saved: goal?.saved || 0, date, icon, image: goal?.image });
  };

  return (
    <View>
      <T size={13} color={colors.secondary} style={{ marginBottom: 25, lineHeight: 22 }}>
        A big adventure or a little peace of mind. Start with what matters to you.
      </T>
      <Field label="Goal name" value={name} onChangeText={setName} placeholder="What are you looking forward to?" />
      <Field label={`Target amount · ${currencyConfig.code}`} value={amount} onChangeText={setAmount} placeholder="6,000" keyboardType="decimal-pad" />
      <Field label="Target date · YYYY-MM-DD" value={date} onChangeText={setDate} placeholder="2027-01-01" maxLength={10} />
      <Label>Make it yours</Label>
      <Row style={{ flexWrap: 'wrap', marginBottom: 27 }}>
        {['flag-outline', 'airplane-outline', 'shield-checkmark-outline', 'home-outline', 'laptop-outline', 'gift-outline', 'car-outline'].map(i => (
          <Action
            key={i}
            label={i.replace('-outline', '')}
            onPress={() => setIcon(i)}
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              backgroundColor: icon === i ? colors.mint : colors.surfaceAlt,
              borderWidth: 1,
              borderColor: icon === i ? colors.green : colors.line,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Icon name={i} size={22} color={icon === i ? colors.greenText : colors.secondary} />
          </Action>
        ))}
      </Row>
      <ErrorText error={error} />
      <Button title={goal ? 'Save your goal' : 'Create your goal'} icon="checkmark" onPress={save} />
    </View>
  );
}

function FundGoal({ goal }: { goal: Goal }) {
  const { colors, fundGoal, balance, savings, currencyConfig } = useFinance();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const available = Math.max(0, balance - savings);

  const save = () => {
    const n = Number(amount.replace(/,/g, ''));
    if (!Number.isFinite(n) || n <= 0) return setError('Choose an amount greater than zero.');
    if (n > available) return setError(`You have ${money(available, 2)} of your balance available to allocate.`);
    fundGoal(goal.id, Math.round(n * 100) / 100);
  };

  return (
    <View>
      <View style={{ alignItems: 'center', paddingVertical: 20 }}>
        <View style={{ width: 60, height: 60, borderRadius: 19, backgroundColor: colors.mint, justifyContent: 'center', alignItems: 'center' }}>
          <Icon name={goal.icon} size={27} color={colors.greenText} />
        </View>
        <T size={22} weight="700" style={{ marginTop: 16 }}>{goal.name}</T>
        <T size={12} color={colors.secondary} style={{ marginTop: 6 }}>{money(Math.max(0, goal.target - goal.saved))} until you make it happen.</T>
      </View>
      <Progress value={(goal.saved / goal.target) * 100} style={{ marginVertical: 15 }} />
      <Row style={{ justifyContent: 'space-between', marginBottom: 24 }}>
        <T size={11} weight="600">{money(goal.saved)} saved</T>
        <T size={11} color={colors.secondary}>{money(goal.target)} goal</T>
      </Row>
      <Field label={`Contribution · ${currencyConfig.code}`} value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" autoFocus />
      <Row style={{ marginBottom: 24 }}>
        {[50, 100, 250, 500].map(n => (
          <Action
            key={n}
            onPress={() => setAmount(String(n))}
            style={{
              flex: 1,
              padding: 12,
              alignItems: 'center',
              backgroundColor: amount === String(n) ? colors.mint : colors.surfaceAlt,
              borderRadius: 9,
              borderWidth: 1,
              borderColor: amount === String(n) ? colors.green : colors.line,
            }}
          >
            <T size={12} weight="600" color={amount === String(n) ? colors.greenText : colors.text}>{money(n)}</T>
          </Action>
        ))}
      </Row>
      <ErrorText error={error} />
      <Button title="Add to my goal" icon="add" onPress={save} />
      <T size={10} color={colors.secondary} style={{ textAlign: 'center', marginTop: 14, lineHeight: 18 }}>
        {money(available, 2)} available to allocate. This updates your local savings plan; no money is transferred.
      </T>
    </View>
  );
}

function BudgetForm() {
  const { colors, budget, spent, update, setOverlay, notify, currencyConfig } = useFinance();
  const [amount, setAmount] = useState(String(budget));
  const [error, setError] = useState('');

  return (
    <View>
      <T size={13} color={colors.secondary} style={{ lineHeight: 22, marginBottom: 25 }}>
        A budget isn’t a restriction. It’s a little more confidence in every decision.
      </T>
      <Field label={`Monthly spending budget · ${currencyConfig.code}`} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" autoFocus />
      <Card style={{ padding: 18, marginBottom: 23, backgroundColor: colors.mint }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={11} color={colors.secondary}>Spent this September</T>
          <T size={14} weight="700">{money(spent, 2)}</T>
        </Row>
        <T size={11} color={colors.secondary} style={{ marginTop: 10 }}>Category budgets will adjust proportionally to your monthly total.</T>
      </Card>
      <ErrorText error={error} />
      <Button
        title="Save my budget"
        icon="checkmark"
        onPress={() => {
          const n = Number(amount.replace(/,/g, ''));
          if (!Number.isFinite(n) || n <= 0) return setError('Enter a valid monthly budget greater than zero.');
          update({ budget: n });
          setOverlay(null);
          notify('Budget updated. A plan that works for you.');
        }}
      />
    </View>
  );
}

function Profile() {
  const { colors, name, theme, notifications, currencyConfig, update, notify, reset, setOverlay } = useFinance();
  const [editedName, setEditedName] = useState(name);
  const [showSecurity, setShowSecurity] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [error, setError] = useState('');

  if (showCurrencyPicker) {
    return (
      <View>
        <Action
          label="Back to profile"
          onPress={() => setShowCurrencyPicker(false)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 }}
        >
          <Icon name="arrow-back" size={16} color={colors.greenText} />
          <T size={12} weight="700" color={colors.greenText}>Back to profile</T>
        </Action>
        <CurrencyPicker onClose={() => setShowCurrencyPicker(false)} />
      </View>
    );
  }

  return (
    <View>
      <Row style={{ marginBottom: 27 }}>
        <View style={{ width: 61, height: 61, borderRadius: 23, backgroundColor: '#ECE5D7', alignItems: 'center', justifyContent: 'center' }}>
          <T size={21} weight="700" color="#7C6949">{name[0]?.toUpperCase()}A</T>
        </View>
        <View>
          <T size={20} weight="700">{name} Anderson</T>
          <Pill label="Spenloft workspace" style={{ marginTop: 5 }} />
        </View>
      </Row>

      <Field label="What should we call you?" value={editedName} onChangeText={setEditedName} placeholder="Your first name" maxLength={24} />
      <ErrorText error={error} />
      {editedName !== name && (
        <Button
          title="Save name"
          small
          onPress={() => {
            if (!editedName.trim()) return setError('Enter a name to continue.');
            update({ name: editedName.trim() });
            setError('');
            notify('Looking good. Profile updated.');
          }}
          style={{ marginBottom: 20 }}
        />
      )}

      <Label>Appearance</Label>
      <Row style={{ padding: 4, backgroundColor: colors.line, borderRadius: 10, marginBottom: 26 }}>
        {(['light', 'dark', 'system'] as const).map(t => (
          <Action
            key={t}
            label={`${t[0].toUpperCase() + t.slice(1)} theme`}
            onPress={() => update({ theme: t })}
            style={{ flex: 1, paddingVertical: 13, backgroundColor: theme === t ? colors.surface : 'transparent', borderRadius: 8, alignItems: 'center', gap: 5 }}
          >
            <Icon name={t === 'light' ? 'sunny-outline' : t === 'dark' ? 'moon-outline' : 'phone-portrait-outline'} size={19} color={theme === t ? colors.greenText : colors.secondary} />
            <T size={11} weight="600" color={theme === t ? colors.greenText : colors.secondary}>{t[0].toUpperCase() + t.slice(1)}</T>
          </Action>
        ))}
      </Row>

      <Card style={{ paddingHorizontal: 17 }}>
        <Row style={{ paddingVertical: 17, justifyContent: 'space-between' }}>
          <View>
            <T size={12} weight="600">In-app reminders</T>
            <T size={10} color={colors.secondary} style={{ marginTop: 3 }}>Keep upcoming payments in sight</T>
          </View>
          <Switch value={notifications} onValueChange={v => update({ notifications: v })} trackColor={{ true: '#16845F', false: colors.line }} thumbColor="#FFFFFF" />
        </Row>

        {/* Currency selection row */}
        <Action
          label="Change default currency"
          onPress={() => setShowCurrencyPicker(true)}
          style={{ paddingVertical: 17, borderTopWidth: 1, borderColor: colors.line, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <View style={{ flex: 1, marginRight: 10 }}>
            <T size={12} weight="600">Primary display currency</T>
            <T size={10} color={colors.secondary} style={{ marginTop: 2 }}>
              {currencyConfig.name} ({currencyConfig.symbol}) · Affects all displays
            </T>
          </View>
          <Row style={{ gap: 6, alignItems: 'center' }}>
            <View style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: 6, backgroundColor: colors.mint }}>
              <T size={11} weight="700" color={colors.greenText}>{currencyConfig.symbol} {currencyConfig.code}</T>
            </View>
            <Icon name="chevron-forward" size={15} color={colors.secondary} />
          </Row>
        </Action>

        <Action
          onPress={() => setShowSecurity(!showSecurity)}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 17, borderTopWidth: 1, borderColor: colors.line }}
        >
          <Row style={{ gap: 8 }}>
            <Icon name="lock-closed-outline" size={16} color={colors.greenText} />
            <T size={12} weight="600">Privacy & your data</T>
          </Row>
          <Icon name={showSecurity ? 'chevron-up' : 'chevron-down'} size={15} color={colors.secondary} />
        </Action>
        {showSecurity && (
          <T size={11} color={colors.secondary} style={{ lineHeight: 20, marginBottom: 18 }}>
            This is a local finance companion. Transactions, budgets, goals, and preferences are stored securely on this device using local storage. Changing display currency does not alter or convert your recorded transaction amounts. Resetting the demo restores initial sample data with INR default.
          </T>
        )}
      </Card>

      <View style={{ marginTop: 25 }}>
        <T size={10} weight="700" color={colors.secondary} style={{ letterSpacing: 1, marginBottom: 12 }}>WORKSPACE</T>
        {confirmReset ? (
          <Card style={{ padding: 17 }}>
            <T size={12} weight="700">Restore the original demo?</T>
            <T size={11} color={colors.secondary} style={{ marginVertical: 10 }}>
              This restores default demo transactions, goals, and resets primary currency to INR (₹).
            </T>
            <Row style={{ gap: 10 }}>
              <Button secondary title="Keep my changes" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
              <Button title="Reset demo" onPress={() => { reset(); setOverlay(null); }} style={{ flex: 1 }} />
            </Row>
          </Card>
        ) : (
          <Button secondary title="Reset demo data" icon="refresh-outline" onPress={() => setConfirmReset(true)} />
        )}
      </View>

      <T size={10} color={colors.muted} style={{ textAlign: 'center', marginTop: 25 }}>
        Spenloft · Intentional spending. Effortless clarity.
      </T>
    </View>
  );
}

function Upcoming({ isNotifications = false }: { isNotifications?: boolean }) {
  const { colors, notifications, update, upcomingBills, toggleBillPaid, openPacePilot } = useFinance();
  if (isNotifications && !notifications) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: 35, gap: 17 }}>
        <Icon name="notifications-off-outline" size={40} color={colors.secondary} />
        <T size={20} weight="700">A little quiet time.</T>
        <T size={12} color={colors.secondary} style={{ textAlign: 'center', lineHeight: 21 }}>
          Your in-app reminders are paused. You can bring them back whenever you’re ready.
        </T>
        <Button title="Turn on reminders" onPress={() => update({ notifications: true })} />
      </View>
    );
  }
  const totalUpcoming = (upcomingBills || []).filter(u => !u.isPaid).reduce((s, u) => s + u.amount, 0);
  return (
    <View>
      <Card style={{ padding: 19, backgroundColor: colors.mint, marginBottom: 21 }}>
        <Row>
          <Icon name={isNotifications ? 'leaf-outline' : 'calendar-outline'} size={23} color={colors.greenText} />
          <View style={{ flex: 1 }}>
            <T size={14} weight="700">{isNotifications ? 'You’re on a good path.' : 'No surprises. Just clear planning.'}</T>
            <T size={11} color={colors.secondary} style={{ marginTop: 6, lineHeight: 19 }}>
              {isNotifications ? 'Keep your upcoming payments in sight and make room for what matters.' : 'These commitments are factored directly into your PacePilot Safe-to-Spend daily allowance.'}
            </T>
          </View>
        </Row>
      </Card>
      <Label>SCHEDULED COMMITMENTS</Label>
      {(upcomingBills || []).map(u => (
        <Action key={u.id} onPress={() => toggleBillPaid(u.id)} style={{ borderBottomWidth: 1, borderColor: colors.line, paddingVertical: 18 }}>
          <Row>
            <MerchantIcon
              merchant={u.merchant}
              category={u.category}
              size={44}
              style={{ opacity: u.isPaid ? 0.5 : 1 }}
            />
            <View style={{ flex: 1 }}>
              <T size={13} weight="700" style={{ textDecorationLine: u.isPaid ? 'line-through' : 'none' }}>{u.merchant}</T>
              <T size={11} color={colors.secondary} style={{ marginTop: 3 }}>
                {u.dueDate ? `Due ${new Date(u.dueDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : u.date} · {u.isPaid ? 'Paid' : 'Pending autopay'}
              </T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T size={14} weight="700" color={u.isPaid ? colors.muted : colors.text}>{money(u.amount, 2)}</T>
              <Row style={{ gap: 4, alignItems: 'center', marginTop: 2 }}>
                <Icon name={u.isPaid ? 'checkmark-circle' : 'time-outline'} size={12} color={u.isPaid ? colors.greenText : colors.secondary} />
                <T size={10} color={u.isPaid ? colors.greenText : colors.secondary}>{u.isPaid ? 'Paid' : 'Reserved'}</T>
              </Row>
            </View>
          </Row>
        </Action>
      ))}
      <Row style={{ justifyContent: 'space-between', paddingVertical: 20 }}>
        <T size={12} color={colors.secondary}>Total upcoming reserved</T>
        <T size={20} weight="700">{money(totalUpcoming, 2)}</T>
      </Row>
      <Button title="Check PacePilot Safe-to-Spend" icon="compass-outline" secondary onPress={openPacePilot} />
      <T size={10} color={colors.muted} style={{ textAlign: 'center', marginTop: 15 }}>
        Tap any commitment to toggle paid status and refresh PacePilot.
      </T>
    </View>
  );
}

function SpendLab({ initialAmount, initialCategory, initialName }: { initialAmount?: number; initialCategory?: Category; initialName?: string }) {
  const { colors, dark, simulate, addTransaction, pacePilot, currencyConfig } = useFinance();
  const [amount, setAmount] = useState(initialAmount ? String(initialAmount) : '350');
  const [name, setName] = useState(initialName || 'Weekend Getaway');
  const [category, setCategory] = useState<Category>(initialCategory || 'Shopping');
  const numAmount = Number(amount.replace(/,/g, '')) || 0;
  const sim = simulate({ name: name || 'Planned Purchase', amount: numAmount, category });
  const [committing, setCommitting] = useState(false);

  const commitToLedger = () => {
    if (committing || numAmount <= 0) return;
    setCommitting(true);
    addTransaction({
      merchant: name.trim() || 'Planned Purchase',
      category,
      amount: -numAmount,
      date: pacePilot.referenceDate || '2026-09-19',
      method: 'Visa •• 4242',
      note: 'Simulated in SpendLab and committed to ledger',
    });
  };

  return (
    <View>
      <T size={12} color={colors.secondary} style={{ marginBottom: 18, lineHeight: 20 }}>
        Test a purchase before spending. See the exact impact on your daily pace, monthly budget, and cash reserves without modifying your real financial data.
      </T>
      <Label>PLANNED PURCHASE AMOUNT · {currencyConfig.code}</Label>
      <Row style={{ borderBottomWidth: 1, borderColor: colors.line, marginBottom: 16, gap: 5, paddingBottom: 8 }}>
        <T size={36} weight="500" color={colors.muted}>{currencyConfig.symbol}</T>
        <TextInput
          accessibilityLabel="Hypothetical purchase amount"
          value={amount}
          onChangeText={v => setAmount(v.replace(/[^0-9.]/g, ''))}
          placeholder="0.00"
          placeholderTextColor={colors.muted}
          keyboardType="decimal-pad"
          style={{ flex: 1, fontSize: 38, fontFamily: 'Manrope_600SemiBold', color: colors.text, outlineWidth: 0 } as any}
        />
      </Row>
      <Row style={{ gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
        {[75, 150, 350, 750, 1500].map(val => (
          <Action
            key={val}
            onPress={() => setAmount(String(val))}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 8,
              backgroundColor: amount === String(val) ? colors.mint : colors.surfaceAlt,
              borderWidth: 1,
              borderColor: amount === String(val) ? colors.green : colors.line,
            }}
          >
            <T size={11} weight="600" color={amount === String(val) ? colors.greenText : colors.secondary}>
              {money(val)}
            </T>
          </Action>
        ))}
      </Row>
      <Field label="What are you thinking of buying?" value={name} onChangeText={setName} placeholder="e.g. Flight tickets or new gear" />
      <Label>Category</Label>
      <Row style={{ flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
        {categories.filter(c => c !== 'Income').map(c => (
          <Action
            key={c}
            onPress={() => setCategory(c)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: category === c ? colors.green : colors.line,
              backgroundColor: category === c ? colors.mint : colors.surfaceAlt,
            }}
          >
            <Icon name={categoryMeta[c].icon} size={13} color={category === c ? colors.greenText : colors.secondary} />
            <T size={10} weight="600" color={category === c ? colors.greenText : colors.secondary}>{c}</T>
          </Action>
        ))}
      </Row>
      {numAmount > 0 && (
        <Card
          style={{
            padding: 18,
            backgroundColor: dark ? '#13231B' : '#F6FAF7',
            borderColor: sim.affordability === 'unaffordable' ? '#B84539' : sim.isBudgetOver ? '#A47C37' : colors.green,
            marginBottom: 20,
          }}
        >
          <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <T size={12} weight="800" color={colors.greenText} style={{ letterSpacing: 0.8 }}>SIMULATION RESULTS</T>
            <Pill
              label={sim.verdictBadge}
              color={sim.affordability === 'unaffordable' ? '#B84539' : sim.affordability === 'strained' ? '#A47C37' : colors.greenText}
              bg={sim.affordability === 'unaffordable' ? '#FCEBEA' : sim.affordability === 'strained' ? '#FCF4E7' : colors.mint}
            />
          </Row>
          <T size={15} weight="700" style={{ marginBottom: 4 }}>{sim.verdictTitle}</T>
          <T size={11} color={colors.secondary} style={{ lineHeight: 18, marginBottom: 14 }}>{sim.verdictSummary}</T>
          <View style={{ backgroundColor: colors.surface, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: colors.line, gap: 10 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T size={11} color={colors.secondary}>Daily Safe-to-Spend</T>
              <Row style={{ gap: 6, alignItems: 'center' }}>
                <T size={11} color={colors.muted} style={{ textDecorationLine: 'line-through' }}>{money(sim.currentDailyPace, 2)}</T>
                <Icon name="arrow-forward" size={11} color={colors.secondary} />
                <T size={12} weight="700" color={colors.greenText}>{money(sim.projectedDailyPace, 2)} / day</T>
              </Row>
            </Row>
            <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: colors.line, paddingTop: 10 }}>
              <T size={11} color={colors.secondary}>Projected Cash Balance</T>
              <Row style={{ gap: 6, alignItems: 'center' }}>
                <T size={11} color={colors.muted} style={{ textDecorationLine: 'line-through' }}>{money(sim.currentBalance, 2)}</T>
                <Icon name="arrow-forward" size={11} color={colors.secondary} />
                <T size={12} weight="700">{money(sim.projectedBalance, 2)}</T>
              </Row>
            </Row>
            <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: colors.line, paddingTop: 10 }}>
              <T size={11} color={colors.secondary}>Remaining Budget</T>
              <Row style={{ gap: 6, alignItems: 'center' }}>
                <T size={11} color={colors.muted} style={{ textDecorationLine: 'line-through' }}>{money(sim.currentBudgetRemaining, 2)}</T>
                <Icon name="arrow-forward" size={11} color={colors.secondary} />
                <T size={12} weight="700" color={sim.isBudgetOver ? '#AA5449' : colors.text}>
                  {sim.isBudgetOver ? `-${money(sim.budgetOverAmount, 2)} over` : money(sim.projectedBudgetRemaining, 2)}
                </T>
              </Row>
            </Row>
          </View>
          <View style={{ marginTop: 12, gap: 5 }}>
            {sim.insights.map((msg, i) => (
              <Row key={i} style={{ gap: 6, alignItems: 'flex-start' }}>
                <Icon name="checkmark-circle-outline" size={13} color={colors.greenText} style={{ marginTop: 2 }} />
                <T size={10} color={colors.secondary} style={{ flex: 1, lineHeight: 16 }}>{msg}</T>
              </Row>
            ))}
          </View>
        </Card>
      )}
      <View style={{ gap: 10, marginTop: 4 }}>
        <Button
          title={numAmount > 0 ? `Commit ${money(numAmount, 2)} as Real Expense` : 'Enter an amount to simulate'}
          icon="checkmark-circle"
          disabled={numAmount <= 0 || committing}
          onPress={commitToLedger}
        />
        <Button secondary title="Reset Simulation" icon="refresh-outline" onPress={() => { setAmount(''); setName(''); }} />
      </View>
      <T size={10} color={colors.muted} style={{ textAlign: 'center', marginTop: 14 }}>
        SpendLab calculations are isolated. Your actual transactions and balances are not modified until you commit.
      </T>
    </View>
  );
}

function PacePilotDetail() {
  const { colors, dark, pacePilot, upcomingBills, toggleBillPaid, setOverlay } = useFinance();
  return (
    <View>
      <Card style={{ padding: 20, backgroundColor: dark ? '#13211B' : colors.mint, marginBottom: 20 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <T size={10} weight="800" color={colors.greenText} style={{ letterSpacing: 1.2 }}>HOW PACEPILOT WORKS</T>
          <Pill label={`${pacePilot.daysRemaining} days left`} icon="time-outline" />
        </Row>
        <T size={34} weight="700" color={colors.greenText} style={{ letterSpacing: -1.2, marginTop: 8 }}>
          {money(pacePilot.recommendedDaily, 2)}
          <T size={13} color={colors.secondary}> / day</T>
        </T>
        <T size={11} color={colors.secondary} style={{ marginTop: 6, lineHeight: 18 }}>
          Calculated from your liquid balance after reserving scheduled bills and safety buffer, divided by {pacePilot.daysRemaining} days until expected income on {new Date(pacePilot.nextIncomeDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.
        </T>
      </Card>
      <Label>SCHEDULED BILL COMMITMENTS</Label>
      <View style={{ marginBottom: 20 }}>
        {(upcomingBills || []).map(b => (
          <Action
            key={b.id}
            onPress={() => toggleBillPaid(b.id)}
            style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 12 }}
          >
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: b.isPaid ? colors.surfaceAlt : b.bg, alignItems: 'center', justifyContent: 'center', opacity: b.isPaid ? 0.5 : 1 }}>
              <Icon name={b.icon} size={18} color={b.isPaid ? colors.muted : b.color} />
            </View>
            <View style={{ flex: 1 }}>
              <T size={12} weight="700" style={{ textDecorationLine: b.isPaid ? 'line-through' : 'none' }}>{b.merchant}</T>
              <T size={10} color={colors.secondary}>
                {b.dueDate ? `Due ${new Date(b.dueDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : b.date} · {b.isPaid ? 'Marked as Paid' : 'Reserved in PacePilot'}
              </T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T size={13} weight="700" color={b.isPaid ? colors.muted : colors.text}>{money(b.amount, 2)}</T>
              <Row style={{ gap: 4, alignItems: 'center', marginTop: 2 }}>
                <Icon name={b.isPaid ? 'checkmark-circle' : 'ellipse-outline'} size={12} color={b.isPaid ? colors.greenText : colors.muted} />
                <T size={9} color={b.isPaid ? colors.greenText : colors.muted}>{b.isPaid ? 'Paid' : 'Pending'}</T>
              </Row>
            </View>
          </Action>
        ))}
      </View>
      <Card style={{ padding: 14, backgroundColor: colors.surfaceAlt, marginBottom: 20, gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={11} color={colors.secondary}>Committed Upcoming Bills</T>
          <T size={12} weight="700">{money(pacePilot.committedUpcoming, 2)}</T>
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={11} color={colors.secondary}>Safety Cushion Protected</T>
          <T size={12} weight="700">{money(pacePilot.safetyCushion, 2)}</T>
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={11} color={colors.secondary}>Discretionary Pool</T>
          <T size={12} weight="700" color={colors.greenText}>{money(pacePilot.discretionaryFund, 2)}</T>
        </Row>
      </Card>
      <Button title="Test a Purchase in SpendLab" icon="flask-outline" onPress={() => setOverlay({ type: 'spendlab' })} />
    </View>
  );
}

function OverlayBody({ overlay }: { overlay: NonNullable<Overlay> }) {
  switch (overlay.type) {
    case 'add':
      return <TransactionForm kind={overlay.kind} />;
    case 'edit':
      return <TransactionForm transaction={overlay.transaction} />;
    case 'transaction':
      return <TransactionDetail transaction={overlay.transaction} />;
    case 'currency':
      return <CurrencyPicker />;
    case 'goal':
      return <GoalForm goal={overlay.goal} />;
    case 'fund':
      return <FundGoal goal={overlay.goal} />;
    case 'budget':
      return <BudgetForm />;
    case 'profile':
      return <Profile />;
    case 'notifications':
      return <Upcoming isNotifications />;
    case 'upcoming':
      return <Upcoming />;
    case 'spendlab':
      return <SpendLab initialAmount={overlay.initialAmount} initialCategory={overlay.initialCategory} initialName={overlay.initialName} />;
    case 'pacepilot':
      return <PacePilotDetail />;
    default:
      return null;
  }
}

export function Overlays() {
  const { overlay, setOverlay, colors, dark, toast, width, height } = useFinance();
  const wide = width >= 650;
  const title =
    overlay?.type === 'add'
      ? 'A little moment of clarity.'
      : overlay?.type === 'edit'
      ? 'Edit transaction.'
      : overlay?.type === 'transaction'
      ? 'The details, all here.'
      : overlay?.type === 'currency'
      ? 'Choose display currency'
      : overlay?.type === 'goal'
      ? overlay.goal
        ? 'Make it your own.'
        : 'Something to look forward to.'
      : overlay?.type === 'fund'
      ? 'One step closer.'
      : overlay?.type === 'budget'
      ? 'A plan that fits your life.'
      : overlay?.type === 'profile'
      ? 'A space that’s yours.'
      : overlay?.type === 'notifications'
      ? 'Your little heads-up.'
      : overlay?.type === 'spendlab'
      ? 'SpendLab · Purchase Simulator'
      : overlay?.type === 'pacepilot'
      ? 'PacePilot · Safe-to-Spend'
      : 'On the horizon';

  return (
    <>
      {!!toast && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: width >= 900 ? 24 : 98,
            alignSelf: 'center',
            backgroundColor: '#163D30',
            paddingHorizontal: 22,
            paddingVertical: 15,
            borderRadius: 13,
            maxWidth: '90%',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 9,
            zIndex: 100,
          }}
        >
          <Icon name="checkmark-circle" size={18} color="#A8E0BF" />
          <T accessibilityLiveRegion="polite" size={12} color="#FFFFFF">{toast}</T>
        </View>
      )}

      <Modal visible={!!overlay} transparent animationType="fade" onRequestClose={() => setOverlay(null)} statusBarTranslucent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{
            flex: 1,
            backgroundColor: '#081B1766',
            justifyContent: wide ? 'center' : 'flex-end',
            alignItems: 'center',
            padding: wide ? 20 : 0,
            ...(Platform.OS === 'web' ? { backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' } : {}),
          } as any}
        >
          <Pressable accessibilityLabel="Close dialog" onPress={() => setOverlay(null)} style={{ position: 'absolute', inset: 0 }} />
          <SafeAreaView
            edges={wide ? [] : ['bottom']}
            style={{
              width: wide ? Math.min(540, width - 40) : '100%',
              maxHeight: height * (wide ? 0.9 : 0.94),
              borderRadius: wide ? 22 : 24,
              borderBottomLeftRadius: wide ? 22 : 0,
              borderBottomRightRadius: wide ? 22 : 0,
              backgroundColor: colors.surface,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: colors.line,
              ...(Platform.OS === 'web'
                ? {
                    boxShadow: dark
                      ? '0 24px 48px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.4)'
                      : '0 24px 48px rgba(8, 27, 23, 0.18), 0 4px 12px rgba(8, 27, 23, 0.08)',
                  }
                : {}),
            } as any}
          >
            {!wide && <View style={{ width: 36, height: 4, backgroundColor: colors.line, borderRadius: 3, alignSelf: 'center', marginTop: 10 }} />}
            <Row style={{ justifyContent: 'space-between', paddingHorizontal: 25, paddingVertical: 20, borderBottomWidth: 1, borderColor: colors.line }}>
              <T accessibilityRole="header" size={18} weight="700" style={{ flex: 1, letterSpacing: -0.35 }}>{title}</T>
              <Action label="Close dialog" onPress={() => setOverlay(null)} style={{ width: 31, height: 31, backgroundColor: colors.surfaceAlt, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="close" size={18} color={colors.secondary} />
              </Action>
            </Row>
            <FlatList
              key={overlay ? overlay.type + (overlay.type === 'goal' ? overlay.goal?.id || '' : overlay.type === 'edit' ? overlay.transaction.id : '') : 'closed'}
              data={overlay ? [overlay] : []}
              renderItem={({ item }) => <OverlayBody overlay={item} />}
              keyExtractor={item => item.type}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: 25, paddingBottom: 30 }}
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
