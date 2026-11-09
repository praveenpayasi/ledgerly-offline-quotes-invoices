import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Field, FieldRow, SectionHeader } from '../components/FieldRow';
import { PickerSheet } from '../components/PickerSheet';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { AppText } from '../components/Text';
import { TextField } from '../components/TextField';
import { useStore } from '../data/store';
import { activeCustomers } from '../domain/customers';
import { sortedCatalog } from '../domain/catalog';
import {
  DocForm,
  FormErrors,
  LineForm,
  docToForm,
  emptyDocForm,
  parseDocForm,
  previewNumber,
  saveDraft,
} from '../domain/documents';
import { newId } from '../domain/ids';
import { calcTotals, formatMoney, lineAmountCents, parseMoney, parsePercent, parseQuantity } from '../domain/money';
import { CURRENCIES, Currency, DocKind, LIMITS, Template } from '../domain/types';
import { useAction, useStableValue } from '../hooks/useAction';
import { useFeedback } from '../hooks/useFeedback';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

const TEMPLATES: { value: Template; label: string }[] = [
  { value: 'classic', label: 'Classic' },
  { value: 'modern', label: 'Modern' },
];

export function DocumentEditorScreen({ id, kind }: { id?: string; kind: DocKind }) {
  const store = useStore();
  const { data, today } = store;
  const { palette, spacing } = useTheme();
  const { t } = useI18n();
  const { feedback, showError, clear } = useFeedback();

  const existing = id ? data.documents.find((d) => d.id === id) : undefined;

  /**
   * The document id is created ONCE per editor instance, before the first save.
   * That is what makes saving idempotent: a double tap resolves to the same id, so the
   * domain layer updates one record instead of inserting two.
   */
  const docId = useStableValue(() => existing?.id ?? newId());

  const [form, setForm] = useState<DocForm>(() =>
    existing ? docToForm(existing) : emptyDocForm(kind, data, { now: '', today, newId }),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [clientPicker, setClientPicker] = useState(false);
  const [catalogPickerFor, setCatalogPickerFor] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const clients = useMemo(() => activeCustomers(data), [data]);
  const catalog = useMemo(() => sortedCatalog(data), [data]);
  const selectedClient = clients.find((c) => c.id === form.customerId) ?? data.customers.find((c) => c.id === form.customerId);

  const locked = Boolean(existing && existing.status !== 'draft');

  /** Live totals use the same pure function the saved document will use, so the preview never lies. */
  const liveTotals = useMemo(() => {
    const lines = form.lines.map((l) => ({
      quantityMilli: parseQuantity(l.quantity) ?? 0,
      unitPriceCents: parseMoney(l.unitPrice) ?? 0,
    }));
    return calcTotals(lines, parsePercent(form.tax) ?? 0, parsePercent(form.discount) ?? 0);
  }, [form.lines, form.tax, form.discount]);

  const setField = useCallback(<K extends keyof DocForm>(key: K, value: DocForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  }, []);

  const setLine = useCallback((lineId: string, patch: Partial<LineForm>) => {
    setForm((f) => ({ ...f, lines: f.lines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)) }));
  }, []);

  const addLine = useCallback(() => {
    setForm((f) =>
      f.lines.length >= LIMITS.lines
        ? f
        : { ...f, lines: [...f.lines, { id: newId(), description: '', quantity: '1', unitPrice: '0.00' }] },
    );
  }, []);

  const removeLine = useCallback((lineId: string) => {
    setForm((f) => (f.lines.length <= 1 ? f : { ...f, lines: f.lines.filter((l) => l.id !== lineId) }));
  }, []);

  const save = useAction(async () => {
    clear();
    const parsed = parseDocForm(form);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      showError(parsed.error);
      return;
    }
    setErrors({});
    const result = await store.mutate((d, ctx) => saveDraft(d, parsed.input, docId, ctx));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    router.replace(`/document/${docId}`);
  });

  if (locked && existing) {
    return (
      <Screen testID="screen-document-editor">
        <Banner
          tone="warning"
          testID="editor-locked"
          title="This document is locked"
          message="Issued, paid and void documents keep their original amounts. Duplicate it into a new draft to make changes."
        />
        <Button label="Back to document" testID="editor-back" onPress={() => router.replace(`/document/${existing.id}`)} />
      </Screen>
    );
  }

  const title = existing ? 'Edit draft' : form.kind === 'invoice' ? 'New invoice' : 'New estimate';

  return (
    <Screen
      testID="screen-document-editor"
      footer={
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button
            label="Cancel"
            variant="secondary"
            testID="editor-cancel"
            full
            onPress={() => setConfirmDiscard(true)}
          />
          <Button
            label="Save draft"
            icon="save"
            testID="editor-save"
            full
            busy={save.busy}
            onPress={save.run}
            accessibilityHint="Saves this document as a draft. It is not numbered until you issue it."
          />
        </View>
      }>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>

      {feedback ? <Banner tone={feedback.tone} title={feedback.title} message={feedback.message} testID="editor-feedback" onDismiss={clear} /> : null}

      {!existing ? (
        <Banner
          tone="info"
          testID="editor-number-note"
          title={`This will become ${previewNumber(form.kind, data.profile)}`}
          message="Drafts stay unnumbered. The number is allocated once, at the moment you issue the document."
        />
      ) : null}

      <Card>
        <SectionHeader title="Details" />
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          {!existing ? (
            <SegmentedControl
              label="Document type"
              testID="editor-kind"
              value={form.kind}
              onChange={(k) => setField('kind', k as DocKind)}
              options={[
                { value: 'invoice', label: 'Invoice' },
                { value: 'estimate', label: 'Estimate' },
              ]}
            />
          ) : null}

          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" tone="muted">
              Client *
            </AppText>
            <Pressable
              testID="editor-client"
              accessibilityRole="button"
              accessibilityLabel={t(selectedClient ? `Client: ${selectedClient.name}. Tap to change.` : 'Choose a client')}
              onPress={() => setClientPicker(true)}
              style={{
                borderWidth: 1,
                borderColor: errors.customerId ? palette.danger : palette.border,
                borderRadius: 12,
                backgroundColor: palette.surface,
                paddingHorizontal: spacing.md,
                minHeight: 46,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <AppText variant="body" tone={selectedClient ? 'default' : 'muted'} localize={!selectedClient}>
                {selectedClient ? selectedClient.name : 'Choose a client'}
              </AppText>
              <Feather name="chevron-down" size={16} color={palette.textMuted} />
            </Pressable>
            {errors.customerId ? (
              <AppText variant="caption" tone="danger" testID="editor-client-error">
                {errors.customerId}
              </AppText>
            ) : null}
          </View>

          <FieldRow>
            <Field>
              <TextField
                testID="editor-issue-date"
                label="Issue date"
                required
                value={form.issueDate}
                onChangeText={(t) => setField('issueDate', t)}
                error={errors.issueDate}
                placeholder="YYYY-MM-DD"
                autoCapitalize="none"
                autoCorrect={false}
                inputMode="numeric"
                maxLength={10}
              />
            </Field>
            <Field>
              <TextField
                testID="editor-due-date"
                label={form.kind === 'invoice' ? 'Due date' : 'Valid until'}
                required
                value={form.dueDate}
                onChangeText={(t) => setField('dueDate', t)}
                error={errors.dueDate}
                placeholder="YYYY-MM-DD"
                autoCapitalize="none"
                autoCorrect={false}
                inputMode="numeric"
                maxLength={10}
              />
            </Field>
          </FieldRow>

          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" tone="muted">
              Currency
            </AppText>
            <SegmentedControl
              label="Document currency"
              testID="editor-currency"
              value={form.currency}
              onChange={(c) => setField('currency', c as Currency)}
              options={CURRENCIES.map((c) => ({ value: c, label: c }))}
            />
            <AppText variant="caption" tone="muted">
              One currency per document. Dashboard totals stay separate per currency.
            </AppText>
          </View>
        </View>
      </Card>

      <Card>
        <SectionHeader
          title="Line items"
          action={
            <Button
              label="Add line"
              icon="plus"
              size="sm"
              variant="ghost"
              testID="editor-add-line"
              onPress={addLine}
              disabled={form.lines.length >= LIMITS.lines}
            />
          }
        />
        {errors.lines ? (
          <AppText variant="caption" tone="danger" testID="editor-lines-error" style={{ marginTop: spacing.xs }}>
            {errors.lines}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.lg, marginTop: spacing.md }}>
          {form.lines.map((line, index) => (
            <View
              key={line.id}
              testID={`editor-line-${index}`}
              style={{
                gap: spacing.sm,
                padding: spacing.md,
                borderRadius: 12,
                backgroundColor: palette.surfaceAlt,
              }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <AppText variant="overline" tone="muted">
                  {t(`LINE ${index + 1}`)}
                </AppText>
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  {catalog.length > 0 ? (
                    <Pressable
                      testID={`editor-line-${index}-catalog`}
                      accessibilityRole="button"
                      accessibilityLabel={t(`Fill line ${index + 1} from the service catalog`)}
                      onPress={() => setCatalogPickerFor(line.id)}
                      hitSlop={8}>
                      <Feather name="bookmark" size={16} color={palette.primary} />
                    </Pressable>
                  ) : null}
                  <Pressable
                    testID={`editor-line-${index}-remove`}
                    accessibilityRole="button"
                    accessibilityLabel={t(`Remove line ${index + 1}`)}
                    accessibilityState={{ disabled: form.lines.length <= 1 }}
                    disabled={form.lines.length <= 1}
                    onPress={() => removeLine(line.id)}
                    hitSlop={8}>
                    <Feather name="trash-2" size={16} color={form.lines.length <= 1 ? palette.textMuted : palette.danger} />
                  </Pressable>
                </View>
              </View>

              <TextField
                testID={`editor-line-${index}-description`}
                label="Description"
                required
                value={line.description}
                onChangeText={(t) => setLine(line.id, { description: t })}
                error={errors[`line${index}.description`]}
                placeholder="What are you billing for?"
                maxLength={LIMITS.text}
              />
              <FieldRow>
                <Field>
                  <TextField
                    testID={`editor-line-${index}-quantity`}
                    label="Quantity"
                    required
                    value={line.quantity}
                    onChangeText={(t) => setLine(line.id, { quantity: t })}
                    error={errors[`line${index}.quantity`]}
                    inputMode="decimal"
                    keyboardType="decimal-pad"
                    hint="Up to 3 decimals"
                  />
                </Field>
                <Field>
                  <TextField
                    testID={`editor-line-${index}-price`}
                    label="Unit price"
                    required
                    value={line.unitPrice}
                    onChangeText={(t) => setLine(line.id, { unitPrice: t })}
                    error={errors[`line${index}.unitPrice`]}
                    inputMode="decimal"
                    keyboardType="decimal-pad"
                    suffix={form.currency}
                  />
                </Field>
              </FieldRow>
              <AppText variant="caption" tone="muted" testID={`editor-line-${index}-amount`}>
                {t(
                  `Line amount: ${formatMoney(
                    lineAmountCents(parseQuantity(line.quantity) ?? 0, parseMoney(line.unitPrice) ?? 0),
                    form.currency,
                  )}`,
                )}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <SectionHeader title="Discount and tax" />
        <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
          The discount is applied to the subtotal first, then the tax rate is applied to the discounted amount. Both are
          plain percentages you configure yourself; Ledgerly does not model any national tax scheme.
        </AppText>
        <View style={{ marginTop: spacing.md }}>
          <FieldRow>
            <Field>
              <TextField
                testID="editor-discount"
                label="Discount"
                value={form.discount}
                onChangeText={(t) => setField('discount', t)}
                error={errors.discount}
                inputMode="decimal"
                keyboardType="decimal-pad"
                suffix="%"
                placeholder="0"
              />
            </Field>
            <Field>
              <TextField
                testID="editor-tax"
                label="Tax"
                value={form.tax}
                onChangeText={(t) => setField('tax', t)}
                error={errors.tax}
                inputMode="decimal"
                keyboardType="decimal-pad"
                suffix="%"
                placeholder="0"
              />
            </Field>
          </FieldRow>
        </View>

        <View style={{ marginTop: spacing.lg, gap: spacing.xs }}>
          <TotalRow label="Subtotal" value={formatMoney(liveTotals.subtotalCents, form.currency)} testID="editor-subtotal" />
          {liveTotals.discountCents > 0 ? (
            <TotalRow label="Discount" value={`-${formatMoney(liveTotals.discountCents, form.currency)}`} testID="editor-discount-amount" />
          ) : null}
          {liveTotals.taxCents > 0 ? (
            <TotalRow label="Tax" value={formatMoney(liveTotals.taxCents, form.currency)} testID="editor-tax-amount" />
          ) : null}
          <View style={{ height: 1, backgroundColor: palette.border, marginVertical: spacing.xs }} />
          <TotalRow label="Total" value={formatMoney(liveTotals.totalCents, form.currency)} strong testID="editor-total" />
        </View>
      </Card>

      <Card>
        <SectionHeader title="Notes and layout" />
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <TextField
            testID="editor-notes"
            label="Notes"
            value={form.notes}
            onChangeText={(t) => setField('notes', t)}
            error={errors.notes}
            multiline
            maxLength={LIMITS.notes}
            placeholder="Payment terms, thank-you note, scope reminders..."
            hint={`${form.notes.length}/${LIMITS.notes}`}
          />
          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" tone="muted">
              PDF layout
            </AppText>
            <SegmentedControl
              label="PDF layout"
              testID="editor-template"
              value={form.template}
              onChange={(t) => setField('template', t as Template)}
              options={TEMPLATES}
            />
          </View>
        </View>
      </Card>

      <PickerSheet
        visible={clientPicker}
        testID="editor-client-picker"
        title="Choose a client"
        selected={form.customerId}
        options={clients.map((c) => ({ value: c.id, label: c.name, description: c.email || c.phone || undefined }))}
        emptyTitle="No active clients"
        emptyMessage="Add a client first, then come back to this document."
        onSelect={(value) => {
          setField('customerId', value);
          setClientPicker(false);
        }}
        onClose={() => setClientPicker(false)}
      />

      <PickerSheet
        visible={catalogPickerFor !== null}
        testID="editor-catalog-picker"
        title="Insert from catalog"
        options={catalog.map((c) => ({
          value: c.id,
          label: c.name,
          description: `${formatMoney(c.unitPriceCents, form.currency)}${c.description ? ` \u00B7 ${c.description}` : ''}`,
        }))}
        emptyTitle="Your catalog is empty"
        emptyMessage="Save your common services in the catalog to reuse them here."
        onSelect={(value) => {
          const item = catalog.find((c) => c.id === value);
          if (item && catalogPickerFor) {
            // A catalog row is copied, never referenced, so editing the catalog later
            // can never change an existing document.
            setLine(catalogPickerFor, {
              description: item.name,
              unitPrice: (item.unitPriceCents / 100).toFixed(2),
            });
          }
          setCatalogPickerFor(null);
        }}
        onClose={() => setCatalogPickerFor(null)}
      />

      <ConfirmDialog
        visible={confirmDiscard}
        testID="editor-discard"
        title="Discard your changes?"
        message="Anything you typed since the last save will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        tone="danger"
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false);
          if (router.canGoBack()) router.back();
          else router.replace('/documents');
        }}
      />
    </Screen>
  );
}

function TotalRow({ label, value, strong, testID }: { label: string; value: string; strong?: boolean; testID: string }) {
  const { labelValue } = useI18n();
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={labelValue(label, value)}
      style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <AppText variant={strong ? 'bodyStrong' : 'body'} tone={strong ? 'default' : 'muted'}>
        {label}
      </AppText>
      <AppText variant={strong ? 'heading' : 'body'}>{value}</AppText>
    </View>
  );
}
