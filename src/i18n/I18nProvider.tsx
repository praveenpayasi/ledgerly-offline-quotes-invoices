import { createContext, ReactNode, useCallback, useContext, useMemo } from 'react';
import { Language } from '../domain/types';
import { composeAccessibilityLabel, translate } from './messages';

interface I18nValue {
  language: Language;
  t: (text: string) => string;
  node: (value: ReactNode) => ReactNode;
  labelValue: (label: string, value: string, localizeValue?: boolean) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function translateString(language: Language, value: string): string {
  if (language === 'en' || value.length === 0) return value;
  const leading = value.match(/^\s*/)?.[0] ?? '';
  const trailing = value.match(/\s*$/)?.[0] ?? '';
  const compact = value.trim().replace(/\s+/g, ' ');
  if (!compact) return value;
  return `${leading}${translate(language, compact)}${trailing}`;
}

function translateNode(language: Language, value: ReactNode): ReactNode {
  if (typeof value === 'string') return translateString(language, value);
  if (Array.isArray(value)) return value.map((child) => translateNode(language, child));
  return value;
}

export function I18nProvider({ language, children }: { language: Language; children: ReactNode }) {
  const t = useCallback((text: string) => translateString(language, text), [language]);
  const node = useCallback((value: ReactNode) => translateNode(language, value), [language]);
  const labelValue = useCallback(
    (label: string, value: string, localizeValue = false) =>
      composeAccessibilityLabel(language, label, value, localizeValue),
    [language],
  );
  const value = useMemo<I18nValue>(
    () => ({ language, t, node, labelValue }),
    [language, t, node, labelValue],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}
