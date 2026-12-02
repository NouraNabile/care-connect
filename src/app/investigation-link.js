import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import LinkStatusBadge from '../components/LinkStatusBadge';
import LinkFileRow from '../components/LinkFileRow';
import FileActionsSheet from '../components/FileActionsSheet';
import Countdown from '../components/Countdown';
import PrimaryButton from '../components/PrimaryButton';
import OutlineButton from '../components/OutlineButton';
import ConfirmModal from '../components/ConfirmModal';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { getLink, resendLink, cancelLink, remindLink } from '../services/linksService';
import { downloadFile } from '../services/investigationsService';
import { CHANNELS, channelDestination } from '../utils/links';
import { formatISODateTime } from '../utils/date';
import { COLORS } from '../constants/theme';

// ONE screen for every link state. What it shows depends on `link.status` and `link.files`:
//
//   status      files    body                                   buttons
//   ----------  -------  -------------------------------------  ----------------------------------
//   active      none     "waiting for the patient" banner       Resend Link, Cancel Link
//   active      yes      "Files Uploaded by Patient" + list     View Files in Investigation, Send Reminder
//   expired     none     "This Link Has Expired" panel          Send New Link
//   expired     yes      files list (still viewable)            Send New Link
//   cancelled   none     "This Link Was Cancelled" panel        Send New Link
//
// This is how the doctor checks whether the patient uploaded what was requested.
export default function InvestigationLinkScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: link, loading, error, reload } = useAsync(() => getLink(String(id)), [id]);

  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [menuFile, setMenuFile] = useState(null); // file whose ⋮ menu is open

  // Runs an action with the busy flag and one shared error alert.
  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      Alert.alert('Something went wrong', e?.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // Resend = a NEW link with a fresh 48h period (the old one is cancelled by the backend).
  const handleResend = () =>
    run(async () => {
      const next = await resendLink(link.id);
      router.replace({ pathname: '/investigation-link', params: { id: next.id } });
    });

  const handleCancel = () => {
    setConfirmCancel(false);
    run(async () => {
      await cancelLink(link.id);
      await reload();
    });
  };

  const handleRemind = () =>
    run(async () => {
      await remindLink(link.id);
      Alert.alert('Reminder sent', 'The patient was reminded to upload the requested files.');
    });

  const openFile = (file) =>
    router.push({
      pathname: '/file-viewer',
      params: {
        ids: link.files.map((f) => f.id).join(','),
        index: String(link.files.findIndex((f) => f.id === file.id)),
      },
    });

  const download = async (file) => {
    setMenuFile(null);
    try {
      await downloadFile(file);
      Alert.alert('Download started', file.name);
    } catch (e) {
      Alert.alert('Download failed', 'Please try again.');
    }
  };

  const renderBody = () => {
    const ch = CHANNELS[link.channel] || CHANNELS.copy;
    const hasFiles = link.files.length > 0;
    const active = link.status === 'active';

    return (
      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        {/* ---- info card ---- */}
        <View style={styles.card}>
          <View style={styles.idRow}>
            <Text style={styles.id}>{link.id}</Text>
            <LinkStatusBadge status={link.status} />
          </View>

          <Field label="Created At">{formatISODateTime(link.createdAt)}</Field>

          {active ? (
            <Field label="Expires In" accent>
              <Countdown expiresAt={link.expiresAt} size={22} align="left" onExpire={reload} />
            </Field>
          ) : (
            <Field label={link.status === 'expired' ? 'Expired At' : 'Expires At'}>
              {formatISODateTime(link.expiresAt)}
            </Field>
          )}

          <Field label="Upload Type">Rays &amp; Labs</Field>
          <Field label="Sent via">
            {ch.label}
            {channelDestination(link) ? `  •  ${channelDestination(link)}` : ''}
          </Field>
          {!!link.note && <Field label="Note" last>{link.note}</Field>}
        </View>

        {/* ---- did the patient upload? ---- */}
        {hasFiles && (
          <>
            <View style={styles.bannerOk}>
              <Ionicons name="cloud-upload-outline" size={20} color={COLORS.completed} />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.bannerTitle}>Files Uploaded by Patient</Text>
                <Text style={styles.bannerSub}>{link.files.length} files uploaded</Text>
              </View>
            </View>
            <Text style={styles.listTitle}>Uploaded Files</Text>
            {link.files.map((f) => (
              <LinkFileRow key={f.id} file={f} onPress={openFile} onMenu={setMenuFile} />
            ))}
          </>
        )}

        {!hasFiles && active && (
          <View style={styles.bannerWait}>
            <Ionicons name="time-outline" size={20} color={COLORS.orange} />
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: COLORS.text }]}>Waiting for the patient</Text>
              <Text style={styles.bannerSub}>No files have been uploaded through this link yet.</Text>
            </View>
          </View>
        )}

        {!hasFiles && !active && (
          <View style={styles.dead}>
            <View style={styles.deadCircle}>
              <MaterialCommunityIcons name="link-off" size={30} color={COLORS.error} />
            </View>
            <Text style={styles.deadTitle}>
              {link.status === 'expired' ? 'This Link Has Expired' : 'This Link Was Cancelled'}
            </Text>
            <Text style={styles.deadSub}>This link can no longer be used to upload files.</Text>
          </View>
        )}
      </ScrollView>
    );
  };

  const renderFooter = () => {
    const hasFiles = link.files.length > 0;
    if (link.status !== 'active') {
      return <PrimaryButton title="Send New Link" disabled={busy} onPress={handleResend} />;
    }
    if (hasFiles) {
      return (
        <>
          {/* the uploaded files already live in the Investigation tab, so going back shows them */}
          <PrimaryButton title="View Files in Investigation" onPress={() => router.back()} />
          <OutlineButton title="Send Reminder" disabled={busy} onPress={handleRemind} style={{ marginTop: 10 }} />
        </>
      );
    }
    return (
      <>
        <PrimaryButton title="Resend Link" icon="refresh" disabled={busy} onPress={handleResend} />
        <OutlineButton
          title="Cancel Link"
          variant="danger"
          disabled={busy}
          onPress={() => setConfirmCancel(true)}
          style={{ marginTop: 10 }}
        />
      </>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <GreenHeader title="Investigation Link Details" onBack={() => router.back()} />
      {loading && !link ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message="Could not load this link" onRetry={reload} />
      ) : (
        <>
          {renderBody()}
          <SafeAreaView edges={['bottom']} style={styles.footer}>
            {renderFooter()}
          </SafeAreaView>
        </>
      )}

      <FileActionsSheet
        file={menuFile}
        onClose={() => setMenuFile(null)}
        onView={(f) => {
          setMenuFile(null);
          openFile(f);
        }}
        onDownload={download}
      />

      <ConfirmModal
        visible={confirmCancel}
        title="Cancel this link?"
        message="The patient will no longer be able to upload files with it."
        confirmText="Cancel Link"
        cancelText="Keep"
        onCancel={() => setConfirmCancel(false)}
        onConfirm={handleCancel}
      />
    </View>
  );
}

