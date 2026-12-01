import React, { useMemo, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, Chip, PrimaryButton, SecondaryButton } from '../components/ui';
import { EmptyState } from '../components/fields';
import { draftReminder, whatsappShareUrl } from '../utils/reminder';
import { formatDate, formatINR } from '../utils/format';

export function RemindersScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<never>>();
  const { societyName, invoices } = useStore();

  const overdue = useMemo(() => invoices.filter((i) => i.status === 'overdue' || i.status === 'pending'), [invoices]);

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
        <Text style={{ color: theme.textPrimary, fontSize: 22, fontWeight: '800' }}>Smart Reminders</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: theme.textSecondary, fontSize: 14, marginBottom: spacing.lg }}>
          AI-drafted WhatsApp messages for overdue flats. Review, tweak the tone, and share in one tap.
        </Text>

        {overdue.length === 0 ? (
          <EmptyState title="No overdue flats" hint="Every flat is up to date right now." />
        ) : (
          overdue.map((inv, idx) => (
            <ReminderCard
              key={inv.id}
              flatNumber={inv.flatNumber}
              recipientName={inv.tenantName}
              periodLabel={inv.periodLabel}
              amountDue={inv.rentAmount + inv.maintenanceAmount + inv.lateFee}
              dueDate={inv.dueDate}
              variantSeed={idx}
              societyName={societyName}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

function ReminderCard({
  flatNumber,
  recipientName,
  periodLabel,
  amountDue,
  dueDate,
  variantSeed,
  societyName,
}: {
  flatNumber: string;
  recipientName: string;
  periodLabel: string;
  amountDue: number;
  dueDate: string;
  variantSeed: number;
  societyName: string;
}) {
  const theme = useAppTheme();
  const [variant, setVariant] = useState(variantSeed % 3);
  const [sent, setSent] = useState(false);

  const draft = draftReminder({
    recipientName,
    societyName,
    flatNumber,
    amountDue,
    dueDate,
    periodLabel,
    variant,
  });

  const share = async () => {
    const url = whatsappShareUrl('+919876500000', draft);
    try {
      await Linking.openURL(url);
      setSent(true);
      setTimeout(() => setSent(false), 2500);
    } catch {
      await Linking.openURL(`whatsapp://send?text=${encodeURIComponent(draft)}`);
    }
  };

  return (
    <Card style={{ marginBottom: spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
        <View>
          <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '800' }}>Flat {flatNumber}</Text>
          <Text style={{ color: theme.textMuted, fontSize: 12 }}>
            {recipientName} · {formatINR(amountDue)} · due {formatDate(dueDate)}
          </Text>
        </View>
        <Chip label={amountDue > 20000 ? 'High priority' : 'Reminder'} kind={amountDue > 20000 ? 'error' : 'warning'} />
      </View>

      <View
        style={{
          backgroundColor: theme.surfaceAlt,
          borderRadius: 12,
          padding: spacing.md,
          borderLeftWidth: 3,
          borderLeftColor: theme.primary,
        }}
      >
        <Text style={{ color: theme.textPrimary, fontSize: 14, lineHeight: 21 }}>{draft}</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg }}>
        <View style={{ flex: 1 }}>
          <SecondaryButton label="Redraft" onPress={() => setVariant((v) => v + 1)} />
        </View>
        <View style={{ flex: 2 }}>
          <PrimaryButton label={sent ? 'Shared ✓' : 'Share on WhatsApp'} onPress={share} />
        </View>
      </View>
    </Card>
  );
}
