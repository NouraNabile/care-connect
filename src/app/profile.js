import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import Avatar from '../components/Avatar';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { getProfile, updateProfile } from '../services/profileService';
import { initialsOf } from '../utils/avatar';
import { normalizePhone } from '../utils/phone';
import { COLORS } from '../constants/theme';

// My Profile: the doctor edits their own data. (Photo upload and "change password" come later.)
export default function Profile() {
  const router = useRouter();
  const { data, loading, error, reload } = useAsync(getProfile, []);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data); // the form starts as a copy of what the server sent
  }, [data]);

  const dirty = !!form && JSON.stringify(form) !== JSON.stringify(data);
  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const save = async () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (form.phone && !normalizePhone(form.phone)) e.phone = 'Enter a valid mobile number (01XXXXXXXXX)';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        specialty: form.specialty.trim(),
        phone: form.phone ? normalizePhone(form.phone) : '',
        email: form.email.trim(),
        clinicName: form.clinicName.trim(),
      });
      await reload();
      Alert.alert('Saved', 'Your profile was updated.');
    } catch (err) {
      Alert.alert('Could not save', err?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <GreenHeader title="My Profile" onBack={() => router.back()} />
      <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {loading && !form ? (
          <LoadingState />
        ) : error && !form ? (
          <ErrorState onRetry={reload} />
        ) : (
          <>
            <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={{ alignItems: 'center', marginBottom: 20 }}>
                <Avatar initials={initialsOf(form.name.replace(/^dr\.?\s+/i, ''))} color={COLORS.green} size={80} />
              </View>
              <FormField icon="person-outline" label="Full name" required value={form.name} onChangeText={set('name')} placeholder="Dr. Full Name" error={errors.name} />
              <FormField icon="medkit-outline" label="Specialty" value={form.specialty} onChangeText={set('specialty')} placeholder="e.g. Dentist" />
              <FormField icon="call-outline" label="Mobile" value={form.phone} onChangeText={set('phone')} placeholder="01XXXXXXXXX" keyboardType="phone-pad" error={errors.phone} />
              <FormField icon="mail-outline" label="Email" value={form.email} onChangeText={set('email')} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
              <FormField icon="business-outline" label="Clinic name" value={form.clinicName} onChangeText={set('clinicName')} placeholder="Clinic name" />
            </ScrollView>
            <SafeAreaView edges={['bottom']} style={styles.footer}>
              <PrimaryButton title={saving ? 'Saving...' : 'Save Changes'} disabled={!dirty || saving} onPress={save} />
            </SafeAreaView>
          </>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: 4, overflow: 'hidden' },
  footer: { paddingHorizontal: 16, paddingBottom: 8, paddingTop: 8, backgroundColor: COLORS.white },
});
