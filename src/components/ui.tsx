import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle, type StyleProp } from 'react-native';
import type { ColorValue } from 'react-native';

import { radius, spacing, type ThemeTokens } from '../theme';

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const { surface, border, shadowColor, isDark } = useThemeColors();
  const base: ViewStyle = {
    backgroundColor: surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: border,
    padding: spacing.lg,
    ...(isDark
      ? {}
      : {
          shadowColor,
          shadowOpacity: 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        }),
  };
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.9 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

type StatusKind = 'success' | 'warning' | 'error' | 'info' | 'neutral';

type ChipColorKey =
  | 'success'
  | 'successContainer'
  | 'warning'
  | 'warningContainer'
  | 'error'
  | 'errorContainer'
  | 'primary'
  | 'primaryContainer'
  | 'textSecondary'
  | 'surfaceAlt';

const statusTokens: Record<StatusKind, { fg: ChipColorKey; bg: ChipColorKey }> = {
  success: { fg: 'success', bg: 'successContainer' },
  warning: { fg: 'warning', bg: 'warningContainer' },
  error: { fg: 'error', bg: 'errorContainer' },
  info: { fg: 'primary', bg: 'primaryContainer' },
  neutral: { fg: 'textSecondary', bg: 'surfaceAlt' },
};

export function Chip({ label, kind = 'neutral' }: { label: string; kind?: StatusKind }) {
  const theme = useThemeColors();
  const token = statusTokens[kind];
  return (
    <View
      style={{
        backgroundColor: theme[token.bg],
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: 4,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: theme[token.fg], fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export function StatusChip({ status }: { status: string }) {
  const map: Record<string, { label: string; kind: StatusKind }> = {
    paid: { label: 'Paid', kind: 'success' },
    submitted: { label: 'Proof submitted', kind: 'warning' },
    pending: { label: 'Pending', kind: 'info' },
    overdue: { label: 'Overdue', kind: 'error' },
    approved: { label: 'Approved', kind: 'success' },
    rejected: { label: 'Rejected', kind: 'error' },
    open: { label: 'Open', kind: 'info' },
    in_progress: { label: 'In progress', kind: 'warning' },
    resolved: { label: 'Resolved', kind: 'success' },
  };
  const conf = map[status] ?? { label: status, kind: 'neutral' as StatusKind };
  return <Chip label={conf.label} kind={conf.kind} />;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  busy,
  tone = 'primary',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  tone?: 'primary' | 'success' | 'error' | 'neutral';
}) {
  const theme = useThemeColors();
  const bg =
    tone === 'primary'
      ? theme.primary
      : tone === 'success'
        ? theme.success
        : tone === 'error'
          ? theme.error
          : theme.textPrimary;
  const fg = tone === 'success' || tone === 'error' ? '#FFFFFF' : theme.onPrimary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: radius.full,
          paddingVertical: spacing.md + 2,
          paddingHorizontal: spacing.xl,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.45 : pressed ? 0.88 : 1,
        },
      ]}
    >
      <Text style={{ color: fg, fontWeight: '700', fontSize: 15 }}>
        {busy ? 'Please wait…' : label}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  tone = 'primary',
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'error' | 'neutral';
}) {
  const theme = useThemeColors();
  const color =
    tone === 'error' ? theme.error : tone === 'neutral' ? theme.textSecondary : theme.primary;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          borderRadius: radius.full,
          paddingVertical: spacing.md + 2,
          paddingHorizontal: spacing.xl,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1.5,
          borderColor: color,
          backgroundColor: 'transparent',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={{ color, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: string; onActionPress?: () => void }) {
  const theme = useThemeColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md }}>
      <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: '700' }}>{title}</Text>
      {action ? (
        <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '600' }}>{action}</Text>
      ) : null}
    </View>
  );
}

// Central hook access so components stay tree-shakeable and typed.
import { useAppTheme } from '../theme';
function useThemeColors(): ThemeTokens {
  return useAppTheme();
}

export { spacing, radius };
