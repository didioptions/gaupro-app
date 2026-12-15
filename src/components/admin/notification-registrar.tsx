'use client';

import React, { useState, useEffect } from 'react';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { useUser, initializeFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Bell, Loader2, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

/**
 * @fileOverview Manages FCM token registration for administrators.
 * Registers the firebase-messaging-sw.js service worker.
 */

export function NotificationRegistrar() {
  const { user, profile } = useUser();
  const { toast } = useToast();
  const [isEnabling, setIsEnabling] = useState(false);
  const [hasPermission, setHasPermission] = useState<NotificationPermission | 'not-supported'>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setHasPermission(Notification.permission);
    } else {
      setHasPermission('not-supported');
    }
  }, []);

  // Monitor foreground messages when the admin has the tab open
  useEffect(() => {
    if (!user || (profile?.role !== 'admin' && profile?.role !== 'super_admin')) return;

    try {
      const { firebaseApp } = initializeFirebase();
      const messaging = getMessaging(firebaseApp);
      
      const unsubscribe = onMessage(messaging, (payload) => {
        toast({
          title: payload.notification?.title || 'New Admin Notification',
          description: payload.notification?.body || 'A system event occurred.',
        });
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn("Messaging not supported in this browser.");
    }
  }, [user, profile, toast]);

  const enableNotifications = async () => {
    if (!user || !profile) return;
    setIsEnabling(true);

    try {
      const permission = await Notification.requestPermission();
      setHasPermission(permission);

      if (permission === 'granted') {
        const { firebaseApp, firestore } = initializeFirebase();
        const messaging = getMessaging(firebaseApp);
        
        // Register service worker explicitly for background support
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
          
          const token = await getToken(messaging, {
            vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
            serviceWorkerRegistration: registration
          });

          if (token) {
            // Save token to admin's private token subcollection
            const tokenRef = doc(firestore, 'users', user.uid, 'fcm_tokens', token);
            await setDoc(tokenRef, {
              token,
              registeredAt: serverTimestamp(),
              platform: 'web',
              userAgent: navigator.userAgent
            });

            toast({
              title: 'Notifications Enabled',
              description: 'You will now receive admin alerts on this device.',
            });
          }
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'Permission Denied',
          description: 'Please enable notifications in your browser settings to receive alerts.',
        });
      }
    } catch (error: any) {
      console.error("FCM Token Registration Error:", error);
      toast({
        variant: 'destructive',
        title: 'Setup Failed',
        description: error.message || 'Could not register for push notifications.',
      });
    } finally {
      setIsEnabling(false);
    }
  };

  // Only render for admins
  if (!user || (profile?.role !== 'admin' && profile?.role !== 'super_admin')) {
    return null;
  }

  if (hasPermission === 'not-supported') return null;

  return (
    <div className="p-4 bg-primary/5 border rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-full">
          <Bell className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">Admin Push Notifications</p>
          <p className="text-xs text-muted-foreground">Receive phone alerts for new leads, signups, and payments.</p>
        </div>
      </div>
      
      {hasPermission === 'granted' ? (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 py-1.5 px-4 gap-1.5 h-auto">
          <CheckCircle2 className="h-4 w-4" /> Active on this device
        </Badge>
      ) : (
        <Button 
          size="sm" 
          onClick={enableNotifications} 
          disabled={isEnabling}
          className="bg-primary hover:bg-primary/90 font-bold"
        >
          {isEnabling ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Bell className="h-4 w-4 mr-2" />}
          Enable Alerts
        </Button>
      )}
    </div>
  );
}
