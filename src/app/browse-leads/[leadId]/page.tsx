'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { 
    Loader2, 
    ArrowLeft, 
    MapPin, 
    Calendar, 
    Clock, 
    DollarSign, 
    Lock,
    ShieldCheck,
    User,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { QuoteDialog } from '@/components/pro/quote-dialog';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function PublicLeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const leadId = typeof params.leadId === 'string' ? params.leadId : '';
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);

  const leadRef = useMemo(() => {
    if (!firestore || !leadId) return null;
    return doc(firestore, 'leads_public', leadId);
  }, [firestore, leadId]);

  const { data: lead, isLoading: isLoadingLead } = useDoc(leadRef);

  useEffect(() => {
    if (!user || !firestore) return;
    const unsubscribe = onSnapshot(doc(firestore, 'professionalProfiles', user.uid), (docSnap) => {
      if (docSnap.exists()) {
        setCreditBalance(docSnap.data().creditBalance || 0);
      }
    });
    return () => unsubscribe();
  }, [user, firestore]);

  if (isUserLoading || isLoadingLead) {
    return (
      <div className="flex h-screen items-center justify-center bg-secondary/10">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground">Job Request Not Found</h1>
        <p className="text-muted-foreground mt-2">This lead may have been filled, expired, or removed from the marketplace.</p>
        <Button onClick={() => router.push('/browse-leads')} className="mt-6" variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Browse Active Leads
        </Button>
      </div>
    );
  }

  const isUnlocked = user && lead.purchasers?.includes(user.uid);
  const cost = lead.credits || 3;
  const quoteCount = lead.quoteCount || 0;
  const isClosed = quoteCount >= 3;

  const formatLocation = (lead: any) => {
    if (lead.suburb || lead.city) {
      return [lead.suburb, lead.city, lead.province].filter(Boolean).join(', ');
    }
    return lead.location || 'Unknown';
  };

  const getPostedTime = (createdAt: any) => {
    if (!createdAt) return 'Recently';
    const date = createdAt.seconds ? new Date(createdAt.seconds * 1000) : new Date(createdAt);
    const diffInMinutes = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60));
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} mins ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  return (
    <main className="min-h-screen bg-secondary/30 py-8 md:py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="flex justify-between items-center mb-6">
            <Button variant="ghost" onClick={() => router.push('/browse-leads')} className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
            </Button>
            <Badge variant="outline" className="bg-white/50">{getPostedTime(lead.createdAt)}</Badge>
        </div>

        <Card className="shadow-xl border-t-4 border-t-primary overflow-hidden">
          <CardHeader className="bg-white pb-6 border-b">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                  <div>
                    <Badge variant="secondary" className="mb-2 bg-blue-50 text-primary uppercase tracking-widest text-[10px] font-bold">
                      {lead.category}
                    </Badge>
                    <CardTitle className="text-2xl md:text-3xl font-bold text-foreground">Need {lead.category} Specialist</CardTitle>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground font-medium">
                      <MapPin className="h-4 w-4 text-primary" /> {formatLocation(lead)}
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                     <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Lead ID</p>
                     <p className="font-mono text-xs text-primary bg-primary/5 px-2 py-1 rounded">#{lead.id.substring(0,8)}</p>
                  </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-dashed">
                <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Timeline</p>
                    <p className="font-bold flex items-center gap-1.5 text-sm"><Clock className="h-3.5 w-3.5 text-primary" /> {lead.dateNeeded}</p>
                </div>
                <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Budget</p>
                    <p className="font-bold flex items-center gap-1.5 text-sm"><DollarSign className="h-3.5 w-3.5 text-primary" /> {lead.budget || 'Quote Req.'}</p>
                </div>
                <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Interest</p>
                    <p className={cn("font-bold flex items-center gap-1.5 text-sm", isClosed ? "text-red-600" : "text-foreground")}>
                        <User className="h-3.5 w-3.5 text-primary" /> {quoteCount}/3 Pros
                    </p>
                </div>
                <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Status</p>
                    {isClosed ? (
                        <Badge variant="destructive" className="h-5 text-[10px] font-bold">CLOSED</Badge>
                    ) : (
                        <Badge variant="secondary" className="h-5 text-[10px] font-bold bg-green-50 text-green-700 border-green-100">AVAILABLE</Badge>
                    )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8 space-y-8">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Project Requirements</h3>
              <div className="p-6 bg-secondary/20 rounded-2xl border border-dashed text-foreground/80 leading-relaxed text-lg italic">
                "{lead.description}"
              </div>
            </div>

            {lead.photos && lead.photos.length > 0 && (
                <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Reference Photos</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {lead.photos.map((photo: string, i: number) => (
                            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border shadow-sm">
                                <img src={photo} alt="Project" className="object-cover w-full h-full" />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="pt-8 border-t">
              {!user ? (
                <div className="text-center space-y-6">
                   <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100">
                        <Lock className="h-10 w-10 text-blue-600 mx-auto mb-3" />
                        <h4 className="font-bold text-blue-900 text-lg">Protected Information</h4>
                        <p className="text-sm text-blue-800 max-w-md mx-auto mt-1">Please sign in to your Gaupro Professional account to view customer contact details and send your quote.</p>
                   </div>
                   <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button asChild size="lg" className="h-14 px-10 font-bold text-lg shadow-lg">
                            <Link href="/pro/login">Sign In to Respond</Link>
                        </Button>
                        <Button asChild variant="outline" size="lg" className="h-14 px-10 font-bold text-lg bg-white">
                            <Link href="/pro/signup">Create Free Account</Link>
                        </Button>
                   </div>
                </div>
              ) : isUnlocked ? (
                <div className="text-center w-full">
                  <div className="bg-green-50 text-green-800 p-6 rounded-2xl mb-6 border border-green-100 flex items-center justify-center gap-3">
                    <CheckCircle2 className="h-6 w-6" />
                    <p className="font-bold">You have successfully unlocked this lead!</p>
                  </div>
                  <Button size="lg" className="w-full h-16 text-xl font-bold shadow-xl bg-green-600 hover:bg-green-700" onClick={() => setSelectedJob(lead)}>
                    View Customer & Send Quote
                  </Button>
                </div>
              ) : isClosed ? (
                <div className="text-center space-y-4">
                    <div className="p-6 bg-red-50 rounded-2xl border border-red-100">
                        <AlertCircle className="h-10 w-10 text-red-600 mx-auto mb-3" />
                        <h4 className="font-bold text-red-900 text-lg">Lead Closed</h4>
                        <p className="text-sm text-red-800 max-w-md mx-auto mt-1">This job has already received the maximum of 3 professional responses to ensure a manageable process for the customer.</p>
                    </div>
                    <Button variant="outline" size="lg" onClick={() => router.push('/browse-leads')} className="bg-white">
                        Find Similar Opportunities
                    </Button>
                </div>
              ) : (
                <div className="text-center w-full space-y-6">
                  <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                        <Lock className="h-6 w-6 text-amber-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-amber-900">Contact Details are Locked</p>
                      <p className="text-sm text-amber-800 leading-relaxed">
                        Accessing this lead costs <strong>{cost} Credits</strong>. Your current balance: <strong>{creditBalance ?? '...'} Credits</strong>.
                      </p>
                    </div>
                  </div>
                  <Button size="lg" className="w-full h-16 text-xl font-bold shadow-xl bg-red-600 hover:bg-red-700" onClick={() => setSelectedJob(lead)}>
                    Unlock Contact Details
                  </Button>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Deduction occurs only after confirmation</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <section className="mt-12 text-center text-sm text-muted-foreground">
            <p>Gaupro helps South African service providers connect with real customers.</p>
            <div className="flex justify-center gap-4 mt-4">
                <Link href="/terms" className="hover:text-primary">Terms of Service</Link>
                <span>•</span>
                <Link href="/privacy" className="hover:text-primary">Privacy Policy</Link>
            </div>
        </section>
      </div>

      <QuoteDialog
        job={selectedJob}
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </main>
  );
}
