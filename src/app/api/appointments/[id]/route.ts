import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, recordAuditLog, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { dispatchNotification } from '@/lib/notifications/dispatcher';
import { isValidUuid, sanitizeText } from '@/lib/security/sanitize';

const actionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('cancel'),
    reason: z.string().max(400).optional(),
  }),
  z.object({
    action: z.literal('reschedule'),
    newSlotId: z.string().uuid(),
  }),
  z.object({
    action: z.literal('complete'),
    consultationNotes: z.string().min(2).max(3000),
    followUpRecommendations: z.string().max(1500).optional(),
    shareWithPatient: z.boolean().default(true),
  }),
]);

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!isValidUuid(params.id)) return NextResponse.json({ error: 'Invalid appointment ID' }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request', details: parsed.error.flatten() }, { status: 400 });
  }

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  if (parsed.data.action === 'cancel') {
    const { data, error } = await client.rpc('cancel_appointment_atomic', {
      p_appointment_id: params.id,
      p_actor_id: user.id,
      p_reason: parsed.data.reason ? sanitizeText(parsed.data.reason, 400) : null,
    });
    if (error || !data) {
      return NextResponse.json({ error: error?.message || 'Unable to cancel appointment' }, { status: 400 });
    }

    await dispatchNotification({
      userId: data.patient_id,
      appointmentId: data.id,
      title: `Appointment Cancelled (${data.booking_code})`,
      message: `Appointment ${data.booking_code} has been cancelled.`,
      type: 'appointment',
      recipientEmail: data.patient_email,
      recipientPhone: data.patient_phone,
      sendEmail: Boolean(data.patient_email),
      sendSms: Boolean(data.patient_phone),
    });

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: 'appointment_cancelled',
      resourceType: 'appointments',
      resourceId: params.id,
    });

    return NextResponse.json({ appointment: data });
  }

  if (parsed.data.action === 'reschedule') {
    const { data, error } = await client.rpc('reschedule_appointment_atomic', {
      p_appointment_id: params.id,
      p_patient_id: user.id,
      p_new_slot_id: parsed.data.newSlotId,
    });
    if (error || !data) {
      return NextResponse.json({ error: error?.message || 'Unable to reschedule appointment' }, { status: 400 });
    }

    await dispatchNotification({
      userId: data.patient_id,
      appointmentId: data.id,
      title: `Appointment Rescheduled (${data.booking_code})`,
      message: `Your appointment has been rescheduled. New booking ID: ${data.booking_code}.`,
      type: 'appointment',
      recipientEmail: data.patient_email,
      recipientPhone: data.patient_phone,
      sendEmail: Boolean(data.patient_email),
      sendSms: Boolean(data.patient_phone),
    });

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: 'appointment_rescheduled',
      resourceType: 'appointments',
      resourceId: data.id,
    });

    return NextResponse.json({ appointment: data });
  }

  // Doctor completes appointment and stores consultation notes
  const { data: appt } = await client.from('appointments').select('*').eq('id', params.id).single();
  if (!appt) return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });

  const { data: doc } = await client.from('doctors').select('id, user_id').eq('id', appt.doctor_id).single();
  if (!doc || doc.user_id !== user.id) {
    return NextResponse.json({ error: 'Only the assigned doctor can complete this appointment' }, { status: 403 });
  }

  await client.from('appointments').update({ status: 'completed' }).eq('id', params.id);
  const { error: noteErr } = await client.from('doctor_notes').insert({
    appointment_id: appt.id,
    doctor_id: doc.id,
    patient_id: appt.patient_id,
    consultation_notes: sanitizeText(parsed.data.consultationNotes, 3000),
    follow_up_recommendations: parsed.data.followUpRecommendations
      ? sanitizeText(parsed.data.followUpRecommendations, 1500)
      : null,
    shared_with_patient: parsed.data.shareWithPatient,
  });

  if (noteErr) return NextResponse.json({ error: noteErr.message }, { status: 500 });

  await dispatchNotification({
    userId: appt.patient_id,
    appointmentId: appt.id,
    title: 'Consultation Follow-up Available',
    message: `Your doctor added consultation follow-up recommendations for appointment ${appt.booking_code}.`,
    type: 'appointment',
    actionUrl: '/dashboard/patient',
  });

  return NextResponse.json({ ok: true });
}
