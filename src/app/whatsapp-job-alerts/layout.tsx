
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'WhatsApp Job Alerts for Contractors | Gaupro South Africa',
  description: 'Get matching customer job requests delivered directly to your WhatsApp. Join 15,000+ South African professionals winning work in real-time.',
  alternates: {
    canonical: 'https://www.gaupro.co.za/whatsapp-job-alerts',
  },
  openGraph: {
    title: 'Never Miss a Job Again - Gaupro WhatsApp Alerts',
    description: 'Real-time job notifications for plumbers, electricians, and service pros in Gauteng.',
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
