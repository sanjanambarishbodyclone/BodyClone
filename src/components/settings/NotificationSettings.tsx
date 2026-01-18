import { useState, useEffect } from "react";
import { Bell, BellOff, Mail, Smartphone, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface NotificationPreferences {
  push_notifications_enabled: boolean;
  email_notifications_enabled: boolean;
  reminder_lead_time: number;
}

const NotificationSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { 
    isSupported, 
    permission, 
    isSubscribed, 
    isLoading: pushLoading,
    subscribe, 
    unsubscribe 
  } = usePushNotifications();

  const [preferences, setPreferences] = useState<NotificationPreferences>({
    push_notifications_enabled: false,
    email_notifications_enabled: true,
    reminder_lead_time: 15,
  });
  const [isSaving, setIsSaving] = useState(false);

  // Fetch current preferences
  useEffect(() => {
    const fetchPreferences = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('push_notifications_enabled, email_notifications_enabled, reminder_lead_time')
        .eq('id', user.id)
        .single();

      if (data) {
        setPreferences({
          push_notifications_enabled: data.push_notifications_enabled ?? false,
          email_notifications_enabled: data.email_notifications_enabled ?? true,
          reminder_lead_time: data.reminder_lead_time ?? 15,
        });
      }
    };

    fetchPreferences();
  }, [user]);

  const handlePushToggle = async (enabled: boolean) => {
    if (enabled) {
      const success = await subscribe();
      if (success) {
        setPreferences(prev => ({ ...prev, push_notifications_enabled: true }));
      }
    } else {
      const success = await unsubscribe();
      if (success) {
        setPreferences(prev => ({ ...prev, push_notifications_enabled: false }));
      }
    }
  };

  const handleEmailToggle = async (enabled: boolean) => {
    if (!user) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ email_notifications_enabled: enabled })
        .eq('id', user.id);

      if (error) throw error;

      setPreferences(prev => ({ ...prev, email_notifications_enabled: enabled }));
      toast({
        title: "Settings Updated",
        description: `Email notifications ${enabled ? 'enabled' : 'disabled'}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update settings.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLeadTimeChange = async (value: string) => {
    if (!user) return;
    
    const leadTime = parseInt(value);
    setIsSaving(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ reminder_lead_time: leadTime })
        .eq('id', user.id);

      if (error) throw error;

      setPreferences(prev => ({ ...prev, reminder_lead_time: leadTime }));
      toast({
        title: "Settings Updated",
        description: `Reminders will be sent ${leadTime} minutes before.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update settings.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notification Settings
        </CardTitle>
        <CardDescription>
          Configure how you want to receive reminders for medications and appointments.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Push Notifications */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-muted-foreground" />
              <Label htmlFor="push-notifications" className="font-medium">
                Push Notifications
              </Label>
            </div>
            <p className="text-sm text-muted-foreground">
              {!isSupported 
                ? "Not supported in this browser"
                : permission === 'denied'
                ? "Blocked by browser - enable in settings"
                : "Receive notifications on this device"
              }
            </p>
          </div>
          <div className="flex items-center gap-2">
            {pushLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <Switch
              id="push-notifications"
              checked={isSubscribed}
              onCheckedChange={handlePushToggle}
              disabled={!isSupported || permission === 'denied' || pushLoading}
            />
          </div>
        </div>

        {/* Email Notifications */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <Label htmlFor="email-notifications" className="font-medium">
                Email Notifications
              </Label>
            </div>
            <p className="text-sm text-muted-foreground">
              Receive reminders via email (coming soon)
            </p>
          </div>
          <Switch
            id="email-notifications"
            checked={preferences.email_notifications_enabled}
            onCheckedChange={handleEmailToggle}
            disabled={isSaving || true} // Disabled until email service is configured
          />
        </div>

        {/* Reminder Lead Time */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <Label className="font-medium">Reminder Lead Time</Label>
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            How early should we remind you before scheduled events?
          </p>
          <Select 
            value={preferences.reminder_lead_time.toString()} 
            onValueChange={handleLeadTimeChange}
            disabled={isSaving}
          >
            <SelectTrigger className="w-full max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 minutes before</SelectItem>
              <SelectItem value="10">10 minutes before</SelectItem>
              <SelectItem value="15">15 minutes before</SelectItem>
              <SelectItem value="30">30 minutes before</SelectItem>
              <SelectItem value="60">1 hour before</SelectItem>
              <SelectItem value="1440">1 day before</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status indicator */}
        {isSubscribed && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 text-primary">
            <Bell className="w-4 h-4" />
            <span className="text-sm font-medium">
              Push notifications are active on this device
            </span>
          </div>
        )}

        {!isSupported && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted text-muted-foreground">
            <BellOff className="w-4 h-4" />
            <span className="text-sm">
              Push notifications require a modern browser with service worker support.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;
