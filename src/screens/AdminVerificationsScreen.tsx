import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, PrimaryButton, SecondaryButton, StatusChip } from '../components/ui';
import { EmptyState } from '../components/fields';
import { formatDateTime, formatINR } from '../utils/format';

export function AdminVerificationsScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { proofs, reviewProof } = useStore();
  const navigation = useNavigation<NativeStackNavigationProp<never>>();
  const [busyId, setBusyId] = useState<string | null>(null);

  const pending = proofs.filter((p) => p.status === 'pending');
  const reviewed = proofs.filter((p) => p.status !== 'pending');

  const act = async (id: string, decision: 'approved' | 'rejected') => {
    setBusyId(id);
    try {
      await reviewProof(id, decision, decision === 'approved' ? 'Verified against bank record.' : 'Could not verify payment.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons
          name="arrow-back"
          size={24}
          color={theme.textPrimary}
          onPress={() => navigation.goBack()}
          style={{ marginRight: spacing.md }}
        />
        <Text style={{ color: theme.textPrimary, fontSize: 22, fontWeight: '800' }}>Verify Payments</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: theme.textSecondary, fontSize: 14, marginBottom: spacing.lg }}>
          {pending.length} proof{pending.length === 1 ? '' : 's'} awaiting review
        </Text>

        {pending.map((p) => (
          <Card key={p.id} style={{ marginBottom: spacing.lg }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
              <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '800' }}>Flat {p.flatNumber}</Text>
              <StatusChip status={p.status} />
            </View>
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Paid by {p.paidBy}</Text>
            <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: '800', marginVertical: spacing.sm }}>
              {formatINR(p.amount)}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12 }}>UTR {p.utrNumber}</Text>
            <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
              Submitted {formatDateTime(p.submittedAt)}
            </Text>
            {p.note ? (
              <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: spacing.sm, fontStyle: 'italic' }}>
                “{p.note}”
              </Text>
            ) : null}
            {p.receiptImage ? (
              <View
                style={{
                  marginTop: spacing.md,
                  height: 120,
                  borderRadius: 12,
                  backgroundColor: theme.surfaceAlt,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: theme.textMuted, fontSize: 12 }}>Receipt photo attached</Text>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg }}>
              <View style={{ flex: 1 }}>
                <PrimaryButton label="Approve" tone="success" busy={busyId === p.id} onPress={() => void act(p.id, 'approved')} />
              </View>
              <View style={{ flex: 1 }}>
                <SecondaryButton label="Reject" tone="error" onPress={() => void act(p.id, 'rejected')} />
              </View>
            </View>
          </Card>
        ))}

        {pending.length === 0 ? (
          <EmptyState title="All caught up" hint="No payment proofs awaiting verification." />
        ) : null}

        {reviewed.length > 0 ? (
          <>
            <Text style={{ color: theme.textSecondary, fontSize: 14, marginTop: spacing.lg, marginBottom: spacing.md }}>
              Recently reviewed
            </Text>
            {reviewed.map((p) => (
              <Card key={p.id} style={{ marginBottom: spacing.md }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>Flat {p.flatNumber}</Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                      {formatINR(p.amount)} · {p.utrNumber}
                    </Text>
                  </View>
                  <StatusChip status={p.status} />
                </View>
              </Card>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
