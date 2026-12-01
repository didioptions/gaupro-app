'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { useFirestore, useUser } from '@/firebase';
import { 
    query, 
    orderBy, 
    limit, 
    doc, 
    updateDoc, 
    serverTimestamp, 
    addDoc, 
    collection,
    onSnapshot,
    where,
    writeBatch,
    getDoc,
    getDocs,
    or,
    setDoc
} from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
    Search, 
    Briefcase, 
    CheckCircle2, 
    Eye,
    TrendingUp,
    Loader2,
    Calendar,
    DollarSign,
    Phone,
    Mail,
    User,
    MapPin,
    XCircle,
    HelpCircle,
    Edit3,
    AlertTriangle,
    Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cityExpansionMap } from '@/lib/location-data';
import { sendLeadNotificationEmail } from '@/lib/email-service';

const provinces = [
  "Gauteng",
  "Western Cape",
  "KwaZulu-Natal",
  "Eastern Cape",
  "Free State",
  "Limpopo",
  "Mpumalanga",
  "North West",
  "Northern Cape"
];

export default function LeadOversightPage() {
  const firestore = useFirestore();
  const { user: adminUser, isUserLoading } = useUser();
  const { toast } = useToast();

  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewLead, setViewLead] = useState<any>(null);
  const [privateDetails, setPrivateDetails] = useState<any>(null);
  const [isLoadingPrivate, setIsLoadingPrivate] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  useEffect(() => {
    if (!firestore || isUserLoading) return;

    const q = query(
      collection(firestore, 'leads_public'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newLeads = snapshot.docs.map(d => ({ 
        id: d.id, 
        ...d.data() 
      }));
      setLeads(newLeads);
      setLoading(false);
    }, (error) => {
      console.error("Lead listener error:", error);
      toast({ variant: 'destructive', title: 'Connection Error', description: "Failed to sync leads." });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, isUserLoading, toast]);

  const stats = useMemo(() => {
    if (!leads.length) return { total: 0, pending: 0, approved: 0, quality: 0 };
    return {
      total: leads.length,
      pending: leads.filter(l => l.status === 'pending_review').length,
      approved: leads.filter(l => l.status === 'approved').length,
      quality: Math.round(leads.reduce((acc, l) => acc + (l.qualityScore || 70), 0) / (leads.length || 1))
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return leads.filter(l => {
      const category = (l.category?.toString() || '').toLowerCase();
      const description = (l.description?.toString() || '').toLowerCase();
      const location = (l.location?.toString() || '').toLowerCase();
      const suburb = (l.suburb?.toString() || '').toLowerCase();
      const customerName = (l.customerName?.toString() || '').toLowerCase();

      return category.includes(q) ||
             description.includes(q) ||
             location.includes(q) ||
             suburb.includes(q) ||
             customerName.includes(q);
    });
  }, [leads, searchQuery]);

  const formatLocation = (lead: any) => {
    if (!lead) return 'Unknown';
    if (lead.suburb || lead.city || lead.province) {
      return [lead.suburb, lead.city, lead.province].filter(Boolean).join(', ');
    }
    return lead.location || 'Unknown';
  };

  const checkLocationConsistency = (lead: any) => {
    if (!lead) return null;
    
    const cityLower = (lead.city || '').toLowerCase().replace(/\s+/g, '-');
    const provinceLower = (lead.province || '').toLowerCase().replace(/\s+/g, '-');
    const suburbLower = (lead.suburb || '').toLowerCase().replace(/\s+/g, '-');
    const provincesLower = provinces.map(p => p.toLowerCase().replace(/\s+/g, '-'));

    if (suburbLower && provinceLower && provincesLower.includes(suburbLower)) {
        if (suburbLower !== provinceLower) {
            return `Consistency Warning: Suburb contains "${lead.suburb}" but Province is "${lead.province}"`;
        }
    }

    const metroToProvince: Record<string, string> = {
        johannesburg: 'gauteng',
        pretoria: 'gauteng',
        'cape-town': 'western-cape',
        durban: 'kwazulu-natal',
        'port-elizabeth': 'eastern-cape',
        'east-london': 'eastern-cape',
        bloemfontein: 'free-state',
        klerksdorp: 'north-west',
        rustenburg: 'north-west',
        nelspruit: 'mpumalanga',
        witbank: 'mpumalanga',
        polokwane: 'limpopo',
    };

    const validMetro = Object.keys(cityExpansionMap).find(metro => 
      cityExpansionMap[metro].includes(cityLower) || metro === cityLower
    );

    if (validMetro && provinceLower) {
        const expectedProvince = metroToProvince[validMetro];
        if (expectedProvince && provinceLower !== expectedProvince) {
            return `Geographic Conflict: ${lead.city} is usually in ${expectedProvince.replace(/-/g, ' ').toUpperCase()}`;
        }
    }

    return null;
  };

  const handleOpenLead = async (lead: any) => {
    setViewLead(lead);
    setPrivateDetails(null);
    if (!firestore) return;

    setIsLoadingPrivate(true);
    try {
        const privateRef = doc(firestore, 'leads_private', lead.id);
        const privateSnap = await getDoc(privateRef);
        if (privateSnap.exists()) {
            setPrivateDetails(privateSnap.data());
        }
    } catch (error) {
        console.error("Error fetching private details:", error);
    } finally {
        setIsLoadingPrivate(false);
    }
  };

  const handleAction = async (leadId: string, action: 'approved' | 'rejected' | 'needs_info' | 'flagged', extraData = {}) => {
    if (!adminUser || !firestore) return;
    setIsProcessingAction(true);
    
    try {
      const leadRef = doc(firestore, 'leads_public', leadId);
      const leadSnap = await getDoc(leadRef);

      if (!leadSnap.exists()) throw new Error("Lead no longer exists.");
      const currentLead = leadSnap.data();

      if (action === 'approved' && currentLead.status === 'approved') {
          toast({ title: 'Already Distributed', description: 'This lead has already been approved.' });
          setViewLead(null);
          setIsProcessingAction(false);
          return;
      }

      const updateObj = { 
        status: action, 
        updatedAt: serverTimestamp(),
        ...extraData 
      };
      
      await updateDoc(leadRef, updateObj);
      
      await addDoc(collection(firestore, 'marketplace_audit_logs'), {
        adminUid: adminUser.uid,
        action: `LEAD_${action.toUpperCase()}`,
        targetId: leadId,
        targetType: 'lead',
        timestamp: serverTimestamp()
      });

      if (action === 'approved') {
            const prosRef = collection(firestore, 'professionalProfiles');
            const q = query(
              prosRef, 
              or(
                where('serviceCategory', '==', currentLead.category),
                where('tags', 'array-contains', currentLead.category)
              )
            );
            
            const prosSnap = await getDocs(q);

            if (!prosSnap.empty) {
                const batch = writeBatch(firestore);
                let matchedCount = 0;
                let emailCount = 0;
                let whatsappCount = 0;
                
                const leadDisplayLocation = formatLocation(currentLead);
                const leadLocSlug = (currentLead.locationSlug || '').toLowerCase();

                for (const proDoc of prosSnap.docs) {
                    const pro = proDoc.data() as any;
                    const proId = proDoc.id;
                    const proUid = pro.userId || pro.uid;

                    const proCity = (pro.location || '').toLowerCase();
                    const proSuburb = (pro.suburb || '').toLowerCase();
                    const proAreas = (pro.serviceAreas || []).map((a: string) => a.toLowerCase());

                    // Use robust expansion matching
                    const isCityLevelMatch = proCity && leadLocSlug && (proCity === leadLocSlug || (cityExpansionMap[proCity] && cityExpansionMap[proCity].includes(leadLocSlug)));
                    const isSuburbLevelMatch = leadLocSlug && (proSuburb === leadLocSlug || proAreas.includes(leadLocSlug));

                    if (isCityLevelMatch || isSuburbLevelMatch) {
                        matchedCount++;

                        // 1. Internal Notification
                        if (proUid) {
                          const notifRef = doc(collection(firestore, 'users', proUid, 'notifications'));
                          batch.set(notifRef, {
                              title: 'New Lead Match',
                              message: `A new ${currentLead.category} job is available in ${leadDisplayLocation}. View details to quote.`,
                              type: 'lead',
                              status: 'unread',
                              createdAt: serverTimestamp(),
                              targetId: leadId
                          });
                        }

                        // 2. WhatsApp Outreach Queue
                        // Note: For the admin outreach queue, we include pros who haven't explicitly opted out
                        if (pro.phone && pro.whatsappEnabled !== false) {
                            const waNotifId = `wa_${leadId}_${proId}`;
                            const waNotifRef = doc(firestore, 'whatsapp_notifications', waNotifId);
                            batch.set(waNotifRef, {
                                leadId,
                                proId: proId,
                                proName: pro.name || 'Professional',
                                proPhone: pro.phone,
                                serviceName: currentLead.category,
                                location: leadDisplayLocation,
                                urgency: currentLead.dateNeeded,
                                budget: currentLead.budget || 'Quote Required',
                                status: 'pending',
                                createdAt: serverTimestamp(),
                            }, { merge: true });
                            whatsappCount++;
                        }

                        // 3. Email Notification (Immediate)
                        if (pro.email && pro.emailNotifications !== false) {
                            const logId = `${leadId}_${proId}`;
                            const logRef = doc(firestore, 'lead_notifications', logId);
                            const logSnap = await getDoc(logRef);

                            if (!logSnap.exists()) {
                                const emailResult = await sendLeadNotificationEmail({
                                    proBusinessName: pro.name || 'Gaupro Professional',
                                    proEmail: pro.email,
                                    leadId: leadId,
                                    serviceName: currentLead.category,
                                    location: leadDisplayLocation,
                                    when: currentLead.dateNeeded,
                                    creditCost: currentLead.credits || 3,
                                    leadRequirements: currentLead.description,
                                });

                                await setDoc(logRef, {
                                    leadId,
                                    proId: proId,
                                    proEmail: pro.email,
                                    sentAt: serverTimestamp(),
                                    status: emailResult.success ? 'success' : 'failed',
                                    error: emailResult.error || null,
                                    messageId: emailResult.messageId || null
                                });

                                if (emailResult.success) emailCount++;
                            } else {
                                // Already logged as sent previously
                                emailCount++;
                            }
                        }
                    }
                }

                if (matchedCount > 0) {
                    await batch.commit();
                    toast({ 
                        title: 'Lead Distributed', 
                        description: `Identified ${matchedCount} matching Pros (${emailCount} notified via email, ${whatsappCount} queued for WhatsApp).` 
                    });
                } else {
                    toast({ 
                        title: 'No Matches Found', 
                        description: 'No professionals found matching this category and area.' 
                    });
                }
            }
      }

      setViewLead(null);
      setIsEditing(false);
    } catch (e: any) {
      console.error("Action failed:", e);
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    } finally {
      setIsProcessingAction(false);
    }
  };

  const startEdit = (lead: any) => {
      setEditData({
          qualityScore: lead.qualityScore || 70,
          credits: lead.credits || 3,
          description: lead.description
      });
      setIsEditing(true);
  };

  const getStatusBadge = (status: string) => {
      switch(status) {
          case 'pending_review': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending Review</Badge>;
          case 'approved': return <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">Approved</Badge>;
          case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
          case 'needs_info': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Needs Info</Badge>;
          default: return <Badge variant="outline">{status}</Badge>;
      }
  };

  return (
    <div className="py-12 md:py-16 bg-secondary/30 min-h-screen">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">Lead Approval Queue</h1>
          <p className="text-muted-foreground mt-2">Verify and score marketplace job requests before distribution.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Briefcase className="h-5 w-5 text-primary" />
                <Badge variant="secondary">Sync Active</Badge>
              </div>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card className="border-yellow-200 bg-yellow-50/50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Clock className="h-5 w-5 text-yellow-600" />
                <Badge variant="outline" className="border-yellow-300 text-yellow-700">Needs Review</Badge>
              </div>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <Badge variant="outline" className="border-green-300 text-green-700">Active</Badge>
              </div>
              <p className="text-2xl font-bold">{stats.approved}</p>
            </CardContent>
          </Card>
          <Card className="bg-primary text-primary-foreground border-0">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="h-5 w-5 opacity-80" />
                <Badge variant="outline" className="text-white border-white/30">Average Quality</Badge>
              </div>
              <p className="text-2xl font-bold">{stats.quality}%</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle className="text-xl">Marketplace Intake</CardTitle>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Filter results..." 
                  className="pl-9 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-secondary/20">
                <TableRow>
                  <TableHead>Category / Area</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                   Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredLeads.length > 0 ? (
                  filteredLeads.map(lead => {
                    const warning = checkLocationConsistency(lead);
                    return (
                      <TableRow key={lead.id} className={lead.status === 'pending_review' ? 'bg-yellow-50/20' : ''}>
                        <TableCell>
                          <p className="font-medium">{lead.category}</p>
                          <div className="flex flex-col gap-1">
                              <p className="text-xs text-muted-foreground">{formatLocation(lead)}</p>
                              {warning && (
                                  <Badge variant="destructive" className="text-[8px] h-4 py-0 px-1 font-bold w-fit">
                                      ⚠ {warning}
                                  </Badge>
                              )}
                          </div>
                        </TableCell>
                        <TableCell>
                            <p className="text-sm font-medium">{lead.customerName || 'Anonymous'}</p>
                            <p className="text-[10px] text-muted-foreground">{lead.createdAt?.seconds ? new Date(lead.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</p>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(lead.status)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{lead.credits || 3} CR</Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          <button className="p-2 hover:bg-secondary rounded-full text-muted-foreground" onClick={() => handleOpenLead(lead)}><Eye className="h-4 w-4" /></button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">No leads found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!viewLead} onOpenChange={() => { setViewLead(null); setPrivateDetails(null); setIsEditing(false); }}>
        <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Verify Lead: {viewLead?.id?.substring(0,8)}</DialogTitle>
            <DialogDescription>Review details and assign marketplace value.</DialogDescription>
          </DialogHeader>
          
          <div className="py-4 space-y-6">
            {checkLocationConsistency(viewLead) && (
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-bold text-red-900 text-sm">Location Data Warning</p>
                      <p className="text-xs text-red-800 leading-relaxed">
                        {checkLocationConsistency(viewLead)}. Please verify location with the customer before approving to ensure correct pro-matching.
                      </p>
                    </div>
                </div>
            )}

            {!isEditing ? (
              <>
                <div className="p-4 bg-secondary/30 rounded-lg">
                  <h3 className="font-bold text-sm text-primary mb-2 uppercase tracking-widest flex justify-between">
                      Project Description
                      <Button variant="ghost" size="sm" onClick={() => startEdit(viewLead)}><Edit3 className="h-3 w-3" /></Button>
                  </h3>
                  <p className="text-sm leading-relaxed">{viewLead?.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase">Project Info</h4>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm"><Briefcase className="h-4 w-4 text-muted-foreground" /> <span>{viewLead?.category}</span></div>
                            <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground" /> <span>{formatLocation(viewLead)}</span></div>
                            <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-muted-foreground" /> <span>{viewLead?.dateNeeded}</span></div>
                            <div className="flex items-center gap-2 text-sm"><DollarSign className="h-4 w-4 text-muted-foreground" /> <span>{viewLead?.budget}</span></div>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase">Customer Contact</h4>
                        <div className="space-y-2">
                            {isLoadingPrivate ? (
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                </div>
                            ) : privateDetails ? (
                                <>
                                    <div className="flex items-center gap-2 text-sm"><User className="h-4 w-4 text-muted-foreground" /> <span>{privateDetails.customerName || 'N/A'}</span></div>
                                    <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground" /> <span>{privateDetails.customerPhone || 'N/A'}</span></div>
                                    <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-muted-foreground" /> <span className="truncate">{privateDetails.customerEmail || 'N/A'}</span></div>
                                </>
                            ) : (
                                <p className="text-xs text-muted-foreground italic">Details not yet accessed.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-4 border rounded-lg flex justify-between items-center bg-blue-50/30">
                    <div>
                        <p className="text-xs font-bold text-blue-900 uppercase">Marketplace Configuration</p>
                        <p className="text-sm text-blue-800">Quality Score: <strong>{viewLead?.qualityScore || 0}%</strong> | Price: <strong>{viewLead?.credits || 3} Credits</strong></p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => startEdit(viewLead)}>Adjust</Button>
                </div>
              </>
            ) : (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Edit Description</Label>
                        <Textarea 
                            value={editData.description} 
                            onChange={(e) => setEditData({...editData, description: e.target.value})}
                            rows={4}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Quality Score (0-100%)</Label>
                            <Input 
                                type="number" 
                                value={editData.qualityScore} 
                                onChange={(e) => setEditData({...editData, qualityScore: parseInt(e.target.value)})}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Lead Price (Credits)</Label>
                            <Input 
                                type="number" 
                                value={editData.credits} 
                                onChange={(e) => setEditData({...editData, credits: parseInt(e.target.value)})}
                            />
                        </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                        <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                        <Button onClick={() => setViewLead({...viewLead, ...editData, isStale: true})}>Save Changes</Button>
                    </div>
                </div>
            )}
          </div>

          {!isEditing && (
            <DialogFooter className="flex-col sm:flex-row gap-2">
                <div className="flex flex-1 gap-2">
                    <Button variant="outline" className="flex-1 text-red-600" onClick={() => handleAction(viewLead.id, 'rejected')} disabled={isProcessingAction}>
                        <XCircle className="h-4 w-4 mr-2" /> Reject
                    </Button>
                    <Button variant="outline" className="flex-1 text-blue-600" onClick={() => handleAction(viewLead.id, 'needs_info')} disabled={isProcessingAction}>
                        <HelpCircle className="h-4 w-4 mr-2" /> Needs Info
                    </Button>
                </div>
                <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleAction(viewLead.id, 'approved', { ...editData })} disabled={isProcessingAction}>
                    {isProcessingAction ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="mr-2 h-4 w-4 mr-2" />}
                    Approve & Distribute
                </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
