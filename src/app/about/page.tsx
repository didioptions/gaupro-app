import { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Check } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Gaupro is South Africa\'s platform for finding, comparing, and hiring verified local service professionals.',
  alternates: {
    canonical: 'https://www.gaupro.co.za/about',
  },
};

const customerBenefits = [
    { text: "100% Free to Use - Post unlimited job requests at no cost" },
    { text: "Pre-Verified Professionals - Pros undergo identity and qualification checks" },
    { text: "Authentic Reviews - Read genuine feedback from verified South African customers" },
    { text: "Competitive Pricing - Compare multiple quotes to find the best value" },
    { text: "Privacy Protected - Your contact details is only shared with pros you choose" },
    { text: "Fast Response Times - Get quotes from professionals ready to assist" },
    { text: "Mobile-Friendly - Access Gaupro anywhere, anytime" },
];

const proBenefits = [
    { text: "Qualified Leads - Connect with customers actively looking for your services" },
    { text: "Business Growth Tools - Analytics dashboard to track your performance" },
    { text: "Build Your Reputation - Collect reviews and showcase your best work" },
    { text: "Flexible Membership Plans - Choose a plan that fits your business size" },
    { text: "Fair Marketplace - No bidding wars, just quality-based competition" },
]

export default function AboutUsPage() {
  return (
    <main className="flex-grow bg-background">
      <div className="container mx-auto px-4 hide py-12 md:py-16">
        <div className="max-w-4xl mx-auto space-y-12">
          <header className="text-center space-y-4">
            <h1 className="text-3xl md:text-4xl tracking-tight">About Gaupro - South Africa's Service Professional Marketplace</h1>
            <p className="text-xl font-semibold text-primary">🌍 Connecting South Africa with Trusted Local Professionals</p>
            <p className="text-lg text-foreground">
              Gaupro is a South African platform for finding, comparing, and hiring verified local service professionals — making it simple, safe, and stress-free to get any job done right.
            </p>
             <p className="text-foreground">
              We connect South Africans with skilled professionals across 500+ service categories. Whether you need an emergency plumber in Johannesburg, a certified electrician in Cape Town, a reliable builder in Durban, or a creative web designer in Pretoria, Gaupro matches you with the right professional for your specific needs and budget.
            </p>
          </header>
          
          <section className="space-y-4 text-center p-8 bg-background rounded-lg">
              <h2 className="text-2xl">🚀 Our Mission: Transforming How South Africa Hires Professionals</h2>
              <p className="text-foreground max-w-3xl mx-auto">
                  At Gaupro, we're on a mission to modernize the service industry in South Africa by:
              </p>
              <ul className="list-inside space-y-2 text-foreground text-left md:text-center max-w-xl mx-auto">
                  <li>Making it effortless for customers to find trusted, qualified professionals</li>
                  <li>Empowering local businesses and independent contractors to grow their client base online</li>
                  <li>Building trust through transparency, verification, and authentic customer reviews</li>
                  <li>Supporting the growth of South Africa's small business economy</li>
              </ul>
              <p className="font-semibold pt-2">We believe every South African deserves access to quality, reliable services — and every skilled professional deserves the opportunity to thrive in the digital economy.</p>
          </section>

          <section className="space-y-4">
              <h2 className="text-2xl text-center">🤝 How Gaupro Works: Simple, Fast, Effective</h2>
              <div className="grid md:grid-cols-2 gap-8">
                  <div className="p-6 border rounded-lg">
                      <h3 className="text-xl font-semibold mb-3">For Customers:</h3>
                       <ul className="space-y-2 text-foreground">
                          <li><strong className="text-foreground">Post Your Job (Free)</strong> - Describe what you need in minutes</li>
                          <li><strong className="text-foreground">Receive Up to 3 Quotes</strong> - Get responses from interested professionals</li>
                          <li><strong className="text-foreground">Compare & Choose</strong> - Review profiles, ratings, portfolios, and prices</li>
                          <li><strong className="text-foreground">Hire with Confidence</strong> - Select your preferred pro and get the job done</li>
                      </ul>
                  </div>
                   <div className="p-6 border rounded-lg">
                      <h3 className="text-xl font-semibold mb-3">For Professionals:</h3>
                       <ul className="space-y-2 text-foreground">
                          <li><strong className="text-foreground">Create Your Profile</strong> - Showcase your skills, experience, and past work</li>
                          <li><strong className="text-foreground">Get Notified</strong> - Receive alerts for jobs matching your expertise</li>
                          <li><strong className="text-foreground">Send Quotes</strong> - Respond to interested customers with competitive quotes</li>
                          <li><strong className="text-foreground">Grow Your Business</strong> - Build your reputation through reviews and ratings</li>
                      </ul>
                  </div>
              </div>
               <p className="text-center text-foreground italic pt-4">No more endless searching. No unreliable classifieds. No middlemen. Just direct connections between customers and verified professionals.</p>
          </section>
          
          <section className="space-y-6">
              <h2 className="text-2xl text-center">💡 Why South Africans Choose Gaupro</h2>
              <div className="grid md:grid-cols-2 gap-8">
                  <div>
                      <h3 className="text-xl font-semibold mb-4">For Customers:</h3>
                      <ul className="space-y-3">
                      {customerBenefits.map((benefit, index) => (
                          <li key={index} className="flex items-start gap-2">
                              <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-foreground">{benefit.text}</span>
                          </li>
                      ))}
                      </ul>
                  </div>
                   <div>
                      <h3 className="text-xl font-semibold mb-4">For Service Professionals:</h3>
                       <ul className="space-y-3">
                      {proBenefits.map((benefit, index) => (
                          <li key={index} className="flex items-start gap-2">
                              <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-foreground">{benefit.text}</span>
                          </li>
                      ))}
                      </ul>
                  </div>
              </div>
          </section>

           <section className="space-y-6 text-center">
              <h2 className="text-2xl">🌱 Empowering South Africa's Service Economy</h2>
               <p className="text-foreground max-w-3xl mx-auto">
                  Gaupro is more than a marketplace — we're a catalyst for economic growth in South Africa.
              </p>
               <p className="text-foreground max-w-3xl mx-auto">
                  We're proud to support South African entrepreneurs, from established companies to emerging freelancers, helping them expand their customer reach, build credibility, compete fairly, and access business tools typically reserved for large companies.
              </p>
          </section>

          <section className="space-y-4">
              <h2 className="text-2xl text-center">📍 Serving Major Cities Across South Africa</h2>
               <p className="text-foreground text-center">
                  Gaupro connects you with professionals in areas including:
              </p>
              <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                      <h3 className="font-semibold text-center">Active Hubs:</h3>
                      <ul className="list-disc list-inside text-foreground text-center">
                          <li>Johannesburg & Sandton</li>
                          <li>Cape Town & Surrounds</li>
                          <li>Durban & Pietermaritzburg</li>
                          <li>Pretoria & Centurion</li>
                          <li>Port Elizabeth & East London</li>
                          <li>Bloemfontein & Kimberley</li>
                      </ul>
                  </div>
                   <div>
                      <h3 className="font-semibold text-center">Popular Services:</h3>
                      <ul className="list-disc list-inside text-foreground text-center">
                          <li>Home renovations & Repairs</li>
                          <li>Solar installations & Electrical</li>
                          <li>Garden services & Maintenance</li>
                          <li>IT & Business Consulting</li>
                      </ul>
                  </div>
              </div>
               <p className="text-center pt-2">
                  Gaupro connects you with skilled professionals in your area.
              </p>
          </section>

          <section className="space-y-4">
              <h2 className="text-2xl text-center">🏅 Our Commitment to Quality & Trust</h2>
              <div className="grid md:grid-cols-2 gap-8">
                   <div className="p-6 border rounded-lg bg-card">
                      <h3 className="text-xl font-semibold mb-3">Professional Verification Process:</h3>
                       <ul className="space-y-2 text-foreground">
                          <li>✓ Identity verification</li>
                          <li>✓ Business registration checks (where applicable)</li>
                          <li>✓ Qualification validation</li>
                          <li>✓ Continuous performance monitoring</li>
                      </ul>
                  </div>
                   <div className="p-6 border rounded-lg bg-card">
                      <h3 className="text-xl font-semibold mb-3">Customer Protection:</h3>
                       <ul className="space-y-2 text-foreground">
                          <li>Transparent comparison of quotes</li>
                          <li>Dispute resolution support</li>
                          <li>Review authenticity monitoring</li>
                          <li>Secure communication tools</li>
                      </ul>
                  </div>
              </div>
          </section>

          <section className="space-y-6 text-center border-t pt-12">
               <h2 className="text-2xl">🚀 Join the Gaupro Community Today</h2>
               <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                   <div>
                      <p className="mb-2">For Customers:</p>
                      <Button asChild size="lg">
                          <Link href="/post-request">Post a Job Free →</Link>
                      </Button>
                   </div>
                    <div>
                      <p className="mb-2">For Professionals:</p>
                      <Button asChild size="lg" variant="secondary">
                          <Link href="/pro/signup">Join as a Pro →</Link>
                      </Button>
                   </div>
               </div>
          </section>

        </div>
      </div>
    </main>
  );
}