// Label above a value, separated by a thin line (the rows of the info card).
function Field({ label, children, accent, last }) {
  return (
    <View style={[styles.field, !last && styles.fieldLine]}>
      <Text style={[styles.fieldLabel, accent && { color: COLORS.green }]}>{label}</Text>
      {typeof children === 'string' || Array.isArray(children) ? (
        <Text style={styles.fieldValue}>{children}</Text>
      ) : (
        <View style={{ marginTop: 6 }}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 14,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  id: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  field: { paddingVertical: 11 },
  fieldLine: { borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  fieldLabel: { fontSize: 9, color: COLORS.muted },
  fieldValue: { fontSize: 11, color: COLORS.text, marginTop: 4, lineHeight: 16 },
  bannerOk: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.completedLight,
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
  },
  bannerWait: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
  },
  bannerTitle: { fontSize: 11, fontWeight: '700', color: COLORS.completed },
  bannerSub: { fontSize: 9, color: COLORS.muted, marginTop: 2 },
  listTitle: { fontSize: 11, fontWeight: '700', color: COLORS.text, marginTop: 16, marginBottom: 8 },
  dead: { alignItems: 'center', marginTop: 28 },
  deadCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FDE8E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deadTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 14 },
  deadSub: { fontSize: 10, color: COLORS.muted, marginTop: 6, textAlign: 'center' },
  footer: { paddingHorizontal: 16, paddingBottom: 8, paddingTop: 8, backgroundColor: COLORS.white },
});
