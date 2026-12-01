import React, { useMemo, useState } from 'react';
import { ScrollView, TextInput, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAppTheme, radius, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, PrimaryButton, SectionHeader, StatusChip } from '../components/ui';
import { EmptyState } from '../components/fields';
import { formatDate, formatCompactINR, formatINR } from '../utils/format';

type LedgerFilter = 'flats' | 'expenses';

export function AdminLedgerScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { invoices, expenses, dashboard } = useStore();
  const navigation = useNavigation<NativeStackNavigationProp<never>>();

  const [filter, setFilter] = useState<LedgerFilter>('flats');

  const netPosition = dashboard.totalCollected - dashboard.societyExpenses;

  const flatRows = useMemo(
    () =>
      [...invoices].sort((a, b) => {
        const order = { overdue: 0, submitted: 1, pending: 2, paid: 3 } as const;
        return order[a.status] - order[b.status];
      }),
    [invoices],
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: '800', paddingHorizontal: spacing.xl }}>
        Society Ledger
      </Text>

      <View style={{ flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xl, marginTop: spacing.lg }}>
        {(['flats', 'expenses'] as const).map((f) => (
          <Text
            key={f}
            onPress={() => setFilter(f)}
            style={{
              color: filter === f ? theme.onPrimary : theme.textSecondary,
              backgroundColor: filter === f ? theme.primary : theme.surface,
              borderColor: filter === f ? theme.primary : theme.border,
              borderWidth: 1,
              borderRadius: 999,
              paddingHorizontal: spacing.lg,
              paddingVertical: 6,
              fontSize: 13,
              fontWeight: '700',
              overflow: 'hidden',
            }}
          >
            {f === 'flats' ? 'Flat-wise status' : 'Expenses'}
          </Text>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1, backgroundColor: theme.successContainer, borderRadius: radius.lg, padding: spacing.md }}>
            <Text style={{ color: theme.success, fontSize: 11, fontWeight: '700' }}>COLLECTED</Text>
            <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: '800' }}>
              {formatCompactINR(dashboard.totalCollected)}
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: theme.warningContainer, borderRadius: radius.lg, padding: spacing.md }}>
            <Text style={{ color: theme.warning, fontSize: 11, fontWeight: '700' }}>PENDING</Text>
            <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: '800' }}>
              {formatCompactINR(dashboard.totalPending)}
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: theme.primaryContainer, borderRadius: radius.lg, padding: spacing.md }}>
            <Text style={{ color: theme.primary, fontSize: 11, fontWeight: '700' }}>NET</Text>
            <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: '800' }}>
              {formatCompactINR(netPosition)}
            </Text>
          </View>
        </View>

        <View style={{ height: spacing.xl }} />

        {filter === 'flats' ? (
          <>
            <SectionHeader title="Flat-wise paid / unpaid" />
            <Card>
              {flatRows.map((inv) => (
                <View key={inv.id} style={{ paddingVertical: spacing.sm + 2 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 14 }}>
                      Flat {inv.flatNumber}
                    </Text>
                    <StatusChip status={inv.status} />
                  </View>
                  <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                    {inv.tenantName} · {formatINR(inv.rentAmount + inv.maintenanceAmount + inv.lateFee)} · due{' '}
                    {formatDate(inv.dueDate)}
                  </Text>
                </View>
              ))}
              {flatRows.length === 0 ? <EmptyState title="No invoices yet" /> : null}
            </Card>

            <View style={{ height: spacing.lg }} />
            <PrimaryButton label="Verify payment proofs" onPress={() => navigation.navigate('AdminVerifications' as never)} />
          </>
        ) : (
          <>
            <SectionHeader title="Society expenses" />
            <Card>
              {expenses.map((e) => (
                <View key={e.id} style={{ paddingVertical: spacing.sm + 2 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                      {e.category}
                    </Text>
                    <Text style={{ color: theme.error, fontWeight: '800', fontSize: 14 }}>
                      −{formatINR(e.amount)}
                    </Text>
                  </View>
                  <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                    {e.description} · {formatDate(e.spentAt)}
                  </Text>
                </View>
              ))}
              {expenses.length === 0 ? <EmptyState title="No expenses logged" /> : null}
            </Card>
            <View style={{ height: spacing.lg }} />
            <ExpenseForm />
          </>
        )}
      </ScrollView>
    </View>
  );
}

function ExpenseForm() {
  const theme = useAppTheme();
  const { addExpense, user } = useStore();
  const [category, setCategory] = useState('Housekeeping');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const numericAmount = Number(amount.replace(/[^\d]/g, ''));

  const submit = async () => {
    if (!description.trim() || !numericAmount) return;
    setBusy(true);
    try {
      await addExpense({ category, description: description.trim(), amount: numericAmount, spentBy: user?.name ?? 'Admin' });
      setDescription('');
      setAmount('');
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md }}>
        <Ionicons name="add-circle" size={20} color={theme.primary} />
        <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '700' }}>Log an expense</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg, flexWrap: 'wrap' }}>
        {['Housekeeping', 'Electricity', 'Repairs', 'Security', 'Other'].map((c) => (
          <Text
            key={c}
            onPress={() => setCategory(c)}
            style={{
              color: category === c ? theme.onPrimary : theme.textSecondary,
              backgroundColor: category === c ? theme.primary : theme.surfaceAlt,
              borderRadius: 999,
              paddingHorizontal: spacing.md,
              paddingVertical: 6,
              fontSize: 12,
              fontWeight: '700',
              overflow: 'hidden',
            }}
          >
            {c}
          </Text>
        ))}
      </View>
      <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>
        Description
      </Text>
      <TextInput
        placeholder="What was this expense for?"
        placeholderTextColor={theme.textMuted}
        value={description}
        onChangeText={setDescription}
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1.5,
          borderRadius: radius.md,
          color: theme.textPrimary,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          fontSize: 15,
          marginBottom: spacing.lg,
        }}
      />
      <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>
        Amount (₹)
      </Text>
      <TextInput
        placeholder="0"
        placeholderTextColor={theme.textMuted}
        keyboardType="number-pad"
        value={amount}
        onChangeText={(t) => setAmount(t.replace(/[^\d]/g, ''))}
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1.5,
          borderRadius: radius.md,
          color: theme.textPrimary,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          fontSize: 15,
          marginBottom: spacing.lg,
        }}
      />
      {numericAmount > 0 ? (
        <Text style={{ color: theme.textMuted, fontSize: 12, marginBottom: spacing.md }}>
          {formatINR(numericAmount)}
        </Text>
      ) : null}
      {done ? <Text style={{ color: theme.success, fontSize: 13, marginBottom: spacing.md }}>Expense logged.</Text> : null}
      <PrimaryButton label="Save expense" onPress={submit} busy={busy} disabled={!description.trim() || !numericAmount} />
    </Card>
  );
}
