import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAppTheme, radius, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, Chip, PrimaryButton, SectionHeader, StatusChip } from '../components/ui';
import { formatCompactINR, formatDate, formatINR } from '../utils/format';
import type { Invoice } from '../types';
import type { RootStackParamList } from '../navigation-types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function StatCard({ label, value, tone, icon }: { label: string; value: string; tone: 'success' | 'warning' | 'primary' | 'error'; icon: keyof typeof Ionicons.glyphMap }) {
  const theme = useAppTheme();
  const color =
    tone === 'success' ? theme.success : tone === 'warning' ? theme.warning : tone === 'error' ? theme.error : theme.primary;
  const bg =
    tone === 'success' ? theme.successContainer : tone === 'warning' ? theme.warningContainer : tone === 'error' ? theme.errorContainer : theme.primaryContainer;
  return (
    <View style={{ flex: 1, backgroundColor: bg, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name={icon} size={14} color={color} />
        <Text style={{ color, fontSize: 11, fontWeight: '700', flexShrink: 1 }}>{label}</Text>
      </View>
      <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: '800' }} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function PendingInvoiceCard({ invoice }: { invoice: Invoice }) {
  const theme = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const total = invoice.rentAmount + invoice.maintenanceAmount + invoice.lateFee - invoice.paidAmount;
  const overdue = invoice.status === 'overdue';
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: '600' }}>
            {invoice.periodLabel} dues · Flat {invoice.flatNumber}
          </Text>
          <Text style={{ color: theme.textPrimary, fontSize: 26, fontWeight: '800', marginTop: 4 }}>
            {formatINR(total)}
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
            Due {formatDate(invoice.dueDate)}
          </Text>
        </View>
        <Chip label={overdue ? 'Overdue' : 'Due soon'} kind={overdue ? 'error' : 'warning'} />
      </View>
      <View style={{ height: spacing.lg }} />
      <PrimaryButton label="Pay now" onPress={() => navigation.navigate('InvoiceDetail', { invoiceId: invoice.id })} />
    </Card>
  );
}

function AdminDashboard() {
  const theme = useAppTheme();
  const { dashboard, transactions, societyName, invoices } = useStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const overdue = invoices.filter((i) => i.status === 'overdue');

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{greeting()}, Admin</Text>
      <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: '800', marginTop: 2 }}>
        {societyName}
      </Text>

      <View style={{ height: spacing.xl }} />

      <Card>
        <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: '700' }}>MONTHLY COLLECTION</Text>
        <Text style={{ color: theme.textPrimary, fontSize: 32, fontWeight: '800', marginTop: 4 }}>
          {formatCompactINR(dashboard.totalCollected)}
        </Text>
        <Text style={{ color: theme.textMuted, fontSize: 12 }}>
          of {formatCompactINR(dashboard.totalBilled)} billed · {dashboard.collectionRate}% collected
        </Text>
        <View style={{ height: 10, borderRadius: radius.full, backgroundColor: theme.surfaceAlt, marginTop: spacing.md, overflow: 'hidden' }}>
          <View
            style={{
              width: `${dashboard.collectionRate}%`,
              backgroundColor: theme.primary,
              height: '100%',
              borderRadius: radius.full,
            }}
          />
        </View>
      </Card>

      <View style={{ height: spacing.md }} />

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <StatCard label="PENDING" value={formatCompactINR(dashboard.totalPending)} tone="warning" icon="hourglass" />
        <StatCard label="EXPENSES" value={formatCompactINR(dashboard.societyExpenses)} tone="error" icon="cart" />
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.md }}>
        <StatCard label="FLATS PAID" value={`${dashboard.paidCount}/${dashboard.flatCount}`} tone="success" icon="checkmark-done" />
        <StatCard label="OPEN PROOFS" value={String(invoices.filter((i) => i.status === 'submitted').length)} tone="primary" icon="document-text" />
      </View>

      <View style={{ height: spacing.xxl }} />

      <SectionHeader title="Collection status" />
      <Card>
        {overdue.length === 0 ? (
          <Text style={{ color: theme.textSecondary, fontSize: 14 }}>All flats are up to date. 🎉</Text>
        ) : (
          overdue.map((inv) => (
            <View key={inv.id} style={{ paddingVertical: spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 14 }}>Flat {inv.flatNumber}</Text>
                <StatusChip status={inv.status} />
              </View>
              <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                {formatINR(inv.rentAmount + inv.maintenanceAmount + inv.lateFee)} · due {formatDate(inv.dueDate)}
              </Text>
            </View>
          ))
        )}
        <View style={{ height: spacing.md }} />
        <PrimaryButton label="Send WhatsApp reminders" onPress={() => navigation.navigate('Reminders', {})} />
      </Card>

      <View style={{ height: spacing.xxl }} />

      <SectionHeader title="Recent transactions" />
      <Card>
        {transactions.slice(0, 6).map((t) => (
          <View key={t.id} style={{ paddingVertical: spacing.sm + 2 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: theme.textPrimary, fontWeight: '600', fontSize: 14 }} numberOfLines={1}>
                {t.direction === 'in' ? `Flat ${t.flatNumber}` : t.label}
              </Text>
              <Text
                style={{
                  color: t.direction === 'in' ? theme.success : theme.error,
                  fontWeight: '800',
                  fontSize: 14,
                }}
              >
                {t.direction === 'in' ? '+' : '−'}
                {formatINR(t.amount)}
              </Text>
            </View>
            <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
              {t.method} · {formatDate(t.at)}
            </Text>
          </View>
        ))}
        {transactions.length === 0 ? (
          <Text style={{ color: theme.textMuted, fontSize: 14 }}>No transactions yet.</Text>
        ) : null}
      </Card>
    </ScrollView>
  );
}

