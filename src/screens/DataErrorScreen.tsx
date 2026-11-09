import { useState } from 'react';
import { View } from 'react-native';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { KeyValue, SectionHeader } from '../components/FieldRow';
import { Screen } from '../components/Screen';
import { AppText } from '../components/Text';
import { BackupPreview, readBackup } from '../data/backup';
import { useStore } from '../data/store';
import { AppData } from '../domain/types';
import { useAction } from '../hooks/useAction';
import { useFeedback } from '../hooks/useFeedback';
import { pickTextFile, transferCapability } from '../services/fileTransfer';
import { useTheme } from '../theme/ThemeProvider';

interface Staged {
  data: AppData;
  preview: BackupPreview;
  fileName: string;
}

/**
 * Shown when the stored snapshot exists but fails validation.
 *
 * The damaged snapshot is deliberately NOT overwritten until the user picks an option,
 * because silently replacing it would destroy data that a backup or a future app
 * version might still recover.
 *
 * Restore is handled inline rather than by navigating to the Backup screen: this screen
 * renders *instead of* the navigator (there is no usable app state to navigate around
 * yet), so `router.push` would have nothing to push onto.
 */
export function DataErrorScreen() {
  const store = useStore();
  const { spacing } = useTheme();
  const { feedback, show, showError, clear } = useFeedback();
  const [staged, setStaged] = useState<Staged | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const retry = useAction(async () => {
    clear();
    await store.retryLoad();
  });

  const chooseFile = useAction(async () => {
    clear();
    setStaged(null);
    const picked = await pickTextFile('application/json');
    if (picked.status === 'cancelled') return;
    if (picked.status === 'error') {
      showError(picked.error);
      return;
    }
    const parsed = readBackup(picked.text, new Date().toISOString());
    if (!parsed.ok) {
      show({
        tone: 'danger',
        title: 'That backup was not imported',
        message: `${parsed.error} Nothing on this device has been changed.`,
      });
      return;
    }
    setStaged({ data: parsed.data, preview: parsed.preview, fileName: picked.name });
  });

  const confirmRestore = useAction(async () => {
    if (!staged) return;
    const result = await store.replaceAll(staged.data);
    setStaged(null);
    if (!result.ok) showError(result.error);
    // On success the store flips to `ready` and the app replaces this screen.
  });

  const startFresh = useAction(async () => {
    setConfirmReset(false);
    const result = await store.resetToEmpty();
    if (!result.ok) showError(result.error);
  });

  return (
    <Screen testID="screen-data-error">
      <AppText variant="title" accessibilityRole="header">
        Your saved data could not be read
      </AppText>

      <Banner
        tone="warning"
        testID="data-error-detail"
        title="Nothing has been changed or deleted"
        message={store.loadError ?? 'The stored snapshot did not pass validation.'}
      />

      {feedback ? (
        <Banner tone={feedback.tone} title={feedback.title} message={feedback.message} testID="data-error-feedback" onDismiss={clear} />
      ) : null}

      <Card>
        <SectionHeader title="What you can do" />
        <AppText variant="body" tone="muted" style={{ marginTop: spacing.sm }}>
          Try loading again in case this was temporary. If you have a backup file, restore it here. Starting fresh
          replaces the unreadable snapshot with an empty book and cannot be undone.
        </AppText>
        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          <Button label="Try again" icon="refresh-cw" testID="data-error-retry" busy={retry.busy} onPress={retry.run} full />
          <Button
            label={transferCapability.importLabel}
            icon="download"
            variant="secondary"
            testID="data-error-restore"
            busy={chooseFile.busy}
            onPress={chooseFile.run}
            full
          />
          <Button
            label="Start with an empty book"
            icon="trash-2"
            variant="danger"
            testID="data-error-reset"
            busy={startFresh.busy}
            onPress={() => setConfirmReset(true)}
            full
          />
        </View>
      </Card>

      <ConfirmDialog
        visible={staged !== null}
        testID="data-error-confirm-restore"
        title="Restore this backup?"
        message="The unreadable snapshot on this device is replaced by the contents of this file."
        confirmLabel="Restore"
        cancelLabel="Cancel"
        busy={confirmRestore.busy}
        onCancel={() => setStaged(null)}
        onConfirm={confirmRestore.run}>
        {staged ? (
          <View style={{ gap: 2 }} testID="data-error-preview">
            <KeyValue label="File" value={staged.fileName} testID="data-error-preview-file" />
            <KeyValue label="Business" value={staged.preview.businessName} testID="data-error-preview-business" />
            <KeyValue
              label="Contents"
              value={`${staged.preview.customerCount} clients, ${staged.preview.catalogCount} catalog items, ${staged.preview.documentCount} documents`}
              testID="data-error-preview-contents"
              localizeValue
            />
          </View>
        ) : null}
      </ConfirmDialog>

      <ConfirmDialog
        visible={confirmReset}
        testID="data-error-confirm-reset"
        title="Start with an empty book?"
        message="The unreadable snapshot is replaced with an empty book. If you have a backup file, restore it instead."
        confirmLabel="Delete and start fresh"
        tone="danger"
        busy={startFresh.busy}
        onCancel={() => setConfirmReset(false)}
        onConfirm={startFresh.run}
      />
    </Screen>
  );
}
