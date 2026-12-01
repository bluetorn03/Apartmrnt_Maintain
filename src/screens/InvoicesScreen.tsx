import React, { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAppTheme, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, StatusChip } from '../components/ui';
import { EmptyState } from '../components/fields';
import { formatDate, formatINR } from '../utils/format';
import type { Invoice } from '../types';
import type { RootStackParamList } from '../navigation-types';

type Filter = 'all' | 'pending' | 'paid';

export function InvoicesScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { invoices } = useStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    const sorted = [...invoices].sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
    if (filter === 'pending') return sorted.filter((i) => i.status !== 'paid');
    if (filter === 'paid') return sorted.filter((i) => i.status === 'paid');
    return sorted;
  }, [invoices, filter]);

  const total = (inv: Invoice) => inv.rentAmount + inv.maintenanceAmount + inv.lateFee;

  const FILTERS: Array<{ key: Filter; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'paid', label: 'Paid' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: '800', paddingHorizontal: spacing.xl }}>
        Invoices
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xl, marginTop: spacing.lg }}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <FilterPill
              key={f.key}
              label={f.label}
              active={active}
              onPress={() => setFilter(f.key)}
            />
          );
        })}
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.md }}
        ListEmptyComponent={<EmptyState title="No invoices here" hint="Try a different filter." />}
        renderItem={({ item }) => (
          <Card onPress={() => navigation.navigate('InvoiceDetail', { invoiceId: item.id })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1, marginRight: spacing.md }}>
                <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 15 }}>
                  {item.periodLabel} · Flat {item.flatNumber}
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                  Due {formatDate(item.dueDate)} · {item.kind === 'both' ? 'Rent + Maintenance' : item.kind === 'rent' ? 'Rent' : 'Maintenance'}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={{ color: theme.textPrimary, fontWeight: '800', fontSize: 15 }}>
                  {formatINR(total(item))}
                </Text>
                <StatusChip status={item.status} />
              </View>
            </View>
          </Card>
        )}
      />
    </View>
  );
}

function FilterPill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useAppTheme();
  return (
    <Text
      onPress={onPress}
      style={{
        color: active ? theme.onPrimary : theme.textSecondary,
        backgroundColor: active ? theme.primary : theme.surface,
        borderColor: active ? theme.primary : theme.border,
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: spacing.lg,
        paddingVertical: 6,
        fontSize: 13,
        fontWeight: '700',
        overflow: 'hidden',
      }}
    >
      {label}
    </Text>
  );
}
