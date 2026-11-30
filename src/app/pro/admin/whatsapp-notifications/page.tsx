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
    deleteDoc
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
    ExternalLink,
    Loader2,
    Trash2,
    AlertCircle,
    User,
    MapPin,
    Briefcase
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { normalizePhoneNumber } from '@/lib/utils';

export default function WhatsAppNotificationsPage() {
  const firestore = useFirestore();
  const { isUserLoading } = useUser();
  const { toast } = useToast();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!firestore || isUserLoading) return;

    const q = query(
      collection(firestore, 'whatsapp_notifications'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, isUserLoading]);

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return notifications.filter(n => 
      n.proName?.toLowerCase().includes(q) ||
      n.serviceName?.toLowerCase().includes(q) ||
      n.location?.toLowerCase().includes(q) ||
      n.leadId?.toLowerCase().includes(q)
    );
  }, [notifications, searchQuery]);

  const generateWhatsAppUrl = (n: any) => {
    const normalizedPhone = normalizePhoneNumber(n.proPhone);
    if (!normalizedPhone) return null;

    const message = `Hello ${n.proName},\n\nA new job matching your services is available on GauPro!\n\nService: ${n.serviceName}\nLocation: ${n.location}\nUrgency: ${n.urgency}\nBudget: ${n.budget}\n\nVisit GauPro to view the opportunity and unlock the customer's contact details using your credits.\n\nhttps://www.gaupro.co.za/browse-leads\n\nGauPro – Connecting customers with trusted professionals.`;
    
    return `https://wa.me/${normalizedPhone.replace('+', '')}?text=${encodeURIComponent(message)}`;
  };

  const handleOpenWhatsApp = async (n: any) => {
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

  const markAsSent = async (n: any) => {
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
      case 'pending': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Pending</Badge>;
      case 'opened': return <Badge variant="outline" className="bg-blue-50 text-blue-700">WhatsApp Opened</Badge>;
      case 'sent': return <Badge variant="secondary" className="bg-green-100 text-green-700 font-bold">Confirmed Sent</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="py-12 md:py-16 bg-secondary/30 min-h-screen">
      <div className="container mx-auto px-4 max-w-7xl">
        <header className="mb-10">
          <div className="flex items-center gap-2 text-green-600 font-bold uppercase tracking-widest text-xs mb-1">
            <MessageCircle className="h-4 w-4" />
            WhatsApp Outreach Management
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Notification Queue</h1>
          <p className="text-muted-foreground mt-2">Identify and alert matched professionals about new high-quality leads.</p>
        </header>

        <Card className="mb-8">
            <CardHeader className="border-b bg-white">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <CardTitle className="text-lg">Outreach Queue ({filteredNotifications.length})</CardTitle>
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
                                <TableHead>Lead Info</TableHead>
                                <TableHead>Professional / Business</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Outreach Actions</TableHead>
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
                                        <TableCell className="max-w-[300px]">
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
                                                {getStatusBadge(n.status)}
                                                {n.status === 'opened' && (
                                                    <p className="text-[9px] text-muted-foreground italic">
                                                        Opened: {n.openedAt?.seconds ? new Date(n.openedAt.seconds * 1000).toLocaleTimeString() : 'Recently'}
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
                                                            className="bg-green-600 hover:bg-green-700 font-bold gap-2 text-xs"
                                                            onClick={() => handleOpenWhatsApp(n)}
                                                        >
                                                            <MessageCircle className="h-3 w-3" />
                                                            Send WhatsApp
                                                        </Button>
                                                        <Button 
                                                            size="sm" 
                                                            variant="outline" 
                                                            className="text-xs"
                                                            onClick={() => markAsSent(n)}
                                                        >
                                                            Mark Sent
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Badge variant="outline" className="text-green-600 gap-1 px-4 py-1">
                                                        <CheckCircle2 className="h-3 w-3" /> Outreach Complete
                                                    </Badge>
                                                )}
                                                <Button 
                                                    size="sm" 
                                                    variant="ghost" 
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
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
                                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground italic">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <AlertCircle className="h-8 w-8 opacity-20" />
                                            No pending WhatsApp notifications in the queue.
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>

        <section className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-xl flex gap-4">
            <AlertCircle className="h-6 w-6 text-blue-600 shrink-0" />
            <div className="text-xs text-blue-800 space-y-2">
                <p className="font-bold uppercase tracking-wider">Privacy & Best Practices</p>
                <p>• <strong>Data Protection:</strong> Never include the customer's phone number or email address in the WhatsApp message. The professional must visit GauPro and use credits to unlock these details.</p>
                <p>• <strong>Efficiency:</strong> Use the "Send WhatsApp" button to open the mobile or web app with the pre-formatted template. Don't forget to mark it as "Sent" if the outreach is successful.</p>
                <p>• <strong>Consent:</strong> Only professionals who enabled "WhatsApp Notifications" in their profile settings appear in this queue.</p>
            </div>
        </section>
      </div>
    </div>
  );
}