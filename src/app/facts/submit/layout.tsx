import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Submit a Fact',
  robots: { index: false, follow: true },
};

export default function SubmitLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
