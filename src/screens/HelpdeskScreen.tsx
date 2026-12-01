import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';

import { useAppTheme, radius, spacing } from '../theme';
import { useStore } from '../store/store';
import { Card, PrimaryButton, SecondaryButton, StatusChip } from '../components/ui';
import { EmptyState, TextField } from '../components/fields';
import { formatDateTime } from '../utils/format';
import type { RootStackParamList } from '../navigation-types';

const CATEGORIES = ['Plumbing', 'Electrical', 'Lift', 'Cleanliness', 'Security', 'Other'];

export function HelpdeskScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { tickets, user, addTicket } = useStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Plumbing');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';

  const pickImage = async (fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Permission needed to attach a photo.');
      return;
    }
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: true })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.6, allowsEditing: true, mediaTypes: ['images'] });
    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const submit = async () => {
    setError(null);
    if (!title.trim() || !description.trim()) {
      setError('Please add a title and description.');
      return;
    }
    setBusy(true);
    try {
      await addTicket({ title: title.trim(), category, description: description.trim(), priority, photoUri });
      setTitle('');
      setDescription('');
      setPhotoUri(null);
      setShowForm(false);
    } catch {
      setError('Could not raise the ticket. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: spacing.xl, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: '800' }}>Helpdesk</Text>
        <Text
          onPress={() => setShowForm((s) => !s)}
          style={{ color: theme.primary, fontSize: 14, fontWeight: '700' }}
        >
          {showForm ? 'Cancel' : '+ New ticket'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        {showForm ? (
          <Card style={{ marginBottom: spacing.xl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg }}>
              <Ionicons name="construct" size={20} color={theme.primary} />
              <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '700' }}>Raise a repair request</Text>
            </View>
            <TextField label="Issue title" placeholder="e.g. Bathroom tap leaking" value={title} onChangeText={setTitle} />
            <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>Category</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', marginBottom: spacing.lg }}>
              {CATEGORIES.map((c) => (
                <Text
                  key={c}
                  onPress={() => setCategory(c)}
                  style={{
                    color: category === c ? theme.onPrimary : theme.textSecondary,
                    backgroundColor: category === c ? theme.primary : theme.surfaceAlt,
                    borderRadius: 999,
                    paddingHorizontal: spacing.md,
                    paddingVertical: 6,
                    fontSize: 12,
                    fontWeight: '700',
                    overflow: 'hidden',
                  }}
                >
                  {c}
                </Text>
              ))}
            </View>
            <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm }}>Priority</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg }}>
              {(['low', 'medium', 'high'] as const).map((p) => (
                <Text
                  key={p}
                  onPress={() => setPriority(p)}
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    color: priority === p ? theme.onPrimary : theme.textSecondary,
                    backgroundColor: priority === p ? theme.primary : theme.surfaceAlt,
                    borderRadius: radius.md,
                    paddingVertical: spacing.sm,
                    fontSize: 12,
                    fontWeight: '700',
                    overflow: 'hidden',
                    textTransform: 'capitalize',
                  }}
                >
                  {p}
                </Text>
              ))}
            </View>
            <TextField
              label="Describe the problem"
              placeholder="What exactly is broken, since when, where?"
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg }}>
              <View style={{ flex: 1 }}>
                <SecondaryButton label="Camera" onPress={() => void pickImage(true)} />
              </View>
              <View style={{ flex: 1 }}>
                <SecondaryButton label="Gallery" onPress={() => void pickImage(false)} />
              </View>
            </View>
            {photoUri ? (
              <Text style={{ color: theme.success, fontSize: 13, marginBottom: spacing.md }}>Photo attached.</Text>
            ) : null}
            {error ? <Text style={{ color: theme.error, fontSize: 13, marginBottom: spacing.md }}>{error}</Text> : null}
            <PrimaryButton label="Submit ticket" onPress={submit} busy={busy} />
          </Card>
        ) : null}

        {tickets.length === 0 && !showForm ? (
          <EmptyState title="No tickets yet" hint="Raise one with the + New ticket button." />
        ) : null}

        {tickets.map((t) => (
          <Card key={t.id} style={{ marginBottom: spacing.md }} onPress={() => navigation.navigate('TicketDetail', { ticketId: t.id })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.textPrimary, fontSize: 15, fontWeight: '700' }} numberOfLines={1}>
                  {t.title}
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                  {t.category} · Flat {t.flatNumber} · {formatDateTime(t.createdAt)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <StatusChip status={t.status} />
                {t.priority === 'high' ? (
                  <Text style={{ color: theme.error, fontSize: 11, fontWeight: '700' }}>HIGH PRIORITY</Text>
                ) : null}
              </View>
            </View>
            {isAdmin ? (
              <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700', marginTop: spacing.md }}>
                Tap to manage status →
              </Text>
            ) : null}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
