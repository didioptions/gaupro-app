
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { MessageCircle, Zap, Bell, CheckCircle2, ShieldCheck, MapPin, Search, ArrowRight, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';

const alertFaqs = [
    {
        q: "How do Gaupro WhatsApp Job Alerts work?",
        a: "When a customer in your area posts a job request matching your services (e.g., 'Plumber in Sandton'), our admin team reviews the request. Once approved, we manually send a notification to your WhatsApp through our notification queue. You can then click a link to view the full details and decide if you want to quote."
    },
    {
        q: "Is there a cost to receive these alerts?",
        a: "Receiving the alerts is 100% FREE. You only use your Gaupro credits if you choose to unlock the customer's contact details and send a formal quote."
    },
    {
        q: "How do I activate my alerts?",
        a: "Simply log in to your Pro Dashboard, go to 'Edit Profile', and enable WhatsApp Notifications in the Messaging section. Ensure your contact number is correct and capable of receiving WhatsApp messages."
    },
    {
        q: "Which areas in Gauteng are covered?",
        a: "We provide alerts across major Gauteng hubs, including Johannesburg (Sandton, Randburg, Midrand, Soweto), Pretoria (Centurion, Pretoria East), and the East Rand (Benoni, Boksburg, Kempton Park)."
    },
    {
        q: "Can I choose which jobs I get alerts for?",
        a: "Yes. You will only receive alerts for the 'Service Keywords' and 'Service Areas' you have selected in your profile. You can update these settings at any time to refine your leads."
    }
];

export default function WhatsAppJobAlertsPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": alertFaqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  return (
    <main className="flex-grow bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      
      {/* Hero Section */}
      <section className="bg-[#25D366] text-white py-20 md:py-28 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-20 opacity-10 hidden lg:block">
           <MessageCircle className="h-96 w-96" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="h-16 w-16 mx-auto mb-6 flex items-center justify-center bg-white rounded-full text-[#25D366] animate-bounce">
             <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-6 max-w-4xl mx-auto leading-tight">
            Never Miss Your Next Job Opportunity!
          </h1>
          <p className="text-xl md:text-2xl font-medium opacity-90 max-w-2xl mx-auto mb-10 leading-relaxed">
            Get WhatsApp notifications about matching approved job opportunities delivered directly to your phone.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button asChild size="lg" className="bg-white text-[#25D366] hover:bg-gray-100 h-16 px-10 text-xl font-bold rounded-full shadow-2xl transition-transform hover:scale-105">
                  <Link href="/pro/signup">Join as a Professional</Link>
              </Button>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                  <h2 className="text-3xl md:text-4xl font-bold text-foreground">How WhatsApp Alerts Help Your Business</h2>
                  <p className="text-muted-foreground mt-4">The efficient way to connect with high-intent customers in South Africa.</p>
              </div>
              <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                  <Card className="border-0 shadow-lg bg-secondary/20">
                      <CardContent className="pt-8 text-center">
                          <Zap className="h-12 w-12 text-[#25D366] mx-auto mb-4" />
                          <h3 className="text-xl font-bold mb-2">Admin-Verified Leads</h3>
                          <p className="text-sm text-muted-foreground">Every request is reviewed by our admin team before being sent to our notification queue, ensuring you only receive high-quality opportunities.</p>
                      </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg bg-secondary/20">
                      <CardContent className="pt-8 text-center">
                          <Bell className="h-12 w-12 text-[#25D366] mx-auto mb-4" />
                          <h3 className="text-xl font-bold mb-2">Tailored Matching</h3>
                          <p className="text-sm text-muted-foreground">Only get notified for jobs that match your specific trade and location. We help you filter through the noise.</p>
                      </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg bg-secondary/20">
                      <CardContent className="pt-8 text-center">
                          <ShieldCheck className="h-12 w-12 text-[#25D366] mx-auto mb-4" />
                          <h3 className="text-xl font-bold mb-2">Direct Communication</h3>
                          <p className="text-sm text-muted-foreground">Use WhatsApp to quickly view job context and jump straight into quoting through the Gaupro platform.</p>
                      </CardContent>
                  </Card>
              </div>
          </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-secondary/30">
          <div className="container mx-auto px-4 max-w-4xl">
              <h2 className="text-3xl font-bold text-center mb-12">How to Activate Your Alerts</h2>
              <div className="space-y-8">
                  {[
                      { step: "01", title: "Create Your Free Profile", desc: "Sign up and list the services you offer and the areas you cover." },
                      { step: "02", title: "Enable WhatsApp Alerts", desc: "Go to your profile settings and opt-in to WhatsApp job notifications." },
                      { step: "03", title: "Wait for Approval", desc: "Our admin team reviews new jobs; when a match is approved, it enters the manual outreach queue." },
                      { step: "04", title: "Receive Notification", desc: "Receive a WhatsApp message with the job summary and a link to view full details." }
                  ].map((item, i) => (
                      <div key={i} className="flex gap-6 items-start">
                          <div className="text-4xl font-black text-[#25D366] opacity-30 leading-none">{item.step}</div>
                          <div>
                              <h4 className="text-xl font-bold mb-1">{item.title}</h4>
                              <p className="text-muted-foreground">{item.desc}</p>
                          </div>
                      </div>
                  ))}
              </div>
              <div className="mt-12 text-center">
                  <Button asChild size="lg" className="bg-[#25D366] hover:bg-[#128C7E] px-12 h-14 font-bold text-lg">
                      <Link href="/pro/signup">Start My Free Profile</Link>
                  </Button>
              </div>
          </div>
      </section>

      {/* Service Areas */}
      <section className="py-20 bg-white">
          <div className="container mx-auto px-4 text-center">
              <h2 className="text-3xl font-bold mb-8">Active Service Hubs</h2>
              <div className="flex flex-wrap justify-center gap-3">
                  {["Sandton", "Randburg", "Midrand", "Pretoria East", "Centurion", "Soweto", "Boksburg", "Benoni", "Kempton Park", "Edenvale", "Roodepoort", "Rosebank"].map(city => (
                      <Badge key={city} variant="outline" className="px-4 py-2 text-sm font-bold bg-secondary/10 border-secondary">
                        <MapPin className="h-3 w-3 mr-1 text-primary" /> {city}
                      </Badge>
                  ))}
              </div>
              <p className="mt-8 text-muted-foreground max-w-xl mx-auto italic">“Gaupro connects local customers with plumbers, electricians, and contractors in Johannesburg and Pretoria.”</p>
          </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-secondary/10">
          <div className="container mx-auto px-4 max-w-3xl">
              <h2 className="text-3xl font-bold text-center mb-12">WhatsApp Alerts FAQ</h2>
              <Accordion type="single" collapsible className="w-full">
                  {alertFaqs.map((faq, i) => (
                      <AccordionItem key={i} value={`item-${i}`} className="bg-white border px-4 mb-2 rounded-lg">
                          <AccordionTrigger className="text-left font-bold py-4 hover:no-underline">{faq.q}</AccordionTrigger>
                          <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                              {faq.a}
                          </AccordionContent>
                      </AccordionItem>
                  ))}
              </Accordion>
          </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-primary text-white text-center">
          <div className="container mx-auto px-4">
              <TrendingUp className="h-16 w-16 mx-auto mb-6 opacity-20" />
              <h2 className="text-4xl font-bold mb-6">Ready to find more work?</h2>
              <p className="text-xl mb-10 opacity-90 max-w-2xl mx-auto leading-relaxed">
                  Join South African professionals finding new opportunities through Gaupro. Get started with your free profile today.
              </p>
              <Button asChild size="lg" variant="secondary" className="px-12 py-8 text-2xl font-bold shadow-2xl">
                  <Link href="/pro/signup">Join Gaupro for Free</Link>
              </Button>
          </div>
      </section>
    </main>
  );
}
