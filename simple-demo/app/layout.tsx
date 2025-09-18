import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vape Runners - Fast Vape Delivery',
  description: 'Premium vapes delivered fast with age verification',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}