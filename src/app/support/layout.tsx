import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Support Ticket Assistant — Flying AI Learning Villa',
  description:
    'Transform support tickets into structured insights and safe responses using AI. Analyze tickets, detect risks, classify issues, and generate professional customer responses.',
  keywords: [
    'AI support',
    'ticket analysis',
    'customer service',
    'risk detection',
    'sentiment analysis',
    'support automation',
  ],
  openGraph: {
    title: 'AI Support Ticket Assistant',
    description: 'Transform support tickets into structured insights and safe responses using AI.',
    type: 'website',
  },
};

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
