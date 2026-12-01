import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, radius, spacing } from '../theme';
import { useStore } from '../store/store';
import { OtpInput, TextField } from '../components/fields';
import { PrimaryButton, SecondaryButton } from '../components/ui';
import type { UserRole } from '../types';

const ROLE_OPTIONS: Array<{ role: UserRole; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { role: 'admin', label: 'Society Admin', icon: 'shield-checkmark' },
  { role: 'owner', label: 'Flat Owner', icon: 'home' },
  { role: 'tenant', label: 'Tenant', icon: 'people' },
];

export function LoginScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { signInWithOtp, signInWithEmail, signingIn } = useStore();

  const [method, setMethod] = useState<'otp' | 'email'>('otp');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('owner');
  const [error, setError] = useState<string | null>(null);

  const phoneValid = phone.replace(/\D/g, '').length === 10;

  const handleSendOtp = () => {
    setError(null);
    setOtpSent(true);
  };

  const handleVerifyOtp = async () => {
    setError(null);
    try {
      await signInWithOtp(phone.replace(/\D/g, ''), otp);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not verify OTP.');
    }
  };

  const handleEmailLogin = async () => {
    setError(null);
    try {
      await signInWithEmail(email.trim(), role);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign in.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: spacing.xl,
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.xl,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: 'center', marginBottom: spacing.xxl }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 24,
              backgroundColor: theme.primary,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: spacing.lg,
            }}
          >
            <Ionicons name="business" size={36} color={theme.onPrimary} />
          </View>
          <Text style={{ color: theme.textPrimary, fontSize: 26, fontWeight: '800' }}>
            SocietySaathi
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 14, marginTop: spacing.sm, textAlign: 'center' }}>
            Rent & maintenance, sorted in one place
          </Text>
        </View>

        <View
          style={{
            backgroundColor: theme.surface,
            borderRadius: radius.xl,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.border,
            padding: spacing.xl,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: theme.surfaceAlt,
              borderRadius: radius.full,
              padding: 4,
              marginBottom: spacing.xl,
            }}
          >
            {(['otp', 'email'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => {
                  setMethod(m);
                  setError(null);
                }}
                style={{
                  flex: 1,
                  paddingVertical: spacing.sm + 2,
                  borderRadius: radius.full,
                  backgroundColor: method === m ? theme.primary : 'transparent',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: method === m ? theme.onPrimary : theme.textSecondary,
                    fontWeight: '700',
                    fontSize: 13,
                  }}
                >
                  {m === 'otp' ? 'Mobile OTP' : 'Email'}
                </Text>
              </Pressable>
            ))}
          </View>

          {method === 'otp' ? (
            otpSent ? (
              <>
                <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: spacing.md }}>
                  Enter the 6-digit code
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 13, marginBottom: spacing.lg }}>
                  Sent to +91 {phone}. Demo code: 123456
                </Text>
                <OtpInput onChange={setOtp} />
                <View style={{ height: spacing.xl }} />
                <PrimaryButton
                  label="Verify & sign in"
                  onPress={handleVerifyOtp}
                  disabled={otp.length !== 6}
                  busy={signingIn}
                />
                <View style={{ height: spacing.md }} />
                <SecondaryButton
                  label="Change number"
                  tone="neutral"
                  onPress={() => {
                    setOtpSent(false);
                    setOtp('');
                  }}
                />
              </>
            ) : (
              <>
                <TextField
                  label="Mobile number"
                  keyboardType="phone-pad"
                  placeholder="98765 00000"
                  value={phone}
                  onChangeText={(t) => setPhone(t.replace(/[^\d\s]/g, ''))}
                  maxLength={12}
                />
                {error ? (
                  <Text style={{ color: theme.error, fontSize: 13, marginBottom: spacing.md }}>{error}</Text>
                ) : null}
                <PrimaryButton label="Send OTP" onPress={handleSendOtp} disabled={!phoneValid} />
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: spacing.lg, textAlign: 'center' }}>
                  Demo: 9876500001 (Admin) · 9876500002 (Owner) · 9876500004 (Tenant)
                </Text>
              </>
            )
          ) : (
            <>
              <TextField
                label="Email address"
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
              />
              <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>
                Continue as
              </Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl }}>
                {ROLE_OPTIONS.map((opt) => {
                  const active = role === opt.role;
                  return (
                    <Pressable
                      key={opt.role}
                      onPress={() => setRole(opt.role)}
                      style={{
                        flex: 1,
                        alignItems: 'center',
                        gap: spacing.xs,
                        paddingVertical: spacing.md,
                        borderRadius: radius.md,
                        borderWidth: 1.5,
                        borderColor: active ? theme.primary : theme.border,
                        backgroundColor: active ? theme.primaryContainer : theme.surface,
                      }}
                    >
                      <Ionicons name={opt.icon} size={20} color={active ? theme.primary : theme.textMuted} />
                      <Text
                        style={{
                          color: active ? theme.primary : theme.textSecondary,
                          fontSize: 11,
                          fontWeight: '700',
                          textAlign: 'center',
                        }}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {error ? (
                <Text style={{ color: theme.error, fontSize: 13, marginBottom: spacing.md }}>{error}</Text>
              ) : null}
              <PrimaryButton
                label="Sign in"
                onPress={handleEmailLogin}
                disabled={!email.includes('@')}
                busy={signingIn}
              />
            </>
          )}
        </View>

        <Text style={{ color: theme.textMuted, fontSize: 12, textAlign: 'center', marginTop: spacing.xl }}>
          By continuing you agree to the society terms of use.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
