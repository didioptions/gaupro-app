import { allServices } from '@/lib/services-list';
import Link from 'next/link';
import { allLocations } from '@/lib/locations';
import { Metadata } from 'next';
import { getLocationLabel } from '@/lib/seo-utils';

interface PageProps {
  params: Promise<{ location: string }>;
}

export async function generateStaticParams() {
  // Generate only major cities statically to reduce build resource usage.
  const majorCities = [
    'johannesburg', 'pretoria', 'cape-town', 'durban', 
    'sandton', 'randburg', 'centurion', 'midrand', 'port-elizabeth'
  ];

  return majorCities.map((location) => ({
    location,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { location } = await params;
  const l = getLocationLabel(location);
  const title = `Vetted Service Professionals in ${l}`;
  const description = `Find and compare top-rated local professionals in ${l}. From plumbers to accountants, get up to 3 free quotes from vetted experts in your area.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://www.gaupro.co.za/services/in/${location}`,
    },
  };
}

export default async function ServicesByLocationPage({ params }: PageProps) {
  const { location } = await params;
  const locationName = getLocationLabel(location);

  const uniqueServiceLabels = Array.from(new Set(allServices.map(s => s.label)));
  const sortedServices = uniqueServiceLabels.sort((a, b) => a.localeCompare(b));

  return (
    <main className="flex-grow bg-background">
        <div className="container mx-auto px-4 py-12 md:py-16">
            <header className="mb-10">
                <h1 className="text-3xl font-bold mb-4">Find Trusted Service Professionals in {locationName}</h1>
                <p className="text-muted-foreground max-w-4xl leading-relaxed">
                    Looking for reliable home or business services in {locationName}? Gaupro connects you with top-rated local professionals — from handymen, plumbers, and electricians to accountants and contractors. Discover vetted experts and businesses reviewed by real residents in the {locationName} area. Compare quotes, check ratings, and hire with confidence today.
                </p>
            </header>
            <div className="border p-6 md:p-10 rounded-xl bg-secondary/5">
                <div className="columns-2 md:columns-4 gap-x-8">
                    {sortedServices.map((serviceLabel) => {
                        const service = allServices.find(s => s.label === serviceLabel);
                        const href = service ? `/services/${service.value}?location=${location}` : '#';
                        return (
                            <Link key={serviceLabel} href={href} className="block text-sm text-foreground hover:text-primary py-1.5 transition-colors">
                                {serviceLabel}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    </main>
  );
}
