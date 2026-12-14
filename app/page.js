import Script from 'next/script';

// The demo is a self-contained, backend-free app: all data lives in plain objects inside /public/demo.js.
// The containers below are filled by that script once the page has loaded.
export default function Page() {
  return (
    <>
      <div id="app" suppressHydrationWarning />
      <div id="modal" suppressHydrationWarning />
      <div className="toast" id="toast" aria-live="polite" suppressHydrationWarning />
      <Script src="/demo.js" strategy="afterInteractive" />
    </>
  );
}
