import { allServices } from './service-questions';
import { allLocations } from './locations';

/**
 * SEO Utility to generate unique, high-quality content for South African service pages.
 * Optimized for Johannesburg Lead Machine services.
 */

const pluralOverrides: Record<string, string> = {
  "security": "Security Services",
  "tlb-hire": "TLB Hire",
  "plant-hire": "Plant Hire",
  "skip-hire": "Skip Hire",
  "access-control": "Access Control Services",
  "accounting": "Accounting Services",
  "agricultural": "Agricultural Services",
  "air-conditioning": "Air Conditioning Services",
  "alarm-systems": "Alarm Systems",
  "auto-glass": "Auto Glass Specialists",
  "building-materials": "Building Materials",
  "carpentry": "Carpentry Services",
  "cleaning-service": "Cleaning Services",
  "debt-collection": "Debt Collection Agencies",
  "fencing": "Fencing Contractors",
  "flooring": "Flooring Specialists",
  "insurance": "Insurance Brokers",
  "landscaping": "Landscaping Services",
  "networking": "Networking Specialists",
  "painting": "Painting Contractors",
  "pest-control": "Pest Control Services",
  "plumbing": "Plumbing Services",
  "roofing": "Roofing Specialists",
  "site-clearance": "Site Clearance Services",
  "swimming-pool-demolition": "Swimming Pool Demolition",
  "transportation": "Transportation Services",
  "waterproofing": "Waterproofing Specialists"
};

export function getServiceLabel(serviceSlug: string) {
  const service = allServices.find(s => s.value === serviceSlug);
  return service?.label || serviceSlug.replace(/-/g, ' ');
}

export function getPluralServiceLabel(serviceSlug: string) {
  if (pluralOverrides[serviceSlug]) return pluralOverrides[serviceSlug];
  const label = getServiceLabel(serviceSlug);
  if (label.endsWith('s') || label.endsWith('Hire') || label.endsWith('Services')) return label;
  return `${label}s`;
}

export function getLocationLabel(locationSlug: string | undefined) {
  if (!locationSlug) return "South Africa";
  const found = allLocations.find(l => l.value === locationSlug);
  if (found) return found.label;
  
  return locationSlug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function generateServiceStats(professionalsCount: number, reviewsTotal: number, locationName: string) {
  return {
    professionals: professionalsCount,
    reviews: reviewsTotal,
    cities: 24,
    completedBase: 200
  };
}

interface PricingItem {
  label: string;
  price: string;
}

const pricingData: Record<string, PricingItem[]> = {
  "plumber": [
    { label: "Standard Call-out", price: "R450 - R850" },
    { label: "Minor Repair", price: "R900 - R1,800" },
    { label: "Full Installation", price: "Custom Quote" }
  ],
  "rubble-removal": [
    { label: "4-Ton Truck Load", price: "R950 - R1,450" },
    { label: "6-Ton Truck Load", price: "R1,600 - R2,400" },
    { label: "Site Clearance", price: "From R4,500" }
  ],
  "tlb-hire": [
    { label: "Daily Rate (8h)", price: "R3,800 - R5,800" },
    { label: "Establishment Fee", price: "R1,500 - R3,500" },
    { label: "Weekly Hire", price: "Discounted Rates" }
  ],
  "demolition": [
    { label: "Internal Wall", price: "R8,000 - R16,000" },
    { label: "Small Structure", price: "R25,000 - R55,000" },
    { label: "Full Site Demo", price: "Custom Quote" }
  ],
  "swimming-pool-demolition": [
    { label: "Standard Removal", price: "R25,000 - R45,000" },
    { label: "Backfill & Compact", price: "R15,000 - R25,000" },
    { label: "Difficult Access", price: "Custom Quote" }
  ],
  "site-clearance": [
    { label: "Small Plot (<1000m²)", price: "R4,500 - R12,000" },
    { label: "Commercial Site", price: "Per Hectare" },
    { label: "Vegetation Strip", price: "Custom Quote" }
  ],
  "accounting": [
    { label: "Personal Tax Return", price: "From R750" },
    { label: "Company Registration", price: "From R1,200" },
    { label: "Monthly Bookkeeping", price: "Custom Quote" }
  ],
  "lawyers": [
    { label: "Initial Consultation", price: "R1,200 - R2,500" },
    { label: "Contract Drafting", price: "From R3,500" },
    { label: "Litigation Services", price: "Hourly Rate" }
  ]
};

export function getPricingGuide(serviceSlug: string): PricingItem[] | null {
  return pricingData[serviceSlug] || null;
}

export function generateAboutContent(service: string, location: string) {
  const s = getServiceLabel(service);
  const l = getLocationLabel(location);
  const plural = getPluralServiceLabel(service);

  if (service === 'plumber') {
    return `
      <div class="space-y-6">
        <section>
          <h2 class="text-3xl font-bold mb-4">Professional Plumbing Solutions in ${l}</h2>
          <p>When a pipe bursts or a geyser fails, you need a verified expert who understands the unique plumbing infrastructure of ${l}. Gaupro connects you with professionals ready to assist.</p>
        </section>
        <section class="bg-primary/5 p-6 rounded-xl border-l-4 border-l-primary">
          <h3 class="text-xl font-bold mb-3">PIRB & CoC Compliance</h3>
          <p class="text-sm">Major plumbing work in ${l}—specifically geyser installations—should be performed by a registered plumber who can issue a Certificate of Compliance (CoC).</p>
        </section>
      </div>
    `;
  }

  return `
    <div class="space-y-6">
      <section>
        <h2 class="text-2xl font-bold mb-4">${plural} in ${l}</h2>
        <p>Finding reliable ${s.toLowerCase()} services in ${l} is essential for your property maintenance. Gaupro connects you with the most trusted professionals in the area. Receive up to 3 competitive quotes from matching local experts today.</p>
      </section>
    </div>
  `;
}

export function generateFAQs(service: string, location: string) {
  const l = getLocationLabel(location);
  const s = getServiceLabel(service);
  return [
    {
      q: `How much does ${s.toLowerCase()} cost in ${l}?`,
      a: `Prices vary based on project complexity. We recommend requesting up to 3 quotes through Gaupro to compare current market rates in ${l}.`
    },
    {
      q: `How quickly can I get help in ${l}?`,
      a: `Most ${l} users receive their first response from a professional within 20 to 60 minutes.`
    }
  ];
}

export function generateNearbyAreasIntro(service: string, location: string) {
  const s = getServiceLabel(service).toLowerCase();
  const l = getLocationLabel(location);
  return `Looking for ${s} near ${l}? We also cover the following surrounding suburbs:`;
}

export function generatePopularServicesIntro(location: string) {
  const l = getLocationLabel(location);
  return `Homeowners in ${l} frequently request the following services through Gaupro:`;
}

export function generateRelatedServicesIntro(service: string) {
  const s = getServiceLabel(service).toLowerCase();
  return `Clients searching for ${s} often require these complementary services:`;
}
