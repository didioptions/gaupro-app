import { allServices } from '@/lib/services-list';
import { allLocations } from '@/lib/locations';
import ServicePageClient from '@/components/services/service-page-client';
import { getPluralServiceLabel, getLocationLabel, getMetaDescription } from '@/lib/seo-utils';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ service: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateStaticParams() {
  // Generate only a subset of popular services statically to prevent build worker crashes.
  // Other pages will be generated on-demand.
  const popularServices = [
    'plumber', 'electrician', 'builders', 'painter', 
    'cleaning-service', 'movers', 'handyman', 
    'solar-systems', 'rubble-removal', 'tree-felling'
  ];
  
  return popularServices.map((service) => ({
    service,
  }));
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { service } = await params;
  const sParams = await searchParams;

  const serviceItem = allServices.find(s => s.value === service);
  if (!serviceItem) {
    return { title: 'Service Not Found' };
  }

  const rawLocation = sParams?.location;
  const location =
    typeof rawLocation === 'string'
      ? rawLocation.trim().toLowerCase()
      : undefined;

  const isValidLocation = location ? allLocations.some(l => l.value === location) : false;

  const s = getPluralServiceLabel(service);
  const l = getLocationLabel(location);
  
  const title = `${s} in ${l}`;
  const description = getMetaDescription(service, l);

  const canonicalUrl = `https://www.gaupro.co.za/services/${service}${isValidLocation && location ? `?location=${location}` : ''}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function ServicePage({ params, searchParams }: PageProps) {
  const { service } = await params;
  const sParams = await searchParams;

  if (!allServices.find(s => s.value === service)) {
    notFound();
  }

  return <ServicePageClient params={{ service }} searchParams={sParams} />;
}
