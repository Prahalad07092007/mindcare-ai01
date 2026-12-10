import { getIntegrationStatus } from '@/lib/env';
import { getSupabaseServiceClient } from '@/lib/supabase/clients';

export interface NotificationDispatchParams {
  userId: string;
  appointmentId?: string;
  title: string;
  message: string;
  type: 'appointment' | 'reminder' | 'wellness_alert' | 'verification' | 'system' | 'community';
  actionUrl?: string;
  recipientPhone?: string | null;
  recipientEmail?: string | null;
  sendSms?: boolean;
  sendEmail?: boolean;
}

export interface DispatchOutcome {
  inAppSaved: boolean;
  smsStatus: 'sent' | 'failed' | 'not_configured' | 'skipped';
  emailStatus: 'sent' | 'failed' | 'not_configured' | 'skipped';
  details: string[];
}

async function sendViaTwilio(to: string, body: string): Promise<{ ok: boolean; sid?: string; error?: string }> {
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const from = process.env.TWILIO_FROM_NUMBER!;

  const auth = Buffer.from(`${sid}:${token}`).toString('base64');
  const form = new URLSearchParams({ To: to, From: from, Body: body });

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.message || `Twilio error ${res.status}` };
  }
  return { ok: true, sid: data?.sid };
}

async function sendViaMsg91(to: string, body: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  const authKey = process.env.MSG91_AUTH_KEY!;
  const templateId = process.env.MSG91_TEMPLATE_ID!;
  const sender = process.env.MSG91_SENDER_ID || 'MINDCR';

  const res = await fetch('https://control.msg91.com/api/v5/flow/', {
    method: 'POST',
    headers: {
      authkey: authKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      template_id: templateId,
      sender,
      short_url: '0',
      recipients: [{ mobiles: to.replace(/^\+/, ''), message: body }],
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.type === 'error') {
    return { ok: false, error: data?.message || `MSG91 error ${res.status}` };
  }
  return { ok: true, id: data?.request_id };
}

async function sendViaResend(to: string, subject: string, html: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY!;
  const from = process.env.EMAIL_FROM || 'MindCare <onboarding@resend.dev>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.message || `Resend error ${res.status}` };
  }
  return { ok: true, id: data?.id };
}

export async function dispatchNotification(params: NotificationDispatchParams): Promise<DispatchOutcome> {
  const status = getIntegrationStatus();
  const admin = getSupabaseServiceClient();
  const outcome: DispatchOutcome = {
    inAppSaved: false,
    smsStatus: 'skipped',
    emailStatus: 'skipped',
    details: [],
  };

  if (admin) {
    const { error } = await admin.from('notifications').insert({
      user_id: params.userId,
      title: params.title,
      message: params.message,
      type: params.type,
      channel: 'in_app',
      action_url: params.actionUrl || null,
    });
    outcome.inAppSaved = !error;
  }

  if (params.sendSms && params.recipientPhone) {
    if (!status.sms.configured) {
      outcome.smsStatus = 'not_configured';
      outcome.details.push(`SMS not sent: missing ${status.sms.missingVars.join(', ')}`);
      if (admin) {
        await admin.from('sms_logs').insert({
          user_id: params.userId,
          appointment_id: params.appointmentId || null,
          recipient_phone: params.recipientPhone,
          provider: 'unconfigured',
          message_body: params.message,
          status: 'not_configured',
          error_message: `Missing env vars: ${status.sms.missingVars.join(', ')}`,
        });
      }
    } else {
      const provider = status.sms.provider;
      let result: { ok: boolean; id?: string; sid?: string; error?: string } = { ok: false };
      let attempts = 0;
      while (attempts < 2 && !result.ok) {
        attempts += 1;
        result =
          provider === 'msg91'
            ? await sendViaMsg91(params.recipientPhone, params.message)
            : await sendViaTwilio(params.recipientPhone, params.message);
      }
      outcome.smsStatus = result.ok ? 'sent' : 'failed';
      outcome.details.push(
        result.ok
          ? `SMS accepted by ${provider} (${result.sid || result.id || 'ok'})`
          : `SMS failed via ${provider}: ${result.error}`
      );
      if (admin) {
        await admin.from('sms_logs').insert({
          user_id: params.userId,
          appointment_id: params.appointmentId || null,
          recipient_phone: params.recipientPhone,
          provider: provider === 'msg91' ? 'msg91' : 'twilio',
          message_body: params.message,
          provider_message_id: result.sid || result.id || null,
          status: result.ok ? 'sent' : 'failed',
          error_message: result.error || null,
          retry_count: attempts - 1,
        });
      }
    }
  }

  if (params.sendEmail && params.recipientEmail) {
    if (!status.email.configured) {
      outcome.emailStatus = 'not_configured';
      outcome.details.push(`Email not sent: missing ${status.email.missingVars.join(', ')}`);
      if (admin) {
        await admin.from('email_logs').insert({
          user_id: params.userId,
          appointment_id: params.appointmentId || null,
          recipient_email: params.recipientEmail,
          provider: 'unconfigured',
          subject: params.title,
          status: 'not_configured',
          error_message: `Missing env vars: ${status.email.missingVars.join(', ')}`,
        });
      }
    } else {
      const html = `<div style="font-family:Inter,Arial,sans-serif;padding:20px;color:#0f172a">
        <h2 style="color:#1659b0">${params.title}</h2>
        <p>${params.message}</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0"/>
        <p style="font-size:12px;color:#64748b">MindCare Mental Healthcare Platform</p>
      </div>`;
      const result = await sendViaResend(params.recipientEmail, params.title, html);
      outcome.emailStatus = result.ok ? 'sent' : 'failed';
      outcome.details.push(
        result.ok ? `Email accepted by Resend (${result.id || 'ok'})` : `Email failed: ${result.error}`
      );
      if (admin) {
        await admin.from('email_logs').insert({
          user_id: params.userId,
          appointment_id: params.appointmentId || null,
          recipient_email: params.recipientEmail,
          provider: 'resend',
          subject: params.title,
          provider_message_id: result.id || null,
          status: result.ok ? 'sent' : 'failed',
          error_message: result.error || null,
        });
      }
    }
  }

  return outcome;
}
