import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, radius, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, PrimaryButton, SectionHeader } from '../components/ui';
import type { UserRole } from '../types';
import { isMockMode } from '../services/api';

const ROLES: Array<{ role: UserRole; label: string; hint: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { role: 'admin', label: 'Society Admin', hint: 'Verify payments, ledger, reminders', icon: 'shield-checkmark' },
  { role: 'owner', label: 'Flat Owner', hint: 'Track rent & maintenance dues', icon: 'home' },
  { role: 'tenant', label: 'Tenant', hint: 'Pay dues, raise repair tickets', icon: 'people' },
];

export function ProfileScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { user, societyName, switchRole, signOut } = useStore();
  const [switching, setSwitching] = useState(false);

  if (!user) return null;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', marginBottom: spacing.xxl }}>
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              backgroundColor: theme.primaryContainer,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: theme.primary, fontSize: 30, fontWeight: '800' }}>
              {user.name.charAt(0)}
            </Text>
          </View>
          <Text style={{ color: theme.textPrimary, fontSize: 20, fontWeight: '800', marginTop: spacing.md }}>
            {user.name}
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 2 }}>
            Flat {user.flatNumber}, Block {user.block}
          </Text>
        </View>

        <Card style={{ marginBottom: spacing.xl }}>
          <InfoRow icon="call" label="Phone" value={`+91 ${user.phone}`} />
          <InfoRow icon="mail" label="Email" value={user.email} />
          <InfoRow icon="business" label="Society" value={societyName} />
          <InfoRow
            icon="cloud"
            label="Data mode"
            value={isMockMode ? 'Demo (offline)' : 'Live backend'}
          />
        </Card>

        <SectionHeader title="Switch role" />
        <View style={{ gap: spacing.md }}>
          {ROLES.map((r) => {
            const active = user.role === r.role;
            return (
              <Card
                key={r.role}
                onPress={() => {
                  if (active) return;
                  setSwitching(true);
                  switchRole(r.role);
                  setTimeout(() => setSwitching(false), 400);
                }}
                style={{
                  borderColor: active ? theme.primary : theme.border,
                  borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: active ? theme.primary : theme.surfaceAlt,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name={r.icon} size={20} color={active ? theme.onPrimary : theme.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 15 }}>
                      {r.label} {active ? '· current' : ''}
                    </Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>{r.hint}</Text>
                  </View>
                  {active ? <Ionicons name="checkmark-circle" size={22} color={theme.primary} /> : null}
                </View>
              </Card>
            );
          })}
        </View>

        <View style={{ height: spacing.xxl }} />
        <PrimaryButton label="Sign out" tone="error" onPress={signOut} disabled={switching} />
      </ScrollView>
    </View>
  );
}

function InfoRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
      }}
    >
      <Ionicons name={icon} size={18} color={theme.textMuted} />
      <Text style={{ color: theme.textSecondary, fontSize: 13, flex: 1 }}>{label}</Text>
      <Text style={{ color: theme.textPrimary, fontSize: 14, fontWeight: '600', flex: 2, textAlign: 'right' }} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
