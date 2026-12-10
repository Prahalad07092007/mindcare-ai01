-- ==============================================================================
-- MindCare — 002 Row Level Security (RLS) Policies
-- Enforces strict patient privacy: admins cannot read private journals/chats/moods.
-- Doctors only see patient data when explicit consent + care relationship exists.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.current_doctor_id()
RETURNS UUID AS $$
  SELECT id FROM public.doctors WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles','patients','doctors','doctor_verifications','doctor_availability',
    'appointment_slots','appointments','appointment_waitlist','hospitals','helplines',
    'wellness_assessments','mood_entries','journal_entries','wellness_profiles',
    'wellness_goals','ai_conversations','ai_messages','consultation_summaries',
    'doctor_notes','notifications','sms_logs','email_logs','trusted_contacts',
    'saved_hospitals','saved_doctors','wellness_articles','community_posts',
    'community_comments','community_reports','user_consents','wearable_connections',
    'wellness_reminders','relaxation_sessions','audit_logs'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
  END LOOP;
END $$;

-- 1. profiles
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin updates profiles" ON public.profiles FOR UPDATE USING (public.is_admin());

-- 2. patients
CREATE POLICY "Patient manages own record" ON public.patients FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. doctors
CREATE POLICY "Public reads verified doctors" ON public.doctors FOR SELECT USING (verification_status = 'verified' OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Doctor inserts own profile" ON public.doctors FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Doctor updates own profile" ON public.doctors FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admin manages doctors" ON public.doctors FOR ALL USING (public.is_admin());

-- 4. doctor_verifications
CREATE POLICY "Doctor reads own verifications" ON public.doctor_verifications FOR SELECT USING (doctor_id = public.current_doctor_id() OR public.is_admin());
CREATE POLICY "Doctor submits verification" ON public.doctor_verifications FOR INSERT WITH CHECK (doctor_id = public.current_doctor_id());
CREATE POLICY "Admin manages verifications" ON public.doctor_verifications FOR ALL USING (public.is_admin());

-- 5. doctor_availability & 6. appointment_slots
CREATE POLICY "Public reads availability" ON public.doctor_availability FOR SELECT USING (TRUE);
CREATE POLICY "Doctor manages own availability" ON public.doctor_availability FOR ALL USING (doctor_id = public.current_doctor_id()) WITH CHECK (doctor_id = public.current_doctor_id());

CREATE POLICY "Public reads slots" ON public.appointment_slots FOR SELECT USING (TRUE);
CREATE POLICY "Doctor manages own slots" ON public.appointment_slots FOR ALL USING (doctor_id = public.current_doctor_id()) WITH CHECK (doctor_id = public.current_doctor_id());

-- 7. appointments
CREATE POLICY "Patient reads own appointments" ON public.appointments FOR SELECT USING (auth.uid() = patient_id OR doctor_id = public.current_doctor_id() OR public.is_admin());
CREATE POLICY "Patient creates own appointment" ON public.appointments FOR INSERT WITH CHECK (auth.uid() = patient_id);
CREATE POLICY "Patient or doctor updates appointment" ON public.appointments FOR UPDATE USING (auth.uid() = patient_id OR doctor_id = public.current_doctor_id() OR public.is_admin());

-- 8. appointment_waitlist
CREATE POLICY "Patient manages own waitlist" ON public.appointment_waitlist FOR ALL USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);

-- 9. hospitals & 10. helplines
CREATE POLICY "Public reads hospitals" ON public.hospitals FOR SELECT USING (TRUE);
CREATE POLICY "Admin manages hospitals" ON public.hospitals FOR ALL USING (public.is_admin());

CREATE POLICY "Public reads active helplines" ON public.helplines FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manages helplines" ON public.helplines FOR ALL USING (public.is_admin());

-- 11. wellness_assessments (owner + doctor ONLY if user consented and appointment exists)
CREATE POLICY "Owner manages own assessments" ON public.wellness_assessments FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Authorized doctor reads consented assessments" ON public.wellness_assessments FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.user_consents uc
    JOIN public.appointments a ON a.patient_id = uc.user_id
    WHERE uc.user_id = wellness_assessments.user_id
      AND uc.share_assessment_with_doctors = TRUE
      AND a.doctor_id = public.current_doctor_id()
      AND a.status IN ('confirmed', 'completed')
  )
);

