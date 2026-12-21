import { allServices } from '@/lib/service-questions';
import { allLocations } from '@/lib/locations';
import ServicePageClient from '@/components/services/service-page-client';
import { getPluralServiceLabel, getLocationLabel, generateFAQs, getMetaDescription } from '@/lib/seo-utils';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ service: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateStaticParams() {
  return allServices.map((service) => ({
    service: service.value,
  }));
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { service } = await params;
  const sParams = await searchParams;

  const serviceItem = allServices.find(s => s.value === service);
  if (!serviceItem) {
    return {
      title: 'Service Not Found',
    };
  }

  const location = (sParams?.location as string)?.toLowerCase();
  const isValidLocation = location ? allLocations.some(l => l.value === location) : true;

  const s = getPluralServiceLabel(service);
  const l = getLocationLabel(location);
  
  // Root layout handles "| Gaupro" automatically. We provide a descriptive, keyword-rich prefix.
  const title = `${s} in ${l} | Compare Trusted Pros`;
  const description = getMetaDescription(service, l);

  const canonicalUrl = `https://www.gaupro.co.za/services/${service}${isValidLocation && location ? `?location=${location}` : ''}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | Gaupro`,
      description,
      url: canonicalUrl,
      siteName: 'Gaupro',
      locale: 'en_ZA',
      type: 'website',
    },
  };
}

export default async function ServicePage({ params, searchParams }: PageProps) {
  const { service } = await params;
  const sParams = await searchParams;

  if (!allServices.find(s => s.value === service)) {
    notFound();
  }

  const s = getPluralServiceLabel(service);
  const location = (sParams?.location as string)?.toLowerCase();
  const l = getLocationLabel(location);
  const faqs = generateFAQs(service, location);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": `${s} in ${l}`,
    "description": `Professional ${s.toLowerCase()} for home and business in ${l}.`,
    "provider": {
      "@type": "Organization",
      "name": "Gaupro",
      "url": "https://www.gaupro.co.za"
    },
    "areaServed": {
      "@type": "City",
      "name": l
    }
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.gaupro.co.za"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": s,
        "item": `https://www.gaupro.co.za/services/${service}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": l,
        "item": `https://www.gaupro.co.za/services/${service}${location ? `?location=${location}` : ''}`
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ServicePageClient params={{ service }} searchParams={sParams} />
    </>
  );
}
