import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import { radius, spacing } from '../theme';
import { useAppTheme } from '../theme';

export function TextField({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string | null }) {
  const theme = useAppTheme();
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor={theme.textMuted}
        {...props}
        style={[
          {
            backgroundColor: theme.surface,
            borderColor: error ? theme.error : theme.border,
            borderWidth: 1.5,
            borderRadius: radius.md,
            color: theme.textPrimary,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            fontSize: 15,
          },
          props.style,
        ]}
      />
      {error ? (
        <Text style={{ color: theme.error, fontSize: 12, marginTop: spacing.sm }}>{error}</Text>
      ) : null}
    </View>
  );
}

export function OtpInput({ length = 6, onChange }: { length?: number; onChange: (code: string) => void }) {
  const [value, setValue] = useState('');
  const theme = useAppTheme();
  return (
    <TextInput
      accessibilityLabel="One time password"
      value={value}
      onChangeText={(t) => {
        const clean = t.replace(/\D/g, '').slice(0, length);
        setValue(clean);
        onChange(clean);
      }}
      keyboardType="number-pad"
      maxLength={length}
      placeholder={'•'.repeat(length)}
      placeholderTextColor={theme.textMuted}
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: 1.5,
        borderRadius: radius.md,
        color: theme.textPrimary,
        fontSize: 24,
        letterSpacing: 12,
        paddingVertical: spacing.md,
        textAlign: 'center',
      }}
    />
  );
}

export function FieldRow({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: spacing.sm + 2,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: theme.border,
      }}
    >
      <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{label}</Text>
      <Text style={{ color: theme.textPrimary, fontSize: 14, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  const theme = useAppTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: spacing.xxxl }}>
      <Text style={{ color: theme.textSecondary, fontSize: 15, fontWeight: '600' }}>{title}</Text>
      {hint ? (
        <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: spacing.sm, textAlign: 'center' }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export function Row({
  left,
  right,
  onPress,
  style,
}: {
  left: React.ReactNode;
  right?: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [{ ...styles.row, ...style }, pressed && { opacity: 0.85 }]}>
        {left}
        {right}
      </Pressable>
    );
  }
  return (
    <View style={[styles.row, style]}>
      {left}
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
