import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle, ShieldCheck, Star, Users, MapPin, Search, ArrowRight, MessageSquare, BadgeCheck, MessageCircle, UserPlus, Bell, Lock } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';

const howItWorksSteps = [
  {
    icon: '🔍',
    title: 'Step 1: Tell Us What You Need',
    description: 'It starts with your job request. Just answer a few quick questions—like your location, what service you need, and your preferred time. This helps us find the best local professionals for your specific task.',
    example: '“I need a plumber in Sandton to fix a leaking tap tomorrow.”',
  },
  {
    icon: '💬',
    title: 'Step 2: Get Matched with Verified Pros',
    description:
      'Receive responses from local professionals who are interested and available. Each pro is verified by Gaupro to ensure authenticity and real experience.',
    details: [
      'Quotes or pricing estimates from top pros',
      'Ratings and reviews from real customers',
      'Profile details and contact info',
    ],
  },
  {
    icon: '🤝',
    title: 'Step 3: Choose the Right Pro',
    description:
      'Compare your options easily—no pressure, no middleman. To ensure you aren\'t overwhelmed with calls, we limit each job to a maximum of 3 professional responses, keeping the process simple and manageable for you.',
    details: [
      'Compare prices and experience side-by-side',
      'Read verified reviews from your neighbors',
      'View photos of previous work and portfolios',
      'Choose who feels right for your project',
    ],
  },
  {
    icon: '💼',
    title: 'Step 4: Get the Job Done',
    description:
      'Once you’ve chosen your pro, they’ll contact you to confirm your booking or schedule the job. Gaupro connects you directly—so you can agree on payment, timing, and project details with your chosen provider.',
    tip: 'Pro Tip: Always confirm final project details in writing',
  },
  {
    icon: '⭐',
    title: 'Step 5: Review Your Experience',
    description:
      'After your job is done, leave a review to help other customers make informed decisions. Your feedback also helps great professionals grow their business—and keeps our community trusted and transparent.',
    details: ['Communication', 'Quality of work', 'Value for money', 'Professionalism'],
  },
];

const popularServices = [
  { value: 'plumber', label: 'Plumbers' },
  { value: 'electrician', label: 'Electricians' },
  { value: 'builders', label: 'Builders' },
  { value: 'painter', label: 'Painters' },
  { value: 'cleaning-service', label: 'Cleaning Services' },
  { value: 'movers', label: 'Movers' },
  { value: 'handyman', label: 'Handymen' },
  { value: 'solar-systems', label: 'Solar Systems' },
  { value: 'security', label: 'Security' },
  { value: 'rubble-removal', label: 'Rubble Removal' },
  { value: 'gardeners', label: 'Gardeners' },
  { value: 'tree-felling', label: 'Tree Felling' },
  { value: 'roofing', label: 'Roofing' },
  { value: 'paving', label: 'Paving' },
  { value: 'interior-designing', label: 'Interior Designers' },
];

const faqs = [
    {
        q: "How can I find local professionals on Gaupro?",
        a: "Finding local professionals on Gaupro is designed to be a fast and intuitive process. Simply visit our homepage or the \"Post Request\" page and tell us what you need. You'll be asked a few quick questions about the nature of your job, your specific location, and your preferred timeline. Our smart matching technology then analyzes your requirements and alerts the most relevant service providers in your area. Instead of you spending hours calling around, the professionals come to you. You’ll receive notifications when pros are interested, allowing you to view their detailed profiles, which showcase their past work, customer reviews, and status."
    },
    {
        q: "Is it really free to get quotes online through Gaupro?",
        a: "Yes, Gaupro is 100% free for customers to use. You can post unlimited job requests across any of our 500+ service categories without any cost. When you submit a request to get quotes online, our platform facilitates the connection between you and qualified professionals. These experts pay a small fee to access your contact details and send you a personalized quote, but there is absolutely no cost or hidden commission charged to the customer. You are also under no obligation to hire any of the professionals who provide quotes."
    },
    {
        q: "How does Gaupro ensure I connect with trusted service providers?",
        a: "Trust is the cornerstone of the Gaupro community. Every professional on our platform is encouraged to go through our comprehensive \"Pro Verified\" process, which involves identity verification and business credential checks. Furthermore, we maintain a robust, transparent review system where real customers in your community share their honest experiences. You can see exactly how a contractor has performed on previous jobs, including ratings for communication, quality of work, and value for money."
    },
    {
        q: "Can I find specific trades like plumbers near me or electricians near me on the platform?",
        a: "Absolutely. Gaupro has an extensive network of specialized tradespeople covering major cities across South Africa. If you need plumbers near me to fix a burst pipe, or searching for electricians near me to handle a complex rewiring project, Gaupro is the fastest way to get help. Our platform is built to handle specific keyword searches and category selections, ensuring your request reaches the right hands."
    },
    {
        q: "How does the quote comparison process work on Gaupro?",
        a: "The quote comparison process is one of the most powerful features of Gaupro, designed to give you total control over your hiring decisions. Once you post your job, you can receive up to three competitive quotes. We limit responses to 3 professionals to keep the process manageable and avoid overwhelming you. Instead of receiving just a price, you get a link to each professional's full business profile. This allows you to perform a side-by-side comparison that goes beyond just the bottom line. You can weigh the quoted price against the professional's years of experience and their average customer rating."
    }
];