function ResidentDashboard() {
  const theme = useAppTheme();
  const { user, invoices, transactions } = useStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const mine = useMemo(
    () => invoices.filter((i) => i.flatNumber === user?.flatNumber),
    [invoices, user],
  );
  const pending = mine.find((i) => i.status === 'pending' || i.status === 'overdue' || i.status === 'submitted');
  const paidThisYear = mine.filter((i) => i.status === 'paid').reduce((s, i) => s + i.paidAmount, 0);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{greeting()},</Text>
      <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: '800', marginTop: 2 }}>
        {user?.name.split(' ')[0]} · Flat {user?.flatNumber}
      </Text>

      <View style={{ height: spacing.xl }} />

      {pending ? (
        <PendingInvoiceCard invoice={pending} />
      ) : (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ backgroundColor: theme.successContainer, borderRadius: radius.full, padding: spacing.md }}>
              <Ionicons name="checkmark-circle" size={26} color={theme.success} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.textPrimary, fontWeight: '800', fontSize: 16 }}>All dues cleared</Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>You're all settled for this month.</Text>
            </View>
          </View>
        </Card>
      )}

      <View style={{ height: spacing.lg }} />

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <StatCard label="PAID THIS YEAR" value={formatCompactINR(paidThisYear)} tone="success" icon="checkmark-done" />
        <StatCard label="OPEN INVOICES" value={String(mine.filter((i) => i.status !== 'paid').length)} tone="warning" icon="receipt" />
      </View>

      <View style={{ height: spacing.xxl }} />

      <SectionHeader title="My invoices" />
      <Card>
        {mine.length === 0 ? (
          <Text style={{ color: theme.textMuted, fontSize: 14 }}>No invoices yet.</Text>
        ) : (
          mine.slice(0, 4).map((inv) => (
            <View key={inv.id} style={{ paddingVertical: spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 14 }}>{inv.periodLabel}</Text>
                <StatusChip status={inv.status} />
              </View>
              <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                {formatINR(inv.rentAmount + inv.maintenanceAmount + inv.lateFee)} · due {formatDate(inv.dueDate)}
              </Text>
            </View>
          ))
        )}
      </Card>

      <View style={{ height: spacing.xxl }} />

      <SectionHeader title="Recent activity" />
      <Card>
        {transactions.slice(0, 5).map((t) => (
          <View key={t.id} style={{ paddingVertical: spacing.sm + 2 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: theme.textPrimary, fontWeight: '600', fontSize: 14 }} numberOfLines={1}>
                {t.label}
              </Text>
              <Text style={{ color: theme.success, fontWeight: '800', fontSize: 14 }}>{formatINR(t.amount)}</Text>
            </View>
            <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
              {t.method} · {formatDate(t.at)}
            </Text>
          </View>
        ))}
        {transactions.length === 0 ? (
          <Text style={{ color: theme.textMuted, fontSize: 14 }}>Nothing here yet.</Text>
        ) : null}
      </Card>
    </ScrollView>
  );
}

export function HomeScreen() {
  const { user } = useStore();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  if (!user) return null;
  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      {user.role === 'admin' ? <AdminDashboard /> : <ResidentDashboard />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
});
