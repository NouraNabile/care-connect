import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useNavigation, useLocalSearchParams } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import FormField from '../components/FormField';
import PatientInfoForm from '../components/PatientInfoForm';
import HistoryForm from '../components/HistoryForm';
import SegmentedToggle from '../components/SegmentedToggle';
import DateTimeSheet from '../components/DateTimeSheet';
import SuccessPopup from '../components/SuccessPopup';
import ConfirmModal from '../components/ConfirmModal';
import PrimaryButton from '../components/PrimaryButton';
import InvestigationSection from '../components/InvestigationSection';
import SendLinkModal from '../components/SendLinkModal';
import LinkSentModal from '../components/LinkSentModal';
import { COLORS } from '../constants/theme';
import { formatISODate, formatISOTime } from '../utils/date';
import { emptyForm, validate, toPayload, historyToForm } from '../utils/patientFileForm';
import { normalizePhone } from '../utils/phone';
import { getHistory } from '../services/investigationsService';
import { createVisit } from '../services/visitsService';
import { getPatient } from '../services/patientsService';
import { sendLink } from '../services/linksService';
import { copyText } from '../utils/clipboard';

// "Select Date" shows e.g.  31 May 2026 (10:00AM)
const fmtVisit = (iso) => `${formatISODate(iso)} (${formatISOTime(iso).replace(/\s/g, '')})`;

