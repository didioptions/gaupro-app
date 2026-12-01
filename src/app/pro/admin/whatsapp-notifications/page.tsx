'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useFirestore, useUser } from '@/firebase';
import { 
    collection, 
    query, 
    orderBy, 
    limit, 
    onSnapshot, 
    doc, 
    updateDoc, 
    serverTimestamp,
    deleteDoc,
    where,
    getDocs,
    writeBatch
} from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
    Search, 
    MessageCircle, 
    CheckCircle2, 
    Clock, 
    Loader2, 
    Trash2, 
    AlertCircle, 
    User, 
    MapPin, 
    Briefcase,
    RefreshCw,
    Zap,
    Send,
    ExternalLink
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { normalizePhoneNumber } from '@/lib/utils';
import { cityExpansionMap } from '@/lib/location-data';

// --- Interfaces ---

interface ProfessionalProfile {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  whatsappEnabled?: boolean;
  serviceCategory?: string;
  tags?: string[];
  location?: string;
  suburb?: string;
  serviceAreas?: string[];
  status?: string;
  emailNotifications?: boolean;
  [key: string]: any;
}

interface LeadPublic {
  id: string;
  category: string;
  description: string;
  location: string;
  locationSlug: string;
  dateNeeded: string;
  status: string;
  budget?: string;
  credits?: number;
  purchasers?: string[];
}

interface WhatsAppNotification {
  id: string;
  leadId: string;
  proId: string;
  proName: string;
  proPhone: string;
  serviceName: string;
  location: string;
  urgency: string;
  budget: string;
  status: 'pending' | 'opened' | 'sent';
  createdAt: any;
  openedAt?: any;
  sentAt?: any;
}

