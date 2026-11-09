import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Field, FieldRow, SectionHeader } from '../components/FieldRow';
import { Screen } from '../components/Screen';
import { AppText } from '../components/Text';
import { TextField } from '../components/TextField';
import { useStore } from '../data/store';
import {
  CustomerErrors,
  CustomerForm,
  customerToForm,
  deleteCustomer,
  documentCountForCustomer,
  emptyCustomerForm,
  saveCustomer,
  setCustomerArchived,
  validateCustomer,
} from '../domain/customers';
import { newId } from '../domain/ids';
import { LIMITS } from '../domain/types';
import { useAction, useStableValue } from '../hooks/useAction';
import { useFeedback } from '../hooks/useFeedback';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

export function ClientEditorScreen({ id }: { id: string }) {
  const store = useStore();
  const { data } = store;
  const { spacing } = useTheme();
  const { t } = useI18n();
  const { feedback, showError, clear } = useFeedback();

  const isNew = id === 'new';
  const existing = isNew ? undefined : data.customers.find((c) => c.id === id);
  const customerId = useStableValue(() => existing?.id ?? newId());

  const [form, setForm] = useState<CustomerForm>(() => (existing ? customerToForm(existing) : emptyCustomerForm()));
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const usedBy = useMemo(() => (existing ? documentCountForCustomer(data, existing.id) : 0), [data, existing]);

  const set = <K extends keyof CustomerForm>(key: K, value: CustomerForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = useAction(async () => {
    clear();
    const next = validateCustomer(form);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      showError('Please fix the highlighted fields.');
      return;
    }
    const result = await store.mutate((d, ctx) => saveCustomer(d, form, customerId, ctx));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/clients');
  });

  const toggleArchive = useAction(async () => {
    if (!existing) return;
    const result = await store.mutate((d) => setCustomerArchived(d, existing.id, !existing.archived));
    if (!result.ok) showError(result.error);
  });

  const remove = useAction(async () => {
    setConfirmDelete(false);
    if (!existing) return;
    const result = await store.mutate((d) => deleteCustomer(d, existing.id));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    router.replace('/clients');
  });

  if (!isNew && !existing) {
    return (
      <Screen testID="screen-client-editor">
        <Banner tone="warning" testID="client-missing" title="Client not found" message="It may have been deleted." />
        <Button label="Back to clients" testID="client-back" onPress={() => router.replace('/clients')} />
      </Screen>
    );
  }

  return (
    <Screen
      testID="screen-client-editor"
      footer={
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button
            label="Cancel"
            variant="secondary"
            testID="client-cancel"
            full
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/clients'))}
          />
          <Button label="Save client" icon="save" testID="client-save" full busy={save.busy} onPress={save.run} />
        </View>
      }>
      <AppText variant="title" accessibilityRole="header">
        {isNew ? 'New client' : 'Edit client'}
      </AppText>

      {feedback ? <Banner tone={feedback.tone} title={feedback.title} message={feedback.message} testID="client-feedback" onDismiss={clear} /> : null}

      {existing && usedBy > 0 ? (
        <Banner
          tone="info"
          testID="client-snapshot-note"
          title={`Used by ${usedBy} document${usedBy === 1 ? '' : 's'}`}
          message="Changes here apply to new documents only. Documents you already issued keep the details they were issued with."
        />
      ) : null}

      <Card>
        <SectionHeader title="Contact" />
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <TextField
            testID="client-name"
            label="Name"
            required
            value={form.name}
            onChangeText={(t) => set('name', t)}
            error={errors.name}
            placeholder="Business or person"
            maxLength={LIMITS.text}
          />
          <FieldRow>
            <Field>
              <TextField
                testID="client-email"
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
            </Field>
            <Field>
              <TextField
                testID="client-phone"
                label="Phone"
                value={form.phone}
                onChangeText={(t) => set('phone', t)}
                error={errors.phone}
                placeholder="optional"
                inputMode="tel"
                keyboardType="phone-pad"
              />
            </Field>
          </FieldRow>
          <TextField
            testID="client-address"
            label="Address"
            value={form.address}
            onChangeText={(t) => set('address', t)}
            error={errors.address}
            multiline
            placeholder="Shown on the document"
            maxLength={LIMITS.address}
          />
          <TextField
            testID="client-notes"
            label="Private notes"
            value={form.notes}
            onChangeText={(t) => set('notes', t)}
            error={errors.notes}
            multiline
            hint="Only for you. Never printed on a document."
            maxLength={LIMITS.notes}
          />
        </View>
      </Card>

      {existing ? (
        <Card>
          <SectionHeader title="Manage" />
          <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
            Archiving hides a client from the document picker without touching their history.
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md }}>
            <Button
              label={existing.archived ? 'Restore client' : 'Archive client'}
              icon={existing.archived ? 'rotate-ccw' : 'archive'}
              variant="secondary"
              testID="client-archive"
              busy={toggleArchive.busy}
              onPress={toggleArchive.run}
            />
            <Button
              label="Delete"
              icon="trash-2"
              variant="danger"
              testID="client-delete"
              disabled={usedBy > 0}
              accessibilityHint={usedBy > 0 ? 'Disabled because documents reference this client. Archive instead.' : undefined}
              onPress={() => setConfirmDelete(true)}
            />
          </View>
          {usedBy > 0 ? (
            <AppText variant="caption" tone="muted" style={{ marginTop: spacing.sm }} testID="client-delete-blocked">
              {t(`Delete is unavailable while ${usedBy} document${usedBy === 1 ? '' : 's'} reference this client.`)}
            </AppText>
          ) : null}
        </Card>
      ) : null}

      <ConfirmDialog
        visible={confirmDelete}
        testID="client-confirm-delete"
        title="Delete this client?"
        message="This cannot be undone. No document references them, so nothing else changes."
        confirmLabel="Delete"
        tone="danger"
        busy={remove.busy}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={remove.run}
      />
    </Screen>
  );
}