-- 12. mood_entries (owner + doctor ONLY with explicit consent)
CREATE POLICY "Owner manages own moods" ON public.mood_entries FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Authorized doctor reads consented moods" ON public.mood_entries FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.user_consents uc
    JOIN public.appointments a ON a.patient_id = uc.user_id
    WHERE uc.user_id = mood_entries.user_id
      AND uc.share_mood_with_doctors = TRUE
      AND a.doctor_id = public.current_doctor_id()
      AND a.status IN ('confirmed', 'completed')
  )
);

-- 13. journal_entries (STRICTLY PRIVATE: ONLY owner; neither admin nor doctor can read)
CREATE POLICY "Strictly private journal entries" ON public.journal_entries FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 14. wellness_profiles & 15. wellness_goals
CREATE POLICY "Owner manages wellness profile" ON public.wellness_profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manages wellness goals" ON public.wellness_goals FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 16. ai_conversations & 17. ai_messages (STRICTLY PRIVATE: ONLY owner)
CREATE POLICY "Strictly private ai conversations" ON public.ai_conversations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Strictly private ai messages" ON public.ai_messages FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 18. consultation_summaries (doctor reads ONLY when patient_approved_to_share = TRUE)
CREATE POLICY "Patient manages consultation summaries" ON public.consultation_summaries FOR ALL USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);
CREATE POLICY "Doctor reads approved consultation summaries" ON public.consultation_summaries FOR SELECT USING (
  patient_approved_to_share = TRUE AND doctor_id = public.current_doctor_id()
);

-- 19. doctor_notes
CREATE POLICY "Doctor manages own notes" ON public.doctor_notes FOR ALL USING (doctor_id = public.current_doctor_id()) WITH CHECK (doctor_id = public.current_doctor_id());
CREATE POLICY "Patient reads shared doctor notes" ON public.doctor_notes FOR SELECT USING (auth.uid() = patient_id AND shared_with_patient = TRUE);

-- 20. notifications
CREATE POLICY "User manages own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 21. sms_logs & 22. email_logs (admin only)
CREATE POLICY "Admin reads sms logs" ON public.sms_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin reads email logs" ON public.email_logs FOR SELECT USING (public.is_admin());

-- 23. trusted_contacts, 24. saved_hospitals, 25. saved_doctors
CREATE POLICY "Owner manages trusted contacts" ON public.trusted_contacts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manages saved hospitals" ON public.saved_hospitals FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manages saved doctors" ON public.saved_doctors FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 26. wellness_articles
CREATE POLICY "Public reads published articles" ON public.wellness_articles FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Admin manages articles" ON public.wellness_articles FOR ALL USING (public.is_admin());

-- 27. community_posts & 28. community_comments & 29. community_reports
-- NOTE: Public queries must use a view or select omitting user_id so anonymity is preserved.
CREATE POLICY "Authenticated reads approved posts" ON public.community_posts FOR SELECT USING (moderation_status = 'approved' OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Authenticated creates post" ON public.community_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner or admin updates post" ON public.community_posts FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Owner or admin deletes post" ON public.community_posts FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Authenticated reads approved comments" ON public.community_comments FOR SELECT USING (moderation_status = 'approved' OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Authenticated creates comment" ON public.community_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner or admin updates comment" ON public.community_comments FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Authenticated creates report" ON public.community_reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Admin manages reports" ON public.community_reports FOR ALL USING (public.is_admin());

-- 30. user_consents, 31. wearable_connections, 32. wellness_reminders, 33. relaxation_sessions
CREATE POLICY "Owner manages consents" ON public.user_consents FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manages wearable connections" ON public.wearable_connections FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manages wellness reminders" ON public.wellness_reminders FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manages relaxation sessions" ON public.relaxation_sessions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 34. audit_logs (Admin read-only; inserts via service role / server API)
CREATE POLICY "Admin reads audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());

-- Safe anonymous public view for community posts (never exposes user_id)
CREATE OR REPLACE VIEW public.public_community_posts AS
  SELECT id, anonymous_alias, topic, title, content, support_count, moderation_status, created_at
  FROM public.community_posts
  WHERE moderation_status = 'approved';