export default function HowItWorksPage() {
  const faqSchema = {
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

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://gaupro.co.za"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "How It Works",
        "item": "https://gaupro.co.za/how-it-works"
      }
    ]
  };

  return (
    <main className="flex-grow">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-background border-b">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-normal mb-6 max-w-4xl mx-auto leading-tight">
            How Gaupro Works: Find Trusted Local Professionals Fast
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
            Connect with qualified local service providers near you. No more endless searching—simply tell us what you need, get quotes online, and hire with confidence. Gaupro makes it simple, safe, and secure to find the best talent in South Africa.
          </p>
          <Button asChild size="lg" className="px-10 py-7 text-lg bg-red-600 hover:bg-red-700 h-auto">
              <Link href="/post-request">Get Quotes Now</Link>
          </Button>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-normal text-center mb-16">The Simple 5-Step Process</h2>
          <div className="space-y-20 border-b pb-20">
            {howItWorksSteps.map((step, index) => (
              <div key={index} className="flex flex-col sm:flex-row items-start gap-8 group">
                <div className="text-6xl flex-shrink-0 mx-auto sm:mx-0 bg-secondary/50 w-24 h-24 flex items-center justify-center rounded-2xl group-hover:bg-primary/10 transition-colors">
                    {step.icon}
                </div>
                <div className="flex-grow text-center sm:text-left">
                  <h3 className="text-2xl font-normal mb-4 text-foreground">{step.title}</h3>
                  <p className="text-muted-foreground mb-4 text-lg leading-relaxed">{step.description}</p>
                  {step.example && (
                      <p className="text-foreground italic bg-secondary/30 p-4 rounded-xl border border-dashed">
                          {step.example}
                      </p>
                  )}
                  {step.details && (
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
                          {step.details.map(detail => (
                              <li key={detail} className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                                  <span>{detail}</span>
                              </li>
                          ))}
                      </ul>
                  )}
                   {step.tip && (
                      <p className="text-sm font-semibold text-primary mt-6 flex items-center gap-2">
                         <BadgeCheck className="h-5 w-5" />
                         {step.tip}
                      </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Professional WhatsApp Section */}
          <div className="mt-20 space-y-12">
              <div className="text-center">
                  <h2 className="text-3xl font-bold mb-4">For Professionals: WhatsApp Job Alerts</h2>
                  <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                      Grow your business by receiving notifications about approved job requests matching your services and locations directly on your phone.
                  </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                  {[
                      { icon: <UserPlus className="h-6 w-6" />, title: "1. Create Free Profile", desc: "Sign up and list your services, photos, and coverage areas to build your digital reputation." },
                      { icon: <MessageCircle className="h-6 w-6" />, title: "2. Opt in to Alerts", desc: "Enable WhatsApp notifications in your profile settings to stay updated on the go." },
                      { icon: <Bell className="h-6 w-6" />, title: "3. Receive Job Matches", desc: "Get WhatsApp notifications about approved job opportunities that match your specific trade." },
                      { icon: <Lock className="h-6 w-6" />, title: "4. Unlock & Connect", desc: "Browse full job details on Gaupro and unlock customer contact info using your credits to send a quote." }
                  ].map((proStep, i) => (
                      <Card key={i} className="border-0 shadow-sm bg-secondary/20">
                          <CardContent className="p-6 flex gap-4">
                              <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                  {proStep.icon}
                              </div>
                              <div>
                                  <h4 className="font-bold text-lg mb-1">{proStep.title}</h4>
                                  <p className="text-sm text-muted-foreground leading-relaxed">{proStep.desc}</p>
                              </div>
                          </CardContent>
                      </Card>
                  ))}
              </div>

              <div className="text-center pt-6">
                  <Button asChild size="lg" className="h-14 px-8 font-bold bg-[#25D366] hover:bg-[#128C7E] shadow-lg">
                      <Link href="/whatsapp-job-alerts">
                          Learn More About WhatsApp Alerts <ArrowRight className="ml-2 h-5 w-5" />
                      </Link>
                  </Button>
              </div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-16 md:py-24 bg-secondary/30">
          <div className="container mx-auto px-4 max-w-5xl">
              <h2 className="text-3xl font-normal text-center mb-12">Why Customers Choose Gaupro</h2>
              <div className="grid md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                      <div className="flex gap-4">
                          <ShieldCheck className="h-8 w-8 text-primary flex-shrink-0" />
                          <div>
                              <h4 className="text-xl font-semibold mb-2">Verified Professionals</h4>
                              <p className="text-muted-foreground">We prioritize trust. Pros are encouraged to undergo a verification process that checks identity and business credentials to help you hire with confidence.</p>
                          </div>
                      </div>
                      <div className="flex gap-4">
                          <Star className="h-8 w-8 text-primary flex-shrink-0" />
                          <div>
                              <h4 className="text-xl font-semibold mb-2">Transparent Customer Reviews</h4>
                              <p className="text-muted-foreground">Read honest feedback from real South Africans. Our review system ensures professionals maintain high standards for every job.</p>
                          </div>
                      </div>
                  </div>
                  <div className="space-y-6">
                      <div className="flex gap-4">
                          <Users className="h-8 w-8 text-primary flex-shrink-0" />
                          <div>
                              <h4 className="text-xl font-semibold mb-2">Effortless Quote Comparison</h4>
                              <p className="text-muted-foreground">Receive competitive quotes side-by-side. Compare prices, ratings, and experience in one place to find the perfect fit for your budget.</p>
                          </div>
                      </div>
                      <div className="flex gap-4">
                          <MessageSquare className="h-8 w-8 text-primary flex-shrink-0" />
                          <div>
                              <h4 className="text-xl font-semibold mb-2">Direct Communication</h4>
                              <p className="text-muted-foreground">Chat or call your pros directly. Finalize details, schedule bookings, and settle payments without middleman interference or extra fees.</p>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* Popular Services Section */}
      <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4 max-w-6xl">
              <h2 className="text-3xl font-normal text-center mb-8">Popular Services on Gaupro</h2>
              <div className="max-w-3xl mx-auto text-center mb-12">
                <p className="text-muted-foreground text-lg leading-relaxed">
                    Gaupro is South Africa’s destination to find local professionals across a vast array of industries. From essential home services like <strong>plumbers near me</strong> and <strong>electricians near me</strong> to large-scale construction, we connect you with experts ready to assist.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {popularServices.map((service) => (
                      <Link 
                        key={service.value} 
                        href={`/services/${service.value}`}
                        className="p-4 border rounded-xl hover:bg-secondary transition-all hover:shadow-md text-center group"
                      >
                          <span className="font-medium text-foreground group-hover:text-primary transition-colors">{service.label}</span>
                          <ArrowRight className="h-3 w-3 inline-block ml-2 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                      </Link>
                  ))}
              </div>
              <div className="mt-8 text-center">
                  <Button variant="link" asChild>
                      <Link href="/browse-categories">View All 500+ Categories →</Link>
                  </Button>
              </div>
          </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground text-center">
          <div className="container mx-auto px-4">
              <h2 className="text-3xl md:text-5xl font-normal mb-8">Ready to Hire Local Pros?</h2>
              <p className="text-xl opacity-90 mb-10 max-w-2xl mx-auto leading-relaxed">
                  Join the South Africans who use Gaupro to get the job done right. Post your request for free and connect with the best local experts today.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Button asChild size="lg" variant="secondary" className="px-10 py-7 text-lg font-bold shadow-xl">
                      <Link href="/post-request">Post a Job for Free</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white/10 px-10 py-7 text-lg">
                      <Link href="/pro/signup">Join as a Professional</Link>
                  </Button>
              </div>
          </div>
      </section>
    </main>
  );
}
