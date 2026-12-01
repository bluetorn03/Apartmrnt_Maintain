import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, PrimaryButton, StatusChip } from '../components/ui';
import { formatDateTime } from '../utils/format';
import type { RootStackParamList } from '../navigation-types';

type Props = NativeStackScreenProps<RootStackParamList, 'TicketDetail'>;

export function TicketDetailScreen({ route }: Props) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { tickets, user, advanceTicket } = useStore();
  const ticket = tickets.find((t) => t.id === route.params.ticketId);

  if (!ticket) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top + spacing.xl }}>
        <Text style={{ color: theme.textSecondary, padding: spacing.xl }}>Ticket not found.</Text>
      </View>
    );
  }

  const nextAction: Record<string, string> = {
    open: 'Start work',
    in_progress: 'Mark resolved',
    resolved: 'Reopen ticket',
  };
  const nextMessage: Record<string, string> = {
    open: 'Work started on this issue.',
    in_progress: 'Issue resolved and verified.',
    resolved: 'Ticket reopened for follow-up.',
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons
            name="arrow-back"
            size={24}
            color={theme.textPrimary}
            onPress={() => navigation.goBack()}
            style={{ marginRight: spacing.md }}
          />
          <Text style={{ color: theme.textPrimary, fontSize: 22, fontWeight: '800' }} numberOfLines={1}>
            {ticket.title}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg }}>
          <StatusChip status={ticket.status} />
          <Text style={{ color: theme.textMuted, fontSize: 13 }}>
            {ticket.category} · {ticket.priority.toUpperCase()} priority
          </Text>
        </View>

        <Card>
          <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600' }}>DESCRIPTION</Text>
          <Text style={{ color: theme.textPrimary, fontSize: 15, lineHeight: 23, marginTop: spacing.sm }}>
            {ticket.description}
          </Text>
          {ticket.photoUri ? (
            <View
              style={{
                marginTop: spacing.md,
                height: 140,
                borderRadius: 12,
                backgroundColor: theme.surfaceAlt,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>Photo attachment</Text>
            </View>
          ) : null}
          <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: spacing.md }}>
            Raised by {ticket.raisedBy} · Flat {ticket.flatNumber} · {formatDateTime(ticket.createdAt)}
          </Text>
        </Card>

        <View style={{ height: spacing.xl }} />

        <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.md }}>
          STATUS UPDATES
        </Text>
        <Card>
          {ticket.updates.map((u, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm + 2 }}>
              <View style={{ alignItems: 'center', paddingTop: 2 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.primary }} />
                {i < ticket.updates.length - 1 ? (
                  <View style={{ width: 2, flex: 1, backgroundColor: theme.border, marginTop: 4 }} />
                ) : null}
              </View>
              <View style={{ flex: 1, paddingBottom: spacing.sm }}>
                <Text style={{ color: theme.textPrimary, fontSize: 14, fontWeight: '600' }}>{u.message}</Text>
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                  {u.by} · {formatDateTime(u.at)}
                </Text>
              </View>
            </View>
          ))}
        </Card>

        {user?.role === 'admin' ? (
          <>
            <View style={{ height: spacing.xl }} />
            <PrimaryButton
              label={nextAction[ticket.status] ?? 'Update'}
              onPress={() => void advanceTicket(ticket.id, nextMessage[ticket.status] ?? 'Status updated.')}
            />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
