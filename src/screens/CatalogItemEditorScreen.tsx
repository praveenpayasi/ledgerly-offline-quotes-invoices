import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SectionHeader } from '../components/FieldRow';
import { Screen } from '../components/Screen';
import { AppText } from '../components/Text';
import { TextField } from '../components/TextField';
import { useStore } from '../data/store';
import {
  CatalogErrors,
  CatalogForm,
  catalogToForm,
  deleteCatalogItem,
  emptyCatalogForm,
  saveCatalogItem,
  validateCatalog,
} from '../domain/catalog';
import { newId } from '../domain/ids';
import { LIMITS } from '../domain/types';
import { useAction, useStableValue } from '../hooks/useAction';
import { useFeedback } from '../hooks/useFeedback';
import { useTheme } from '../theme/ThemeProvider';

export function CatalogItemEditorScreen({ id }: { id: string }) {
  const store = useStore();
  const { data } = store;
  const { spacing } = useTheme();
  const { feedback, showError, clear } = useFeedback();

  const isNew = id === 'new';
  const existing = isNew ? undefined : data.catalog.find((c) => c.id === id);
  const itemId = useStableValue(() => existing?.id ?? newId());

  const [form, setForm] = useState<CatalogForm>(() => (existing ? catalogToForm(existing) : emptyCatalogForm()));
  const [errors, setErrors] = useState<CatalogErrors>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof CatalogForm>(key: K, value: CatalogForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = useAction(async () => {
    clear();
    const next = validateCatalog(form);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      showError('Please fix the highlighted fields.');
      return;
    }
    const result = await store.mutate((d) => saveCatalogItem(d, form, itemId));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/catalog');
  });

  const remove = useAction(async () => {
    setConfirmDelete(false);
    if (!existing) return;
    const result = await store.mutate((d) => deleteCatalogItem(d, existing.id));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    router.replace('/catalog');
  });

  if (!isNew && !existing) {
    return (
      <Screen testID="screen-catalog-editor">
        <Banner tone="warning" testID="catalog-missing" title="Item not found" message="It may have been deleted." />
        <Button label="Back to catalog" testID="catalog-back" onPress={() => router.replace('/catalog')} />
      </Screen>
    );
  }

  return (
    <Screen
      testID="screen-catalog-editor"
      footer={
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button
            label="Cancel"
            variant="secondary"
            testID="catalog-item-cancel"
            full
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/catalog'))}
          />
          <Button label="Save item" icon="save" testID="catalog-item-save" full busy={save.busy} onPress={save.run} />
        </View>
      }>
      <AppText variant="title" accessibilityRole="header">
        {isNew ? 'New catalog item' : 'Edit catalog item'}
      </AppText>

      {feedback ? <Banner tone={feedback.tone} title={feedback.title} message={feedback.message} testID="catalog-item-feedback" onDismiss={clear} /> : null}

      <Card>
        <SectionHeader title="Item" />
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <TextField
            testID="catalog-item-name"
            label="Name"
            required
            value={form.name}
            onChangeText={(t) => set('name', t)}
            error={errors.name}
            placeholder="Consulting hour, logo design..."
            maxLength={LIMITS.text}
          />
          <TextField
            testID="catalog-item-description"
            label="Description"
            value={form.description}
            onChangeText={(t) => set('description', t)}
            error={errors.description}
            placeholder="optional"
            maxLength={LIMITS.text}
          />
          <TextField
            testID="catalog-item-price"
            label="Unit price"
            required
            value={form.unitPrice}
            onChangeText={(t) => set('unitPrice', t)}
            error={errors.unitPrice}
            inputMode="decimal"
            keyboardType="decimal-pad"
            suffix={data.profile.currency}
            hint="Copied into a document when you insert this item."
          />
        </View>
      </Card>

      {existing ? (
        <Card>
          <SectionHeader title="Manage" />
          <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
            Deleting an item is safe: existing documents hold their own copy of the description and price.
          </AppText>
          <View style={{ marginTop: spacing.md }}>
            <Button label="Delete item" icon="trash-2" variant="danger" testID="catalog-item-delete" onPress={() => setConfirmDelete(true)} />
          </View>
        </Card>
      ) : null}

      <ConfirmDialog
        visible={confirmDelete}
        testID="catalog-item-confirm-delete"
        title="Delete this catalog item?"
        message="Documents that already use it keep their own copy of the price."
        confirmLabel="Delete"
        tone="danger"
        busy={remove.busy}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={remove.run}
      />
    </Screen>
  );
}