// Patient File: ONE screen to book a visit and fill the patient's file.
// Opened from the + button on Schedule (and later from a free slot in the Calendar,
// which will pass ?startsAt=<ISO> to pre-fill the date).
export default function PatientFile() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams();

  const [form, setForm] = useState(() => emptyForm(params.startsAt ? String(params.startsAt) : null));
  const [errors, setErrors] = useState({});
  const [tab, setTab] = useState('History');
  const [saving, setSaving] = useState(false);

  const [showPicker, setShowPicker] = useState(false); // date + time slot sheet
  const [showSuccess, setShowSuccess] = useState(false); // "submitted successfully" popup
  const [draft, setDraft] = useState(null); // { id, patientId } once auto-saved to send a link
  const [showSend, setShowSend] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentLink, setSentLink] = useState(null);

  // ---- leaving with unsaved changes: ask first (header back, swipe and Android back all land here) ----
  const initial = useRef(JSON.stringify(form)); // the 'nothing changed yet' snapshot
  const dirty = useRef(false);
  const bypass = useRef(false);
  const pendingAction = useRef(null);
  const [showDiscard, setShowDiscard] = useState(false);
  dirty.current = JSON.stringify(form) !== initial.current;

  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (!dirty.current || bypass.current) return; // nothing to lose, or already confirmed
        e.preventDefault();
        pendingAction.current = e.data.action;
        setShowDiscard(true);
      }),
    [navigation]
  );

  // Opened from a patient's page (?patientId=): start with that patient and their last history filled in.
  // The snapshot is reset afterwards so a pre-filled form is not counted as "unsaved changes".
  useEffect(() => {
    if (!params.patientId) return;
    (async () => {
      try {
        const pid = String(params.patientId);
        const [p, items] = await Promise.all([getPatient(pid), getHistory(pid)]);
        const next = {
          ...emptyForm(form.startsAt),
          patient: { id: p.id, name: p.name, age: String(p.age), phone: p.phone, gender: p.gender, email: p.email || '' },
          history: historyToForm(items),
        };
        initial.current = JSON.stringify(next);
        setForm(next);
      } catch (e) {
        // the doctor can still fill the form by hand
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leave = () => {
    bypass.current = true;
    router.back();
  };

  // ---- form updates (editing a field clears that field's error) ----
  const clear = (keys) =>
    setErrors((e) => {
      const n = { ...e };
      keys.forEach((k) => delete n[k]);
      return n;
    });
  const setPatient = (patch) => {
    setForm((f) => ({ ...f, patient: { ...f.patient, ...patch } }));
    clear(Object.keys(patch));
  };
  const setHistory = (patch) => {
    setForm((f) => ({ ...f, history: { ...f.history, ...patch } }));
    clear(Object.keys(patch));
  };

  // Picking an existing patient fills the person AND loads their last history.
  const pickExisting = async (p) => {
    setForm((f) => ({
      ...f,
      patient: { id: p.id, name: p.name, age: String(p.age), phone: p.phone, gender: p.gender, email: p.email || '' },
    }));
    setErrors({});
    try {
      const items = await getHistory(p.id);
      setForm((f) => ({ ...f, history: historyToForm(items) }));
    } catch (e) {
      // history stays empty - the doctor can still type it
    }
  };

  // ---- final save (the disk icon) ----
  const handleSave = async () => {
    const errs = validate(form, { draft: false });
    setErrors(errs);
    if (Object.keys(errs).length) {
      // errors live in the History form / patient card: make sure they are visible
      const historyKeys = Object.keys(form.history);
      if (tab === 'Investigation' && Object.keys(errs).some((k) => historyKeys.includes(k))) setTab('History');
      return;
    }
    setSaving(true);
    try {
      await createVisit(toPayload(form, { draft: false, visitId: draft?.id }));
      setShowSuccess(true); // closes by itself, then onSuccessDone runs
    } catch (e) {
      // someone else took the chosen time while this form was open: ask for another one
      if (e?.code === 'SLOT_TAKEN') setErrors((x) => ({ ...x, startsAt: 'This time was just taken, please choose another' }));
      Alert.alert('Could not save', e?.message || 'Please check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const onSuccessDone = () => {
    setShowSuccess(false);
    leave(); // assumption: back to where the doctor came from (Schedule)
  };

  // ---- Send Link to Patient: the link needs a saved patient, so save a DRAFT first ----
  const handleSendLinkPress = async () => {
    const errs = validate(form, { draft: true });
    setErrors(errs);
    if (Object.keys(errs).length) {
      Alert.alert('Patient details needed', 'Enter the patient name and a valid mobile number first.');
      return;
    }
    if (!draft) {
      setSending(true);
      try {
        const saved = await createVisit(toPayload(form, { draft: true }));
        setDraft(saved);
        setForm((f) => ({ ...f, patient: { ...f.patient, id: saved.patientId } }));
      } catch (e) {
        Alert.alert('Could not save', e?.message || 'Please try again.');
        return;
      } finally {
        setSending(false);
      }
    }
    setShowSend(true);
  };

  const handleSend = async ({ channel, note }) => {
    setSending(true);
    try {
      const patientId = draft?.patientId || form.patient.id;
      const link = await sendLink(patientId, {
        channel,
        phone: normalizePhone(form.patient.phone),
        email: form.patient.email.trim() || null,
        note,
      });
      if (channel === 'copy') await copyText(link.url);
      setShowSend(false);
      setSentLink(link);
    } catch (e) {
      Alert.alert('Could not send link', e?.message || 'Please try again.');
    } finally {
      setSending(false);
    }
  };

  const p = form.patient;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.white }}>
      <GreenHeader
        title="Patient File"
        onBack={() => router.back()}
        right={
          saving ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <TouchableOpacity onPress={handleSave} hitSlop={10}>
              <Ionicons name="save-outline" size={20} color={COLORS.white} />
            </TouchableOpacity>
          )
        }
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* date + time */}
          <Text style={styles.sectionLabel}>Select Date</Text>
          <FormField
            icon="calendar-outline"
            label="Visit date and time"
            value={form.startsAt ? fmtVisit(form.startsAt) : ''}
            placeholder="Choose Date"
            onPress={() => setShowPicker(true)}
            error={errors.startsAt}
          />

          {/* patient */}
          <View style={styles.sectionTab}>
            <Ionicons name="person-outline" size={14} color={COLORS.green} />
            <Text style={styles.sectionTabText}>Patient Information</Text>
          </View>
          <PatientInfoForm patient={p} errors={errors} onChange={setPatient} onPickExisting={pickExisting} />

          <View style={{ height: 14 }} />
          <SegmentedToggle options={['History', 'Investigation']} value={tab} onChange={setTab} />
          <View style={{ height: 16 }} />

          {tab === 'History' ? (
            <HistoryForm history={form.history} errors={errors} onChange={setHistory} />
          ) : (
            <View>
              <View style={styles.invTitle}>
                <Ionicons name="flask-outline" size={15} color={COLORS.text} />
                <Text style={styles.invTitleText}>Investigation</Text>
              </View>
              {/* empty until files exist. TODO (later): doctor-side upload with expo-document-picker */}
              <InvestigationSection title="Rays" files={[]} />
              <InvestigationSection title="Labs" files={[]} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {tab === 'Investigation' && (
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <PrimaryButton
            title={sending && !showSend ? 'Preparing...' : 'Send Link to Patient'}
            icon="link-outline"
            disabled={sending}
            onPress={handleSendLinkPress}
          />
        </SafeAreaView>
      )}

      {/* date and time slot sheet (mounted only while open so it loads fresh slots) */}
      {showPicker && (
        <DateTimeSheet
          value={form.startsAt}
          onClose={() => setShowPicker(false)}
          onConfirm={(iso) => {
            setForm((f) => ({ ...f, startsAt: iso }));
            clear(['startsAt']);
            setShowPicker(false);
          }}
        />
      )}

      <SuccessPopup visible={showSuccess} message={'Your request has been submitted\nSuccessfully'} onDone={onSuccessDone} />

      <SendLinkModal
        visible={showSend}
        patient={{ name: p.name, phone: normalizePhone(p.phone), email: p.email.trim() || null }}
        sending={sending}
        onClose={() => setShowSend(false)}
        onSend={handleSend}
      />
      <LinkSentModal
        visible={!!sentLink}
        link={sentLink}
        patientName={p.name}
        onViewLinks={() => {
          const id = sentLink.id;
          setSentLink(null);
          router.push({ pathname: '/investigation-link', params: { id } });
        }}
      />

      <ConfirmModal
        visible={showDiscard}
        title="Discard changes?"
        message="The data you entered will be lost."
        confirmText="Discard"
        cancelText="Keep Editing"
        onCancel={() => setShowDiscard(false)}
        onConfirm={() => {
          setShowDiscard(false);
          bypass.current = true;
          if (pendingAction.current) navigation.dispatch(pendingAction.current);
          else router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  sectionTab: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingBottom: 6,
    marginTop: 8,
    marginBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.gold,
  },
  sectionTabText: { fontSize: 12, fontWeight: '700', color: COLORS.green, marginLeft: 6 },
  invTitle: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  invTitleText: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginLeft: 8 },
  footer: { paddingHorizontal: 16, paddingBottom: 8, paddingTop: 8, backgroundColor: COLORS.white },
});
