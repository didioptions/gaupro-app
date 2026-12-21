import { allServices } from './service-questions';
import { allLocations } from './locations';

/**
 * SEO Utility to generate unique, high-quality content for South African service pages.
 * Optimized for Johannesburg and Gauteng targeting.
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
  if (!locationSlug || locationSlug === 'undefined' || locationSlug === 'null' || locationSlug === '') {
    return "South Africa";
  }
  
  const found = allLocations.find(l => l.value === locationSlug);
  if (found) return found.label;
  
  // Robust casing for slugs
  return locationSlug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Generates an attractive meta description for Google results.
 */
export function getMetaDescription(serviceSlug: string, locationName: string) {
  const s = getPluralServiceLabel(serviceSlug).toLowerCase();
  const l = locationName;

  const customDescriptions: Record<string, string> = {
    'rubble-removal': `Looking for reliable rubble removal in ${l}? Get up to 3 quotes for building waste, garden refuse, and site clearing. Vetted teams with 4-ton and 8-ton trucks available. Request your free quote now!`,
    'tlb-hire': `Hire a TLB with a professional operator for earthworks, digging, or site leveling in ${l}. Compare up to 3 quotes from verified plant hire companies. Safe, fast, and affordable.`,
    'swimming-pool-demolition': `Need to remove an old pool in ${l}? Get expert quotes for pool demolition, backfilling, and site restoration. Safe and efficient service from vetted local pros.`,
    'site-clearance': `Professional site clearance in ${l}. From vegetation removal to bulk earthworks, connect with vetted contractors and get up to 3 free quotes.`,
    'demolition': `Structural demolition specialists in ${l}. Safe, controlled, and efficient removal of buildings and walls. Compare quotes from vetted local pros.`,
    'electrician': `Qualified electricians in ${l} for CoC certificates, repairs, and installations. Get up to 3 free quotes from vetted local experts.`,
    'plumber': `Emergency plumbers in ${l} for burst pipes, geyser repairs, and blockages. Connect with vetted local pros and hire with confidence.`,
    'swimming-pool-builders': `Build your dream pool in ${l}. Compare designs and quotes from the best local swimming pool builders. Quality craftsmanship guaranteed.`,
    'builders': `Trusted builders in ${l} for renovations, extensions, and new builds. Connect with vetted professionals ready to assist with your project.`,
    'welders': `Expert welding and metal fabrication in ${l}. From burglar bars to custom gates, find top-rated welders and get up to 3 free quotes today.`
  };

  return customDescriptions[serviceSlug] || `Compare top-rated ${s} in ${l}. Receive up to 3 free quotes from vetted local professionals, read reviews, and hire with confidence on Gaupro.`;
}

export function generateServiceStats(professionalsCount: number, reviewsTotal: number, locationName: string) {
  // Avoid random hydration issues
  return {
    professionals: professionalsCount || 0,
    reviews: reviewsTotal || 0,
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
    { label: "8-Ton Truck Load", price: "R1,800 - R2,800" },
    { label: "Site Clearance", price: "From R4,500" }
  ],
  "tlb-hire": [
    { label: "Daily Rate (8h)", price: "R3,800 - R5,800" },
    { label: "Establishment Fee", price: "R1,500 - R3,500" },
    { label: "Weekly Hire", price: "Discounted Rates" }
  ]
};

export function getPricingGuide(serviceSlug: string): PricingItem[] | null {
  return pricingData[serviceSlug] || null;
}

export function generateAboutContent(service: string, location: string) {
  const l = getLocationLabel(location);
  const plural = getPluralServiceLabel(service);

  return `
    <div class="space-y-6">
      <section>
        <h2 class="text-2xl font-bold mb-4">${plural} in ${l}</h2>
        <p>Finding reliable ${service.replace(/-/g, ' ')} services in ${l} is essential for your property maintenance or business operations. Gaupro connects you with trusted local professionals. Receive up to 3 competitive quotes from matching experts today and get your project started with peace of mind.</p>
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
      a: `Prices vary based on project complexity and specific requirements. We recommend requesting up to 3 quotes through Gaupro to compare current market rates from vetted professionals in ${l}.`
    },
    {
      q: `How quickly can I get help in ${l}?`,
      a: `Gaupro is designed for speed. Most users in ${l} receive their first response or quote from a matched professional within 20 to 60 minutes of submitting their request.`
    },
    {
      q: `Are the professionals in ${l} verified?`,
      a: `Yes. Every professional listed on Gaupro undergoes an identification check. Look for the 'Verified Pro' badge on their profiles for extra peace of mind when hiring in ${l}.`
    }
  ];
}

export function generateNearbyAreasIntro(service: string, location: string) {
  const s = getServiceLabel(service).toLowerCase();
  const l = getLocationLabel(location);
  return `Looking for ${s} near ${l}? We also have vetted experts covering the following surrounding suburbs:`;
}

export function generatePopularServicesIntro(location: string) {
  const l = getLocationLabel(location);
  return `Residents and business owners in ${l} frequently request these top-rated services through the Gaupro platform:`;
}

export function generateRelatedServicesIntro(service: string) {
  const s = getServiceLabel(service).toLowerCase();
  return `Clients searching for ${s} often require these complementary professional services to complete their projects:`;
}
