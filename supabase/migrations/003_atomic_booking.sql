-- ==============================================================================
-- MindCare — 003 Atomic Appointment Booking, Cancellation & Rescheduling
-- Prevents double-booking via row-level locking (SELECT ... FOR UPDATE) + unique index.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.book_appointment_atomic(
  p_patient_id UUID,
  p_doctor_id UUID,
  p_slot_id UUID,
  p_consultation_type TEXT,
  p_reason TEXT DEFAULT NULL,
  p_patient_phone TEXT DEFAULT NULL,
  p_patient_email TEXT DEFAULT NULL,
  p_timezone TEXT DEFAULT 'Asia/Kolkata'
)
RETURNS public.appointments AS $$
DECLARE
  v_slot public.appointment_slots;
  v_doctor public.doctors;
  v_booking_code TEXT;
  v_appt public.appointments;
BEGIN
  -- Verify doctor exists and is verified
  SELECT * INTO v_doctor FROM public.doctors WHERE id = p_doctor_id;
  IF NOT FOUND OR v_doctor.verification_status <> 'verified' THEN
    RAISE EXCEPTION 'Doctor not found or not verified';
  END IF;

  -- Lock the target slot row for update to prevent concurrent double booking
  SELECT * INTO v_slot
  FROM public.appointment_slots
  WHERE id = p_slot_id AND doctor_id = p_doctor_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected appointment slot does not exist';
  END IF;

  IF NOT v_slot.is_available THEN
    RAISE EXCEPTION 'This slot has already been booked';
  END IF;

  IF v_slot.slot_start <= NOW() THEN
    RAISE EXCEPTION 'Cannot book a slot in the past';
  END IF;

  v_booking_code := 'MC-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', '') FROM 1 FOR 8));

  INSERT INTO public.appointments (
    booking_code,
    patient_id,
    doctor_id,
    slot_id,
    consultation_type,
    status,
    reason,
    patient_phone,
    patient_email,
    timezone
  ) VALUES (
    v_booking_code,
    p_patient_id,
    p_doctor_id,
    p_slot_id,
    p_consultation_type,
    'confirmed',
    p_reason,
    p_patient_phone,
    p_patient_email,
    p_timezone
  )
  RETURNING * INTO v_appt;

  UPDATE public.appointment_slots
  SET is_available = FALSE
  WHERE id = p_slot_id;

  RETURN v_appt;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.cancel_appointment_atomic(
  p_appointment_id UUID,
  p_actor_id UUID,
  p_reason TEXT DEFAULT NULL
)
RETURNS public.appointments AS $$
DECLARE
  v_appt public.appointments;
  v_is_doctor BOOLEAN;
  v_is_admin BOOLEAN;
BEGIN
  SELECT * INTO v_appt FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Appointment not found';
  END IF;

  SELECT EXISTS(SELECT 1 FROM public.doctors WHERE id = v_appt.doctor_id AND user_id = p_actor_id) INTO v_is_doctor;
  SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id = p_actor_id AND role = 'admin') INTO v_is_admin;

  IF v_appt.patient_id <> p_actor_id AND NOT v_is_doctor AND NOT v_is_admin THEN
    RAISE EXCEPTION 'Not authorized to cancel this appointment';
  END IF;

  IF v_appt.status IN ('cancelled', 'completed') THEN
    RAISE EXCEPTION 'Appointment cannot be cancelled in its current state';
  END IF;

  UPDATE public.appointments
  SET status = 'cancelled', cancellation_reason = p_reason
  WHERE id = p_appointment_id
  RETURNING * INTO v_appt;

  UPDATE public.appointment_slots
  SET is_available = TRUE
  WHERE id = v_appt.slot_id;

  RETURN v_appt;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.reschedule_appointment_atomic(
  p_appointment_id UUID,
  p_patient_id UUID,
  p_new_slot_id UUID
)
RETURNS public.appointments AS $$
DECLARE
  v_old_appt public.appointments;
  v_new_slot public.appointment_slots;
  v_new_code TEXT;
  v_new_appt public.appointments;
BEGIN
  SELECT * INTO v_old_appt FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Original appointment not found';
  END IF;

  IF v_old_appt.patient_id <> p_patient_id THEN
    RAISE EXCEPTION 'Not authorized to reschedule this appointment';
  END IF;

  IF v_old_appt.status IN ('cancelled', 'completed') THEN
    RAISE EXCEPTION 'Appointment cannot be rescheduled in its current state';
  END IF;

  SELECT * INTO v_new_slot FROM public.appointment_slots WHERE id = p_new_slot_id AND doctor_id = v_old_appt.doctor_id FOR UPDATE;
  IF NOT FOUND OR NOT v_new_slot.is_available OR v_new_slot.slot_start <= NOW() THEN
    RAISE EXCEPTION 'New slot is unavailable';
  END IF;

  -- Mark old appointment rescheduled and free old slot
  UPDATE public.appointments SET status = 'rescheduled' WHERE id = p_appointment_id;
  UPDATE public.appointment_slots SET is_available = TRUE WHERE id = v_old_appt.slot_id;

  v_new_code := 'MC-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', '') FROM 1 FOR 8));

  INSERT INTO public.appointments (
    booking_code,
    patient_id,
    doctor_id,
    slot_id,
    consultation_type,
    status,
    reason,
    patient_phone,
    patient_email,
    timezone,
    rescheduled_from
  ) VALUES (
    v_new_code,
    v_old_appt.patient_id,
    v_old_appt.doctor_id,
    p_new_slot_id,
    v_new_slot.consultation_type,
    'confirmed',
    v_old_appt.reason,
    v_old_appt.patient_phone,
    v_old_appt.patient_email,
    v_new_slot.timezone,
    v_old_appt.id
  )
  RETURNING * INTO v_new_appt;

  UPDATE public.appointment_slots SET is_available = FALSE WHERE id = p_new_slot_id;

  RETURN v_new_appt;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
