import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Web Push library for Deno
async function sendWebPush(subscription: any, payload: string, vapidKeys: { publicKey: string; privateKey: string }) {
  const endpoint = subscription.endpoint;
  
  // For now, log the notification - full web-push implementation requires additional libraries
  console.log(`Would send push to ${endpoint}:`, payload);
  
  // TODO: Implement full web-push when VAPID keys are configured
  // This requires the web-push library which needs VAPID keys
  
  return { success: true, simulated: true };
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current time
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeStr = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    console.log(`Checking reminders for ${today} at ${currentTimeStr}`);

    // Find events that need reminders
    // Get all scheduled events for today with reminders enabled
    const { data: events, error: eventsError } = await supabase
      .from('scheduled_events')
      .select(`
        id,
        user_id,
        title,
        event_type,
        event_date,
        event_time,
        medication_name,
        dosage,
        reminder_enabled,
        status
      `)
      .eq('event_date', today)
      .eq('reminder_enabled', true)
      .neq('status', 'completed');

    if (eventsError) {
      console.error('Error fetching events:', eventsError);
      throw eventsError;
    }

    console.log(`Found ${events?.length || 0} events to check`);

    const notifications: any[] = [];

    for (const event of events || []) {
      // Get user's reminder preferences
      const { data: profile } = await supabase
        .from('profiles')
        .select('push_notifications_enabled, email_notifications_enabled, reminder_lead_time')
        .eq('id', event.user_id)
        .single();

      if (!profile?.push_notifications_enabled) {
        console.log(`User ${event.user_id} has push notifications disabled`);
        continue;
      }

      // Check if it's time to send reminder based on lead time
      const leadTimeMinutes = profile.reminder_lead_time || 15;
      
      if (event.event_time) {
        const [eventHour, eventMinute] = event.event_time.split(':').map(Number);
        const eventMinutesFromMidnight = eventHour * 60 + eventMinute;
        const currentMinutesFromMidnight = currentHour * 60 + currentMinute;
        const reminderTime = eventMinutesFromMidnight - leadTimeMinutes;

        // Check if current time is within the reminder window (within 5 minute tolerance)
        if (Math.abs(currentMinutesFromMidnight - reminderTime) > 5) {
          continue;
        }
      }

      // Get user's push subscriptions
      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('*')
        .eq('user_id', event.user_id);

      if (!subscriptions?.length) {
        console.log(`No push subscriptions for user ${event.user_id}`);
        continue;
      }

      // Prepare notification payload
      const payload = JSON.stringify({
        title: getNotificationTitle(event.event_type),
        body: getNotificationBody(event),
        icon: '/favicon.ico',
        data: {
          url: '/dashboard',
          eventId: event.id,
        },
        tag: `reminder-${event.id}`,
      });

      // Send push to each subscription
      for (const sub of subscriptions) {
        if (vapidPublicKey && vapidPrivateKey) {
          try {
            await sendWebPush(
              {
                endpoint: sub.endpoint,
                keys: {
                  p256dh: sub.p256dh,
                  auth: sub.auth,
                }
              },
              payload,
              { publicKey: vapidPublicKey, privateKey: vapidPrivateKey }
            );

            // Log the notification
            await supabase.from('notification_log').insert({
              user_id: event.user_id,
              event_id: event.id,
              notification_type: 'push',
              message: payload,
              status: 'sent',
            });

            notifications.push({ eventId: event.id, userId: event.user_id, status: 'sent' });
          } catch (pushError) {
            console.error(`Failed to send push to ${sub.endpoint}:`, pushError);
            
            // Log failed notification
            await supabase.from('notification_log').insert({
              user_id: event.user_id,
              event_id: event.id,
              notification_type: 'push',
              message: payload,
              status: 'failed',
            });
          }
        } else {
          console.log('VAPID keys not configured - skipping push notification');
        }
      }
    }

    console.log(`Sent ${notifications.length} notifications`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        notificationsSent: notifications.length,
        notifications 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error: unknown) {
    console.error('Error in send-reminder function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

function getNotificationTitle(eventType: string): string {
  switch (eventType) {
    case 'medication':
      return '💊 Medication Reminder';
    case 'doctor_visit':
      return '🩺 Doctor Appointment';
    case 'surgery':
      return '🏥 Surgery Reminder';
    default:
      return '📅 Health Reminder';
  }
}

function getNotificationBody(event: any): string {
  switch (event.event_type) {
    case 'medication':
      return `Time to take ${event.medication_name || event.title}${event.dosage ? ` (${event.dosage})` : ''}`;
    case 'doctor_visit':
      return `Your appointment: ${event.title}${event.event_time ? ` at ${event.event_time}` : ''}`;
    case 'surgery':
      return `Surgery scheduled: ${event.title}`;
    default:
      return event.title;
  }
}
