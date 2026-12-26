import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Deal Alerts',
  robots: { index: false, follow: true },
};

export default function AlertsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
