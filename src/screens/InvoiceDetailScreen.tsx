import React, { useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import QRCode from 'react-native-qrcode-svg';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, radius, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, Chip, PrimaryButton, SecondaryButton, StatusChip } from '../components/ui';
import { FieldRow, TextField } from '../components/fields';
import { SOCIETY_PAYEE_NAME, SOCIETY_UPI_ID } from '../config';
import { buildUpiUri } from '../utils/upi';
import { formatDate, formatINR } from '../utils/format';
import { generateMockUTR } from '../utils/upi';
import type { RootStackParamList } from '../navigation-types';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoiceDetail'>;

export function InvoiceDetailScreen({ route }: Props) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { invoices, user, societyName, submitProof, proofs } = useStore();

  const invoice = invoices.find((i) => i.id === route.params.invoiceId);
  const existingProof = useMemo(
    () => proofs.find((p) => p.invoiceId === route.params.invoiceId && p.status !== 'rejected'),
    [proofs, route.params.invoiceId],
  );

  const [utr, setUtr] = useState('');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!invoice || !user) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top + spacing.xl }}>
        <Text style={{ color: theme.textSecondary, padding: spacing.xl }}>Invoice not found.</Text>
      </View>
    );
  }

  const rent = invoice.rentAmount;
  const maint = invoice.maintenanceAmount;
  const late = invoice.lateFee;
  const total = rent + maint + late;
  const outstanding = Math.max(total - invoice.paidAmount, 0);

  const upiUri = buildUpiUri({
    payeeUpiId: SOCIETY_UPI_ID,
    payeeName: societyName || SOCIETY_PAYEE_NAME,
    amount: outstanding,
    note: `${invoice.periodLabel} dues Flat ${invoice.flatNumber}`,
    referenceId: invoice.id,
  });

  const copyUpiId = async () => {
    await Clipboard.setStringAsync(SOCIETY_UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openUpiApp = async () => {
    try {
      await Linking.openURL(upiUri);
    } catch {
      setError('No UPI app found on this device. Pay via QR or copy the UPI ID.');
    }
  };

  const pickImage = async (fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Permission needed to attach a receipt photo.');
      return;
    }
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: true })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.6, allowsEditing: true, mediaTypes: ['images'] });
    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    const finalUtr = utr.trim() || generateMockUTR();
    if (utr.trim().length > 0 && utr.trim().length < 8) {
      setError('Enter the full UTR / reference number (or leave empty to auto-fill).');
      return;
    }
    setBusy(true);
    try {
      await submitProof({
        invoiceId: invoice.id,
        flatNumber: invoice.flatNumber,
        paidBy: user.name,
        amount: outstanding,
        utrNumber: finalUtr,
        receiptImage: photoUri,
        note: note.trim(),
      });
      navigation.goBack();
    } catch {
      setError('Could not submit proof. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: spacing.md }}>
        <Text style={{ color: theme.textPrimary, fontSize: 22, fontWeight: '800' }}>Invoice</Text>
        <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 2 }}>
          {invoice.periodLabel} · Flat {invoice.flatNumber}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600' }}>AMOUNT DUE</Text>
            <StatusChip status={invoice.status} />
          </View>
          <Text style={{ color: theme.textPrimary, fontSize: 34, fontWeight: '800', marginTop: spacing.sm }}>
            {formatINR(outstanding, true)}
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>Due {formatDate(invoice.dueDate)}</Text>
          <View style={{ height: spacing.md }} />
          <FieldRow label="Rent" value={rent > 0 ? formatINR(rent) : '—'} />
          <FieldRow label="Maintenance" value={formatINR(maint)} />
          <FieldRow label="Late fee" value={late > 0 ? formatINR(late) : '—'} />
          <View style={{ height: spacing.sm }} />
          <FieldRow label="Total" value={formatINR(total, true)} />
        </Card>

        <View style={{ height: spacing.lg }} />

        {invoice.status === 'paid' ? (
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Ionicons name="checkmark-circle" size={28} color={theme.success} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>Payment received</Text>
                <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                  {invoice.utrNumber ? `Ref ${invoice.utrNumber}` : ''} · {invoice.paymentMethod}
                </Text>
              </View>
            </View>
          </Card>
        ) : existingProof ? (
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md }}>
              <Ionicons name="hourglass" size={24} color={theme.warning} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>Proof under review</Text>
                <Text style={{ color: theme.textMuted, fontSize: 12 }}>Admin will verify shortly.</Text>
              </View>
              <Chip label={existingProof.status === 'approved' ? 'Approved' : 'Pending'} kind={existingProof.status === 'approved' ? 'success' : 'warning'} />
            </View>
            <FieldRow label="UTR" value={existingProof.utrNumber} />
            <FieldRow label="Amount" value={formatINR(existingProof.amount)} />
          </Card>
        ) : (
          <>
            <Card>
              <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: spacing.md }}>
                Pay via UPI
              </Text>
              <View style={{ alignItems: 'center', paddingVertical: spacing.lg, backgroundColor: theme.surfaceAlt, borderRadius: radius.lg }}>
                <QRCode
                  value={upiUri}
                  size={190}
                  backgroundColor={theme.isDark ? '#FFFFFF' : '#FFFFFF'}
                  color={theme.isDark ? '#0B1220' : '#0B1220'}
                />
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: spacing.md, textAlign: 'center', paddingHorizontal: spacing.xl }}>
                  Scan with any UPI app · exact amount auto-filled
                </Text>
              </View>
              <View style={{ height: spacing.lg }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.surfaceAlt, borderRadius: radius.md, padding: spacing.md }}>
                <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                  {SOCIETY_UPI_ID}
                </Text>
                <Text
                  onPress={copyUpiId}
                  style={{ color: theme.primary, fontWeight: '800', fontSize: 13 }}
                >
                  {copied ? 'Copied' : 'Copy'}
                </Text>
              </View>
              <View style={{ height: spacing.lg }} />
              <PrimaryButton label="Open UPI app (GPay / PhonePe / Paytm)" onPress={openUpiApp} />
            </Card>

            <View style={{ height: spacing.lg }} />

            <Card>
              <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: spacing.md }}>
                Submit payment proof
              </Text>
              <TextField
                label="UTR / reference number"
                placeholder="e.g. UTR1234567890 (leave blank to auto-fill)"
                value={utr}
                onChangeText={setUtr}
                autoCapitalize="characters"
              />
              <TextField label="Note (optional)" placeholder="Anything the admin should know" value={note} onChangeText={setNote} multiline />
              <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>
                Receipt photo
              </Text>
              <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md }}>
                <View style={{ flex: 1 }}>
                  <SecondaryButton label="Camera" onPress={() => void pickImage(true)} />
                </View>
                <View style={{ flex: 1 }}>
                  <SecondaryButton label="Gallery" onPress={() => void pickImage(false)} />
                </View>
              </View>
              {photoUri ? (
                <View
                  style={{
                    borderRadius: radius.md,
                    overflow: 'hidden',
                    marginBottom: spacing.md,
                    alignItems: 'flex-end',
                  }}
                >
                  <Text
                    onPress={() => setPhotoUri(null)}
                    style={{ color: theme.error, fontWeight: '700', fontSize: 12, padding: spacing.sm }}
                  >
                    Remove photo
                  </Text>
                  <View
                    style={{
                      width: '100%',
                      height: 160,
                      borderRadius: radius.md,
                      backgroundColor: theme.surfaceAlt,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>Receipt attached</Text>
                  </View>
                </View>
              ) : null}
              {error ? (
                <Text style={{ color: theme.error, fontSize: 13, marginBottom: spacing.md }}>{error}</Text>
              ) : null}
              <PrimaryButton label="Submit for verification" onPress={handleSubmit} busy={busy} />
            </Card>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
});
