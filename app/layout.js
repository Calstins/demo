import './globals.css';

export const metadata = {
  title: 'Aurum Digital Hub — Demo Marketplace',
  description:
    'Interactive demo of a digital goods marketplace: wallet, automated API delivery, manual orders and an admin dashboard. Sample data only. Built by Calstins Ltd.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=Figtree:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
