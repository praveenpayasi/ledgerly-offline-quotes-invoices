import { Platform, View } from 'react-native';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Field, FieldRow, KeyValue, SectionHeader } from '../components/FieldRow';
import { Divider } from '../components/ListRow';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { StatusPill } from '../components/StatusPill';
import { AppText } from '../components/Text';
import { useStore } from '../data/store';
import { formatDate } from '../domain/dates';
import {
  convertEstimate,
  deleteDraft,
  displayStatus,
  duplicateAsDraft,
  issueDocument,
  markPaid,
  previewNumber,
  reopenInvoice,
  voidDocument,
} from '../domain/documents';
import { formatMoney, formatPercentLabel, formatQuantity, lineAmountCents } from '../domain/money';
import { Template } from '../domain/types';
import { exportCapability, exportPdf, printDocument } from '../services/documentExport';
import { useAction } from '../hooks/useAction';
import { useFeedback } from '../hooks/useFeedback';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

type Dialog = 'issue' | 'paid' | 'void' | 'delete' | 'convert' | null;

export function DocumentDetailScreen({ id }: { id: string }) {
  const store = useStore();
  const { data, today } = store;
  const { palette, spacing } = useTheme();
  const { t } = useI18n();
  const { feedback, show, showError, showSuccess, clear } = useFeedback();
  const [dialog, setDialog] = useState<Dialog>(null);

  const doc = data.documents.find((d) => d.id === id);
  const [template, setTemplate] = useState<Template>(doc?.template ?? 'classic');

  const linkedInvoice = useMemo(
    () => (doc?.convertedInvoiceId ? data.documents.find((d) => d.id === doc.convertedInvoiceId) : undefined),
    [data.documents, doc],
  );
  const sourceEstimate = useMemo(
    () => (doc?.sourceEstimateId ? data.documents.find((d) => d.id === doc.sourceEstimateId) : undefined),
    [data.documents, doc],
  );

  const issue = useAction(async () => {
    setDialog(null);
    const result = await store.mutate((d, ctx) => issueDocument(d, id, ctx));
    if (!result.ok) showError(result.error);
    else if (result.allocated) showSuccess('Issued', `Number ${result.doc.number} has been allocated and the details are now frozen.`);
    else show({ tone: 'info', title: 'Already issued', message: 'No new number was used.' });
  });

  const pay = useAction(async () => {
    setDialog(null);
    const result = await store.mutate((d, ctx) => markPaid(d, id, ctx));
    if (!result.ok) showError(result.error);
    else showSuccess('Marked as paid');
  });

  const reopen = useAction(async () => {
    const result = await store.mutate((d, ctx) => reopenInvoice(d, id, ctx));
    if (!result.ok) showError(result.error);
    else showSuccess('Reopened', 'This invoice counts as outstanding again.');
  });

  const voidDoc = useAction(async () => {
    setDialog(null);
    const result = await store.mutate((d, ctx) => voidDocument(d, id, ctx));
    if (!result.ok) showError(result.error);
    else showSuccess('Voided', 'The document is kept for your records but excluded from totals.');
  });

  const remove = useAction(async () => {
    setDialog(null);
    const result = await store.mutate((d) => deleteDraft(d, id));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    router.replace('/documents');
  });

  const duplicate = useAction(async () => {
    const result = await store.mutate((d, ctx) => duplicateAsDraft(d, id, ctx));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    router.replace(`/document/${result.doc.id}`);
  });

  const convert = useAction(async () => {
    setDialog(null);
    const result = await store.mutate((d, ctx) => convertEstimate(d, id, ctx));
    if (!result.ok) {
      showError(result.error);
      return;
    }
    router.replace(`/document/${result.doc.id}`);
  });

  const exportAction = useAction(async () => {
    if (!doc) return;
    clear();
    const outcome = await exportPdf({ doc, template, today, language: data.language });
    if (outcome.status === 'error') showError(outcome.error);
    else if (outcome.status === 'done') showSuccess('Done', outcome.detail);
  });

  const printAction = useAction(async () => {
    if (!doc) return;
    clear();
    const outcome = await printDocument({ doc, template, today, language: data.language });
    if (outcome.status === 'error') showError(outcome.error);
    else if (outcome.status === 'done') showSuccess('Done', outcome.detail);
  });

  if (!doc) {
    return (
      <Screen testID="screen-document-detail">
        <Banner tone="warning" testID="detail-missing" title="Document not found" message="It may have been deleted." />
        <Button label="Back to documents" testID="detail-back" onPress={() => router.replace('/documents')} />
      </Screen>
    );
  }

  const status = displayStatus(doc, today);
  const isInvoice = doc.kind === 'invoice';
  const title = isInvoice ? 'Invoice' : 'Estimate';

  return (
    <Screen testID="screen-document-detail">
      {feedback ? <Banner tone={feedback.tone} title={feedback.title} message={feedback.message} testID="detail-feedback" onDismiss={clear} /> : null}
      {store.saveError ? (
        <Banner tone="danger" testID="detail-save-error" title="Not saved" message={store.saveError} onDismiss={store.dismissSaveError} />
      ) : null}

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md }}>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="overline" tone="muted">
              {title.toUpperCase()}
            </AppText>
            <AppText variant="title" testID="detail-number">
              {doc.number || 'Draft (not numbered yet)'}
            </AppText>
            <AppText variant="body" tone="muted" testID="detail-customer" localize={false}>
              {doc.customer.name}
            </AppText>
          </View>
          <StatusPill status={status} testID="detail-status" />
        </View>

        <AppText variant="display" testID="detail-total" style={{ marginTop: spacing.lg }}>
          {formatMoney(doc.totals.totalCents, doc.currency)}
        </AppText>
        <AppText variant="caption" tone="muted">
          {doc.currency} {status === 'overdue' ? `\u00B7 overdue since ${formatDate(doc.dueDate)}` : ''}
        </AppText>

        {doc.status === 'draft' ? (
          <Banner
            tone="info"
            testID="detail-draft-note"
            title={`Issuing will allocate ${previewNumber(doc.kind, data.profile)}`}
            message="Until then this document has no number and can still be edited."
          />
        ) : null}
      </Card>

      {sourceEstimate ? (
        <Banner
          tone="info"
          testID="detail-source-estimate"
          title={`Created from estimate ${sourceEstimate.number || 'draft'}`}
          message="Amounts were copied from the accepted estimate."
          action={{
            label: 'Open the estimate',
            onPress: () => router.replace(`/document/${sourceEstimate.id}`),
            testID: 'detail-open-source',
          }}
        />
      ) : null}

      {linkedInvoice ? (
        <Banner
          tone="success"
          testID="detail-linked-invoice"
          title={`Already converted to ${linkedInvoice.number || 'a draft invoice'}`}
          message="Converting again will simply reopen that invoice, never create a second one."
          action={{
            label: 'Open the invoice',
            onPress: () => router.replace(`/document/${linkedInvoice.id}`),
            testID: 'detail-open-linked',
          }}
        />
      ) : null}

      <Card>
        <SectionHeader title="Summary" />
        <FieldRow>
          <Field>
            <KeyValue label="Issue date" value={formatDate(doc.issueDate)} testID="detail-issue-date" />
          </Field>
          <Field>
            <KeyValue label={isInvoice ? 'Due date' : 'Valid until'} value={formatDate(doc.dueDate)} testID="detail-due-date" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field>
            <KeyValue label="Billed to" value={doc.customer.name} testID="detail-billed-to" />
          </Field>
          <Field>
            <KeyValue label="From" value={doc.business.name} testID="detail-billed-from" />
          </Field>
        </FieldRow>
        {doc.status !== 'draft' ? (
          <AppText variant="caption" tone="muted" testID="detail-snapshot-note" style={{ marginTop: spacing.sm }}>
            These client and business details are a snapshot taken when the document was issued. Editing the client record
            or your profile later will not change this document.
          </AppText>
        ) : null}
      </Card>

      <Card padded={false} testID="detail-lines">
        <View style={{ padding: spacing.lg, paddingBottom: spacing.sm }}>
          <SectionHeader title="Line items" />
        </View>
        {doc.lines.map((line, index) => (
          <View key={line.id}>
            {index > 0 ? <Divider /> : null}
            <View
              style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: 2 }}
              testID={`detail-line-${index}`}
              accessible
              accessibilityLabel={t(`${line.description}, ${formatQuantity(line.quantityMilli)} at ${formatMoney(
                line.unitPriceCents,
                doc.currency,
              )}, amount ${formatMoney(lineAmountCents(line.quantityMilli, line.unitPriceCents), doc.currency)}`)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
                <AppText variant="bodyStrong" style={{ flex: 1 }} localize={false}>
                  {line.description}
                </AppText>
                <AppText variant="bodyStrong">
                  {formatMoney(lineAmountCents(line.quantityMilli, line.unitPriceCents), doc.currency)}
                </AppText>
              </View>
              <AppText variant="caption" tone="muted">
                {formatQuantity(line.quantityMilli)} x {formatMoney(line.unitPriceCents, doc.currency)}
              </AppText>
            </View>
          </View>
        ))}
        <Divider />
        <View style={{ padding: spacing.lg, gap: spacing.xs }}>
          <Row label="Subtotal" value={formatMoney(doc.totals.subtotalCents, doc.currency)} testID="detail-subtotal" />
          {doc.discountBp > 0 ? (
            <Row
              label={`Discount (${formatPercentLabel(doc.discountBp)})`}
              value={`-${formatMoney(doc.totals.discountCents, doc.currency)}`}
              testID="detail-discount"
            />
          ) : null}
          {doc.taxBp > 0 ? (
            <Row
              label={`Tax (${formatPercentLabel(doc.taxBp)})`}
              value={formatMoney(doc.totals.taxCents, doc.currency)}
              testID="detail-tax"
            />
          ) : null}
          <View style={{ height: 1, backgroundColor: palette.border, marginVertical: spacing.xs }} />
          <Row label="Total" value={formatMoney(doc.totals.totalCents, doc.currency)} strong testID="detail-grand-total" />
        </View>
      </Card>

      {doc.notes ? (
        <Card testID="detail-notes">
          <SectionHeader title="Notes" />
          <AppText variant="body" style={{ marginTop: spacing.sm }} localize={false}>
            {doc.notes}
          </AppText>
        </Card>
      ) : null}

      <Card>
        <SectionHeader title="Export" />
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" tone="muted">
              Layout
            </AppText>
            <SegmentedControl
              label="PDF layout"
              testID="detail-template"
              value={template}
              onChange={(t) => setTemplate(t as Template)}
              options={[
                { value: 'classic', label: 'Classic' },
                { value: 'modern', label: 'Modern' },
              ]}
            />
          </View>
          <AppText variant="caption" tone="muted" testID="detail-export-hint">
            {exportCapability.primaryHint}
          </AppText>
          <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
            <Button
              label={exportCapability.primaryLabel}
              icon="download"
              testID="detail-export"
              busy={exportAction.busy}
              onPress={exportAction.run}
            />
            {Platform.OS !== 'web' ? (
              <Button
                label={exportCapability.secondaryLabel}
                icon="printer"
                variant="secondary"
                testID="detail-print"
                busy={printAction.busy}
                onPress={printAction.run}
              />
            ) : null}
          </View>
        </View>
      </Card>

      <Card>
        <SectionHeader title="Actions" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md }}>
          {doc.status === 'draft' ? (
            <>
              <Button label="Edit" icon="edit-2" variant="secondary" testID="detail-edit" onPress={() => router.push(`/document/edit?id=${doc.id}`)} />
              <Button label="Issue" icon="send" testID="detail-issue" busy={issue.busy} onPress={() => setDialog('issue')} />
              <Button label="Delete" icon="trash-2" variant="danger" testID="detail-delete" onPress={() => setDialog('delete')} />
            </>
          ) : null}

          {isInvoice && doc.status === 'issued' ? (
            <Button label="Mark as paid" icon="check" testID="detail-mark-paid" busy={pay.busy} onPress={() => setDialog('paid')} />
          ) : null}

          {isInvoice && doc.status === 'paid' ? (
            <Button label="Reopen" icon="rotate-ccw" variant="secondary" testID="detail-reopen" busy={reopen.busy} onPress={reopen.run} />
          ) : null}

          {!isInvoice && doc.status !== 'void' ? (
            <Button
              label={linkedInvoice ? 'Open the invoice' : 'Convert to invoice'}
              icon="repeat"
              testID="detail-convert"
              busy={convert.busy}
              onPress={() => (linkedInvoice ? router.replace(`/document/${linkedInvoice.id}`) : setDialog('convert'))}
            />
          ) : null}

          <Button label="Duplicate as draft" icon="copy" variant="secondary" testID="detail-duplicate" busy={duplicate.busy} onPress={duplicate.run} />

          {doc.status === 'issued' ? (
            <Button label="Void" icon="slash" variant="danger" testID="detail-void" busy={voidDoc.busy} onPress={() => setDialog('void')} />
          ) : null}
        </View>

        {doc.status !== 'draft' ? (
          <AppText variant="caption" tone="muted" style={{ marginTop: spacing.md }}>
            Issued documents cannot be edited. Duplicate this one into a new draft if the amounts need to change.
          </AppText>
        ) : null}
      </Card>

      <ConfirmDialog
        visible={dialog === 'issue'}
        testID="detail-confirm-issue"
        title={`Issue this ${doc.kind}?`}
        message={`It will be numbered ${previewNumber(doc.kind, data.profile)} and the client, business and amounts will be frozen. This cannot be undone.`}
        confirmLabel="Issue"
        busy={issue.busy}
        onCancel={() => setDialog(null)}
        onConfirm={issue.run}
      />
      <ConfirmDialog
        visible={dialog === 'paid'}
        testID="detail-confirm-paid"
        title="Mark this invoice as paid?"
        message="It will stop counting towards your outstanding total. You can reopen it later."
        confirmLabel="Mark as paid"
        busy={pay.busy}
        onCancel={() => setDialog(null)}
        onConfirm={pay.run}
      />
      <ConfirmDialog
        visible={dialog === 'void'}
        testID="detail-confirm-void"
        title="Void this document?"
        message="It stays in your records for the audit trail but is excluded from all totals. This cannot be undone."
        confirmLabel="Void"
        tone="danger"
        busy={voidDoc.busy}
        onCancel={() => setDialog(null)}
        onConfirm={voidDoc.run}
      />
      <ConfirmDialog
        visible={dialog === 'delete'}
        testID="detail-confirm-delete"
        title="Delete this draft?"
        message="Drafts are deleted permanently. Issued documents can only be voided."
        confirmLabel="Delete"
        tone="danger"
        busy={remove.busy}
        onCancel={() => setDialog(null)}
        onConfirm={remove.run}
      />
      <ConfirmDialog
        visible={dialog === 'convert'}
        testID="detail-confirm-convert"
        title="Convert this estimate to an invoice?"
        message="A new draft invoice is created with the quoted lines and rates. Running this twice will reopen the same invoice rather than create a second one."
        confirmLabel="Convert"
        busy={convert.busy}
        onCancel={() => setDialog(null)}
        onConfirm={convert.run}
      />
    </Screen>
  );
}

function Row({ label, value, strong, testID }: { label: string; value: string; strong?: boolean; testID: string }) {
  const { labelValue } = useI18n();
  return (
    <View testID={testID} accessible accessibilityLabel={labelValue(label, value)} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <AppText variant={strong ? 'bodyStrong' : 'body'} tone={strong ? 'default' : 'muted'}>
        {label}
      </AppText>
      <AppText variant={strong ? 'heading' : 'body'}>{value}</AppText>
    </View>
  );
}
