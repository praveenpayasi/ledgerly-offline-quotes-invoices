import { router } from 'expo-router';
import { Platform, View } from 'react-native';
import { useState } from 'react';
import { AppLogo } from '../components/AppLogo';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Field, FieldRow, SectionHeader } from '../components/FieldRow';
import { Divider, ListRow } from '../components/ListRow';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { AppText } from '../components/Text';
import { TextField } from '../components/TextField';
import { buildDemoData, emptyData } from '../data/demo';
import { useStore } from '../data/store';
import { ProfileErrors, ProfileForm, profileToForm, saveProfile, validateProfile } from '../domain/profile';
import { CURRENCIES, Currency, Language, LIMITS, ThemeMode } from '../domain/types';
import { LANGUAGES } from '../i18n/messages';
import { useAction } from '../hooks/useAction';
import { useFeedback } from '../hooks/useFeedback';
import { useTheme } from '../theme/ThemeProvider';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function SettingsScreen() {
  const store = useStore();
  const { data } = store;
  const { spacing } = useTheme();
  const { feedback, showError, showSuccess, clear } = useFeedback();

  const [form, setForm] = useState<ProfileForm>(() => profileToForm(data.profile));
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [dialog, setDialog] = useState<'reset' | 'demo' | null>(null);

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = useAction(async () => {
    clear();
    const next = validateProfile(form);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      showError('Please fix the highlighted fields.');
      return;
    }
    const result = await store.mutate((d) => saveProfile(d, form));
    if (!result.ok) showError(result.error);
    else showSuccess('Business profile saved', 'New documents will use these details. Issued documents keep theirs.');
  });

  const applyTheme = useAction(async (mode: ThemeMode) => {
    const result = await store.setTheme(mode);
    if (!result.ok) showError(result.error);
  });

  const applyLanguage = useAction(async (language: Language) => {
    const result = await store.setLanguage(language);
    if (!result.ok) showError(result.error);
  });

  const resetEmpty = useAction(async () => {
    setDialog(null);
    const result = await store.resetToEmpty();
    if (!result.ok) {
      showError(result.error);
      return;
    }
    // Resync from the profile the store actually wrote, not a guess about it.
    setForm(profileToForm(emptyData().profile));
    showSuccess('Reset to an empty book', 'All sample clients, catalog items and documents were removed.');
  });

  const restoreDemo = useAction(async () => {
    setDialog(null);
    const result = await store.loadDemoData();
    if (!result.ok) {
      showError(result.error);
      return;
    }
    setForm(profileToForm(buildDemoData(store.today).profile));
    showSuccess('Sample data restored', 'Alder Studio and its invented clients are back.');
  });

  return (
    <Screen testID="screen-settings">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <AppLogo size={40} />
        <View style={{ flex: 1 }}>
          <AppText variant="title" accessibilityRole="header">
            Settings
          </AppText>
          <AppText variant="caption" tone="muted">
            {'Ledgerly 1.0.0 · everything is stored on this device'}
          </AppText>
        </View>
      </View>

      {feedback ? <Banner tone={feedback.tone} title={feedback.title} message={feedback.message} testID="settings-feedback" onDismiss={clear} /> : null}
      {store.saveError ? (
        <Banner tone="danger" testID="settings-save-error" title="Not saved" message={store.saveError} onDismiss={store.dismissSaveError} />
      ) : null}

      {data.sampleData ? (
        <Banner
          tone="info"
          testID="settings-sample-banner"
          title="Sample data is active"
          message="Alder Studio, its clients and all documents below are invented examples shipped with the template. Reset to an empty book before you start real work."
        />
      ) : null}

      <Card>
        <SectionHeader title="Business profile" />
        <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
          Printed at the top of every document you issue from now on.
        </AppText>
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <TextField
            testID="settings-business-name"
            label="Business name"
            required
            value={form.name}
            onChangeText={(t) => set('name', t)}
            error={errors.name}
            maxLength={LIMITS.text}
          />
          <TextField
            testID="settings-business-email"
            label="Email"
            value={form.email}
            onChangeText={(t) => set('email', t)}
            error={errors.email}
            placeholder="optional"
            inputMode="email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextField
            testID="settings-business-address"
            label="Address"
            value={form.address}
            onChangeText={(t) => set('address', t)}
            error={errors.address}
            multiline
            maxLength={LIMITS.address}
          />
          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" tone="muted">
              Default currency
            </AppText>
            <SegmentedControl
              label="Default currency for new documents"
              testID="settings-currency"
              value={form.currency}
              onChange={(c) => set('currency', c as Currency)}
              options={CURRENCIES.map((c) => ({ value: c, label: c }))}
            />
            <AppText variant="caption" tone="muted">
              Only the starting value for a new document. Each document keeps its own currency.
            </AppText>
          </View>
        </View>
      </Card>

      <Card>
        <SectionHeader title="Numbering" />
        <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
          A number is allocated once, when you issue a document, and is never reused. If you raise these values they will
          never move backwards below a number you already issued.
        </AppText>
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <FieldRow>
            <Field>
              <TextField
                testID="settings-invoice-prefix"
                label="Invoice prefix"
                required
                value={form.invoicePrefix}
                onChangeText={(t) => set('invoicePrefix', t)}
                error={errors.invoicePrefix}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={10}
              />
            </Field>
            <Field>
              <TextField
                testID="settings-next-invoice"
                label="Next invoice number"
                required
                value={form.nextInvoiceNumber}
                onChangeText={(t) => set('nextInvoiceNumber', t)}
                error={errors.nextInvoiceNumber}
                inputMode="numeric"
                keyboardType="number-pad"
                maxLength={6}
              />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field>
              <TextField
                testID="settings-estimate-prefix"
                label="Estimate prefix"
                required
                value={form.estimatePrefix}
                onChangeText={(t) => set('estimatePrefix', t)}
                error={errors.estimatePrefix}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={10}
              />
            </Field>
            <Field>
              <TextField
                testID="settings-next-estimate"
                label="Next estimate number"
                required
                value={form.nextEstimateNumber}
                onChangeText={(t) => set('nextEstimateNumber', t)}
                error={errors.nextEstimateNumber}
                inputMode="numeric"
                keyboardType="number-pad"
                maxLength={6}
              />
            </Field>
          </FieldRow>
          <Button label="Save profile" icon="save" testID="settings-save" busy={save.busy} onPress={save.run} />
        </View>
      </Card>

      <Card>
        <SectionHeader title="Appearance" />
        <View style={{ marginTop: spacing.md, gap: spacing.xs }}>
          <SegmentedControl
            label="Theme"
            testID="settings-theme"
            value={data.theme}
            onChange={(mode) => applyTheme.run(mode as ThemeMode)}
            options={THEME_OPTIONS}
          />
          <AppText variant="caption" tone="muted">
            {'"System" follows your device appearance setting.'}
          </AppText>
        </View>
      </Card>

      <Card>
        <SectionHeader title="Language" />
        <View style={{ marginTop: spacing.md, gap: spacing.xs }}>
          <SegmentedControl
            label="App and PDF language"
            testID="settings-language"
            value={data.language}
            onChange={(language) => applyLanguage.run(language as Language)}
            options={LANGUAGES}
          />
          <AppText variant="caption" tone="muted">
            English is the default. Your choice is saved on this device and included in backups.
          </AppText>
        </View>
      </Card>

      <Card padded={false}>
        <View style={{ padding: spacing.lg, paddingBottom: spacing.sm }}>
          <SectionHeader title="Data" />
        </View>
        <View style={{ paddingHorizontal: spacing.lg }}>
          <ListRow
            testID="settings-catalog"
            title="Service catalog"
            subtitle={`${data.catalog.length} saved item${data.catalog.length === 1 ? '' : 's'}`}
            translateTitle
            translateSubtitle
            onPress={() => router.push('/catalog')}
          />
        </View>
        <Divider />
        <View style={{ paddingHorizontal: spacing.lg }}>
          <ListRow
            testID="settings-backup"
            title="Backup and restore"
            subtitle={Platform.OS === 'web' ? 'Download or upload a JSON backup' : 'Export, share or import a JSON backup'}
            translateTitle
            translateSubtitle
            onPress={() => router.push('/backup')}
          />
        </View>
        <Divider />
        <View style={{ padding: spacing.lg, gap: spacing.sm }}>
          <AppText variant="label">Sample data</AppText>
          <AppText variant="caption" tone="muted">
            {data.sampleData
              ? 'You are currently using the bundled demo book.'
              : 'You are using your own data. Restoring the sample book will replace it.'}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs }}>
            <Button
              label="Reset to an empty book"
              icon="trash-2"
              variant="danger"
              testID="settings-reset-empty"
              busy={resetEmpty.busy}
              onPress={() => setDialog('reset')}
            />
            <Button
              label="Restore sample data"
              icon="refresh-cw"
              variant="secondary"
              testID="settings-restore-demo"
              busy={restoreDemo.busy}
              onPress={() => setDialog('demo')}
            />
          </View>
        </View>
      </Card>

      <Card>
        <SectionHeader title="About storage" />
        <AppText variant="body" tone="muted" style={{ marginTop: spacing.sm }}>
          Ledgerly keeps one local snapshot on this device. There is no account, no server and no sync. The data is not
          encrypted, so it is protected only by your device lock and the operating system sandbox. Export a backup
          regularly, and remember that uninstalling the app or clearing site data removes everything.
        </AppText>
      </Card>

      <ConfirmDialog
        visible={dialog === 'reset'}
        testID="settings-confirm-reset"
        title="Reset to an empty book?"
        message="Every client, catalog item and document on this device is deleted, including anything you created yourself. Export a backup first if you are not sure."
        confirmLabel="Delete everything"
        tone="danger"
        busy={resetEmpty.busy}
        onCancel={() => setDialog(null)}
        onConfirm={resetEmpty.run}
      />
      <ConfirmDialog
        visible={dialog === 'demo'}
        testID="settings-confirm-demo"
        title="Restore the sample data?"
        message="This replaces everything currently on this device with the bundled demo book."
        confirmLabel="Restore sample data"
        tone="danger"
        busy={restoreDemo.busy}
        onCancel={() => setDialog(null)}
        onConfirm={restoreDemo.run}
      />
    </Screen>
  );
}
