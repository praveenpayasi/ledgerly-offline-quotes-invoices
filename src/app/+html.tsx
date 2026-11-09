import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

/**
 * Root HTML document for the web build.
 *
 * This file is web-only and runs in Node during static rendering, so it has no access
 * to the DOM, to browser APIs or to the app store. It only sets the document shell:
 * title, description, theme colour and the canvas background, so the first paint does
 * not flash white before React mounts.
 */
export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>Ledgerly - Offline Quotes &amp; Invoices</title>
        <meta
          name="description"
          content="Ledgerly keeps your quotes and invoices on your own device. No account, no server, no sync."
        />
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#F7F4EE" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#131614" />

        {/* Matches native ScrollView behaviour by disabling body scrolling. */}
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: BACKGROUND_CSS }} />

        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

/** Keeps the pre-hydration background in step with the active colour scheme. */
const BACKGROUND_CSS = `
body { background-color: #F7F4EE; }
@media (prefers-color-scheme: dark) { body { background-color: #131614; } }
`;