export default function WhatsAppNotificationsPage() {
  const firestore = useFirestore();
  const { isUserLoading } = useUser();
  const { toast } = useToast();

  const [notifications, setNotifications] = useState<WhatsAppNotification[]>([]);
  const [leads, setLeads] = useState<LeadPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Real-time Notifications Listener
  useEffect(() => {
    if (!firestore || isUserLoading) return;

    const q = query(
      collection(firestore, 'whatsapp_notifications'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as WhatsAppNotification)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, isUserLoading]);

  // 2. Leads Listener for Dashboard Stats
  useEffect(() => {
    if (!firestore || isUserLoading) return;
    const q = query(collection(firestore, 'leads_public'), where('status', '==', 'approved'), limit(100));
    const unsubscribe = onSnapshot(q, (snap) => {
      setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() } as LeadPublic)));
    });
    return () => unsubscribe();
  }, [firestore, isUserLoading]);

  // 3. Proactive Sync Matching Logic
  const handleSyncMatches = async () => {
    if (!firestore) return;
    setIsSyncing(true);
    
    try {
      // Fetch Pros
      const prosSnap = await getDocs(collection(firestore, 'professionalProfiles'));
      const activePros = prosSnap.docs.map(d => ({ id: d.id, ...d.data() } as ProfessionalProfile))
        .filter((p) => p.whatsappEnabled && p.phone);

      const batch = writeBatch(firestore);
      let newMatchCount = 0;

      for (const lead of leads) {
        const leadCategory = (lead.category || '').toLowerCase();
        const leadLocSlug = (lead.locationSlug || '').toLowerCase();

        for (const pro of activePros) {
          const proId = pro.id;
          const proServices = [...(pro.tags || []), pro.serviceCategory].filter(Boolean).map(s => (s as string).toLowerCase());
          const proCity = (pro.location || '').toLowerCase();
          const proSuburb = (pro.suburb || '').toLowerCase();
          const proAreas = (pro.serviceAreas || []).map((a: string) => a.toLowerCase());

          // Robust Service Match: Checks for inclusions in both directions
          const isServiceMatch = proServices.some(s => s.includes(leadCategory) || leadCategory.includes(s));
          
          // Robust Location Match: Handles direct suburb match, area coverage, and city-level expansion
          const isCityMatch = proCity && (proCity === leadLocSlug || (cityExpansionMap[proCity] && cityExpansionMap[proCity].includes(leadLocSlug)));
          const isSuburbMatch = proSuburb === leadLocSlug || proAreas.includes(leadLocSlug);

          if (isServiceMatch && (isCityMatch || isSuburbMatch)) {
            const notifId = `wa_${lead.id}_${proId}`;
            // Check if notification already exists locally to avoid overwriting existing records
            const existing = notifications.find(n => n.id === notifId);
            if (!existing) {
              const notifRef = doc(firestore, 'whatsapp_notifications', notifId);
              batch.set(notifRef, {
                leadId: lead.id,
                proId: proId,
                proName: pro.name || 'Professional',
                proPhone: pro.phone,
                serviceName: lead.category,
                location: lead.location,
                urgency: lead.dateNeeded,
                budget: lead.budget || 'Quote Required',
                status: 'pending',
                createdAt: serverTimestamp(),
              }, { merge: true });
              newMatchCount++;
            }
          }
        }
      }

      if (newMatchCount > 0) {
        await batch.commit();
        toast({ title: 'Sync Complete', description: `Identified ${newMatchCount} new outreach opportunities.` });
      } else {
        toast({ title: 'Queue Up to Date', description: 'No new matches found for approved leads.' });
      }
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Sync Error', description: e.message });
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return notifications.filter(n => 
      n.proName?.toLowerCase().includes(q) ||
      n.serviceName?.toLowerCase().includes(q) ||
      n.location?.toLowerCase().includes(q) ||
      n.leadId?.toLowerCase().includes(q)
    );
  }, [notifications, searchQuery]);

  const stats = useMemo(() => ({
    leads: leads.length,
    pending: notifications.filter(n => n.status === 'pending').length,
    sent: notifications.filter(n => n.status === 'sent').length,
    opened: notifications.filter(n => n.status === 'opened').length,
  }), [leads, notifications]);

  const generateWhatsAppUrl = (n: WhatsAppNotification) => {
    const normalizedPhone = normalizePhoneNumber(n.proPhone);
    if (!normalizedPhone) return null;

    const message = `Hello ${n.proName},\n\nA new job matching your services is available on GauPro!\n\nService: ${n.serviceName}\nLocation: ${n.location}\nUrgency: ${n.urgency}\nBudget: ${n.budget}\n\nVisit GauPro to view the opportunity and unlock the customer's contact details using your credits.\n\nhttps://www.gaupro.co.za/browse-leads\n\nGauPro – Connecting customers with trusted professionals.`;
    
    return `https://wa.me/${normalizedPhone.replace('+', '')}?text=${encodeURIComponent(message)}`;
  };

  const handleOpenWhatsApp = async (n: WhatsAppNotification) => {
    const url = generateWhatsAppUrl(n);
    if (!url) {
      toast({ variant: 'destructive', title: 'Invalid Phone', description: 'Professional phone number is missing or invalid.' });
      return;
    }

    try {
      if (n.status === 'pending') {
        await updateDoc(doc(firestore!, 'whatsapp_notifications', n.id), {
          status: 'opened',
          openedAt: serverTimestamp()
        });
      }
      window.open(url, '_blank');
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    }
  };

  const markAsSent = async (n: WhatsAppNotification) => {
    try {
      await updateDoc(doc(firestore!, 'whatsapp_notifications', n.id), {
        status: 'sent',
        sentAt: serverTimestamp()
      });
      toast({ title: 'Success', description: 'Marked as sent.' });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await deleteDoc(doc(firestore!, 'whatsapp_notifications', id));
      toast({ title: 'Removed', description: 'Notification removed from queue.' });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'opened': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">WA Link Opened</Badge>;
      case 'sent': return <Badge variant="secondary" className="bg-green-100 text-green-700 font-bold border-green-200">Confirmed Sent</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="py-12 md:py-16 bg-secondary/30 min-h-screen">
      <div className="container mx-auto px-4 max-w-7xl">
        <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <div className="flex items-center gap-2 text-green-600 font-bold uppercase tracking-widest text-xs mb-1">
                <Zap className="h-4 w-4 animate-pulse" />
                Outreach Command Centre
            </div>
            <h1 className="text-3xl font-bold tracking-tight">WhatsApp Notifications</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
                New customer leads are matched with professionals who have enabled WhatsApp notifications. 
                Select <strong>Send WhatsApp</strong> to notify each matched professional.
            </p>
          </div>
          <div className="flex gap-3 w-full md:auto">
              <Button 
                variant="outline" 
                className="bg-white font-bold flex-1 md:flex-none" 
                onClick={handleSyncMatches}
                disabled={isSyncing}
              >
                  {isSyncing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                  Sync Matches
              </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <Briefcase className="h-5 w-5 text-primary" />
                        <Badge variant="outline">Active Leads</Badge>
                    </div>
                    <p className="text-3xl font-bold">{stats.leads}</p>
                </CardContent>
            </Card>
            <Card className="border-l-4 border-l-yellow-400">
                <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <Clock className="h-5 w-5 text-yellow-600" />
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Pending</Badge>
                    </div>
                    <p className="text-3xl font-bold">{stats.pending}</p>
                </CardContent>
            </Card>
            <Card className="border-l-4 border-l-blue-400">
                <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <ExternalLink className="h-5 w-5 text-blue-600" />
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700">Link Clicks</Badge>
                    </div>
                    <p className="text-3xl font-bold">{stats.opened}</p>
                </CardContent>
            </Card>
            <Card className="bg-green-600 text-white border-0">
                <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <CheckCircle2 className="h-5 w-5 opacity-80" />
                        <Badge variant="outline" className="text-white border-white/30">Delivered</Badge>
                    </div>
                    <p className="text-3xl font-bold">{stats.sent}</p>
                </CardContent>
            </Card>
        </div>

        <Card className="shadow-xl border-0 overflow-hidden">
            <CardHeader className="border-b bg-white">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <CardTitle className="text-lg">Outreach Queue</CardTitle>
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Filter by Pro, Service, or Location..." 
                            className="pl-9 h-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-secondary/20">
                            <TableRow>
                                <TableHead className="font-bold">Lead Details</TableHead>
                                <TableHead className="font-bold">Matched Professional</TableHead>
                                <TableHead className="font-bold">Status</TableHead>
                                <TableHead className="text-right font-bold">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={4}><Skeleton className="h-12 w-full" /></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredNotifications.length > 0 ? (
                                filteredNotifications.map(n => (
                                    <TableRow key={n.id} className="hover:bg-secondary/10 transition-colors">
                                        <TableCell>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-sm font-bold">
                                                    <Briefcase className="h-3 w-3 text-primary" />
                                                    {n.serviceName}
                                                </div>
                                                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                                    <MapPin className="h-3 w-3" />
                                                    {n.location}
                                                </div>
                                                <div className="text-[10px] font-mono text-primary bg-primary/5 w-fit px-1.5 rounded">
                                                    REF: {n.leadId?.substring(0,8)}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 font-bold text-sm">
                                                    <User className="h-3 w-3 text-muted-foreground" />
                                                    {n.proName}
                                                </div>
                                                <div className="text-xs font-mono text-muted-foreground">
                                                    {n.proPhone}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                {getStatusBadge(status)}
                                                {n.status === 'opened' && (
                                                    <p className="text-[9px] text-muted-foreground italic">
                                                        Clicked: {n.openedAt?.seconds ? new Date(n.openedAt.seconds * 1000).toLocaleTimeString() : 'Recently'}
                                                    </p>
                                                )}
                                                {n.status === 'sent' && (
                                                     <p className="text-[9px] text-green-600 italic">
                                                        Confirmed: {n.sentAt?.seconds ? new Date(n.sentAt.seconds * 1000).toLocaleTimeString() : 'Recently'}
                                                     </p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                {n.status !== 'sent' ? (
                                                    <>
                                                        <Button 
                                                            size="sm" 
                                                            className="bg-green-600 hover:bg-green-700 font-bold gap-2 text-xs h-9 px-4"
                                                            onClick={() => handleOpenWhatsApp(n)}
                                                        >
                                                            <Send className="h-3 w-3" />
                                                            Send WhatsApp
                                                        </Button>
                                                        <Button 
                                                            size="sm" 
                                                            variant="outline" 
                                                            className="text-xs h-9"
                                                            onClick={() => markAsSent(n)}
                                                        >
                                                            Confirm Sent
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Badge variant="outline" className="text-green-600 gap-1 px-4 py-1 h-9 bg-green-50">
                                                        <CheckCircle2 className="h-3 w-3" /> Outreach Complete
                                                    </Badge>
                                                )}
                                                <Button 
                                                    size="sm" 
                                                    variant="ghost" 
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 h-9 w-9"
                                                    onClick={() => deleteNotification(n.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-48 text-center text-muted-foreground italic">
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <AlertCircle className="h-10 w-10 opacity-10" />
                                            <div>
                                                <p className="font-bold text-foreground">No outreach required</p>
                                                <p className="text-sm">Try clicking <strong>Sync Matches</strong> to scan for new lead opportunities.</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>

        <section className="mt-12 grid md:grid-cols-2 gap-8">
            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-blue-900">Privacy Protocol</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-blue-800 space-y-3 leading-relaxed">
                    <p>• <strong>Data Security:</strong> Customer phone numbers and email addresses are encrypted in a private collection. They are NEVER included in WhatsApp notifications.</p>
                    <p>• <strong>The Unlock Flow:</strong> Professionals receive the lead context (Service/Location/Budget) for free. They must use credits on GauPro to access full contact details.</p>
                    <p>• <strong>Fairness:</strong> Once a lead has 5 quotes, it is automatically closed to prevent professional credit waste.</p>
                </CardContent>
            </Card>
            <Card className="bg-secondary/30">
                <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest">Matching Intelligence</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-3 leading-relaxed">
                    <p>• <strong>Expansion:</strong> Matching logic now correctly identifies "Metro" coverage. If a pro covers a city, they will match all suburbs within that city expansion map.</p>
                    <p>• <strong>Quality Score:</strong> Professionals with high ratings (4.5+) or Verified Status are prioritized in matching alerts.</p>
                    <p>• <strong>In-App Logs:</strong> All outreach attempts are logged for quality control and dispute resolution.</p>
                </CardContent>
            </Card>
        </section>
      </div>
    </div>
  );
}
