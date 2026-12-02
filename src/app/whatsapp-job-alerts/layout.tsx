
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'WhatsApp Job Alerts for Contractors | Gaupro South Africa',
  description: 'Get WhatsApp notifications about matching approved job opportunities delivered directly to your phone. Join South African professionals winning work in real-time.',
  alternates: {
    canonical: 'https://www.gaupro.co.za/whatsapp-job-alerts',
  },
  openGraph: {
    title: 'Never Miss a Job Opportunity - Gaupro WhatsApp Alerts',
    description: 'WhatsApp notifications about matching approved job opportunities for plumbers, electricians, and service pros.',
    url: 'https://www.gaupro.co.za/whatsapp-job-alerts',
    siteName: 'Gaupro',
    locale: 'en_ZA',
    type: 'website',
  },
};

export default function WhatsAppJobAlertsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
