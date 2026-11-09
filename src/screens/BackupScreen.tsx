import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { KeyValue, SectionHeader } from '../components/FieldRow';
import { Screen } from '../components/Screen';
import { AppText } from '../components/Text';
import { useStore } from '../data/store';
import { backupFileName, BackupPreview, readBackup, serializeBackup } from '../data/backup';
import { SCHEMA_VERSION } from '../data/schema';
import { AppData } from '../domain/types';
import { pickTextFile, saveTextFile, transferCapability } from '../services/fileTransfer';
import { useAction } from '../hooks/useAction';
import { useFeedback } from '../hooks/useFeedback';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

interface Staged {
  data: AppData;
  preview: BackupPreview;
  fileName: string;
}

export function BackupScreen() {
  const store = useStore();
  const { data } = store;
  const { spacing } = useTheme();
  const { t } = useI18n();
  const { feedback, show, showError, showSuccess, clear } = useFeedback();

  /**
   * A parsed-but-not-applied backup. Nothing touches the live book until the user
   * confirms this preview, so a malformed or unexpected file leaves the original intact.
   */
  const [staged, setStaged] = useState<Staged | null>(null);

  const exportBackup = useAction(async () => {
    clear();
    const now = new Date().toISOString();
    const text = serializeBackup(data, now);
    const outcome = await saveTextFile(backupFileName(data.profile.name, now), text, 'application/json');
    if (outcome.status === 'error') showError(outcome.error);
    else if (outcome.status === 'done') showSuccess('Backup created', outcome.detail);
    else show({ tone: 'info', title: 'Cancelled' });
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
      // Validation failed: nothing was replaced, say so explicitly.
      show({
        tone: 'danger',
        title: 'That backup was not imported',
        message: `${parsed.error} Your current data is untouched.`,
      });
      return;
    }
    setStaged({ data: parsed.data, preview: parsed.preview, fileName: picked.name });
  });

  const confirmRestore = useAction(async () => {
    if (!staged) return;
    const result = await store.replaceAll(staged.data);
    setStaged(null);
    if (!result.ok) {
      showError(result.error);
      return;
    }
    showSuccess('Backup restored', 'Your book now matches the imported file.');
  });

  return (
    <Screen testID="screen-backup">
      <AppText variant="title" accessibilityRole="header">
        Backup and restore
      </AppText>

      {feedback ? <Banner tone={feedback.tone} title={feedback.title} message={feedback.message} testID="backup-feedback" onDismiss={clear} /> : null}
      {store.saveError ? (
        <Banner tone="danger" testID="backup-save-error" title="Not saved" message={store.saveError} onDismiss={store.dismissSaveError} />
      ) : null}
      {store.loadError ? (
        <Banner
          tone="warning"
          testID="backup-load-error"
          title="The saved data on this device could not be read"
          message={`${store.loadError} Restoring a backup below will replace it.`}
        />
      ) : null}

      <Card>
        <SectionHeader title="Export" />
        <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
          {t(
            `${transferCapability.exportHint} The file is plain JSON at schema version ${SCHEMA_VERSION}, so you can read it, store it anywhere and import it back later.`,
          )}
        </AppText>
        <View style={{ marginTop: spacing.md }}>
          <Button
            label={transferCapability.exportLabel}
            icon="upload"
            testID="backup-export"
            busy={exportBackup.busy}
            onPress={exportBackup.run}
          />
        </View>
        <View style={{ marginTop: spacing.md, gap: spacing.xs }}>
          <KeyValue label="Clients" value={String(data.customers.length)} testID="backup-count-clients" />
          <KeyValue label="Catalog items" value={String(data.catalog.length)} testID="backup-count-catalog" />
          <KeyValue label="Documents" value={String(data.documents.length)} testID="backup-count-documents" />
        </View>
      </Card>

      <Card>
        <SectionHeader title="Restore" />
        <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
          Choose a Ledgerly backup file. It is checked first and shown to you before anything is replaced. A file that
          fails the check is rejected and your current data stays exactly as it is.
        </AppText>
        <View style={{ marginTop: spacing.md }}>
          <Button
            label={transferCapability.importLabel}
            icon="download"
            variant="secondary"
            testID="backup-import"
            busy={chooseFile.busy}
            onPress={chooseFile.run}
          />
        </View>
      </Card>

      <Card>
        <SectionHeader title="What a backup contains" />
        <AppText variant="body" tone="muted" style={{ marginTop: spacing.sm }}>
          Your business profile, clients, catalog and every document with its frozen snapshots. It does not contain any
          password or key, because Ledgerly has no account system. Treat the file as sensitive: it holds your client
          details and amounts in plain text.
        </AppText>
      </Card>

      <Button
        label="Back to settings"
        variant="ghost"
        testID="backup-back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/settings'))}
      />

      <ConfirmDialog
        visible={staged !== null}
        testID="backup-confirm-restore"
        title="Replace everything with this backup?"
        message="Your current book on this device is replaced. This cannot be undone, so export a backup of the current data first if you need it."
        confirmLabel="Replace my data"
        cancelLabel="Keep my data"
        tone="danger"
        busy={confirmRestore.busy}
        onCancel={() => setStaged(null)}
        onConfirm={confirmRestore.run}>
        {staged ? (
          <View style={{ gap: 2 }} testID="backup-preview">
            <KeyValue label="File" value={staged.fileName} testID="backup-preview-file" />
            <KeyValue label="Business" value={staged.preview.businessName} testID="backup-preview-business" />
            <KeyValue label="Saved at" value={staged.preview.savedAt.slice(0, 19).replace('T', ' ')} testID="backup-preview-saved" />
            <KeyValue
              label="Contents"
              value={`${staged.preview.customerCount} clients, ${staged.preview.catalogCount} catalog items, ${staged.preview.documentCount} documents`}
              testID="backup-preview-contents"
              localizeValue
            />
            <KeyValue
              label="Currencies"
              value={staged.preview.currencies.length ? staged.preview.currencies.join(', ') : 'none'}
              testID="backup-preview-currencies"
            />
          </View>
        ) : null}
      </ConfirmDialog>
    </Screen>
  );
}
