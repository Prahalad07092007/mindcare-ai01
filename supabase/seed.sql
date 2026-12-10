-- ==============================================================================
-- MindCare — Seed Data (Verified Helplines & Educational Articles + Sample Hospitals)
-- Note: Sample hospitals are labeled is_sample = TRUE. Doctors are NOT fabricated.
-- ==============================================================================

-- Verified National & Regional Mental Health Helplines (India)
INSERT INTO public.helplines (name, organization, phone, toll_free, availability_hours, is_24x7, languages, country, region, category, description, source_url, is_verified, is_active)
VALUES
  (
    'Tele-MANAS (National Tele Mental Health Programme)',
    'Ministry of Health & Family Welfare, Govt. of India (Apex: NIMHANS)',
    '14416',
    TRUE,
    '24x7, All Days',
    TRUE,
    ARRAY['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', '20 Regional Languages'],
    'India',
    'National',
    'mental_health',
    'Free 24/7 telemental health counseling and referrals to clinical psychologists and psychiatrists across India. Alternate toll-free: 1800-891-4416.',
    'https://telemanas.mohfw.gov.in/',
    TRUE,
    TRUE
  ),
  (
    'Tele-MANAS Toll-Free Alternate',
    'Ministry of Health & Family Welfare, Govt. of India',
    '1800-891-4416',
    TRUE,
    '24x7, All Days',
    TRUE,
    ARRAY['English', 'Hindi', 'Kannada', '20 Regional Languages'],
    'India',
    'National',
    'mental_health',
    'Toll-free alternate access number for Tele-MANAS mental health counseling and support.',
    'https://telemanas.mohfw.gov.in/',
    TRUE,
    TRUE
  ),
  (
    'KIRAN Mental Health Rehabilitation Helpline',
    'Ministry of Social Justice & Empowerment, Govt. of India',
    '1800-599-0019',
    TRUE,
    '24x7, All Days',
    TRUE,
    ARRAY['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Malayalam', 'Marathi', 'Gujarati', 'Punjabi', 'Bengali', 'Odia', 'Assamese', 'Urdu'],
    'India',
    'National',
    'mental_health',
    '24/7 toll-free mental health rehabilitation, psychological first aid, early screening, and distress management.',
    'https://pib.gov.in/',
    TRUE,
    TRUE
  ),
  (
    'Emergency Response Support System (ERSS)',
    'Government of India Unified Emergency Service',
    '112',
    TRUE,
    '24x7, All Days',
    TRUE,
    ARRAY['English', 'Hindi', 'Regional Languages'],
    'India',
    'National',
    'emergency',
    'Pan-India unified emergency number for immediate police, medical ambulance, or acute crisis intervention.',
    'https://112.gov.in/',
    TRUE,
    TRUE
  ),
  (
    'NIMHANS Psychosocial Support Helpline',
    'National Institute of Mental Health and Neurosciences (NIMHANS), Bengaluru',
    '080-46110007',
    FALSE,
    '24x7 Psychosocial Support',
    TRUE,
    ARRAY['English', 'Kannada', 'Hindi'],
    'India',
    'Karnataka / National',
    'mental_health',
    'Psychosocial support helpline operated by NIMHANS Bengaluru.',
    'https://nimhans.ac.in/',
    TRUE,
    TRUE
  ),
  (
    'iCALL Psychosocial Helpline',
    'Tata Institute of Social Sciences (TISS), Mumbai',
    '+919152987821',
    FALSE,
    'Monday - Saturday, 8:00 AM - 9:00 PM IST',
    FALSE,
    ARRAY['English', 'Hindi', 'Marathi', 'Gujarati', 'Assamese', 'Bengali', 'Punjabi', 'Malayalam'],
    'India',
    'National',
    'mental_health',
    'Free telephone and email counseling service run by trained counselors at TISS School of Human Ecology.',
    'https://icallhelpline.org/',
    TRUE,
    TRUE
  ),
  (
    'Vandrevala Foundation Helpline',
    'Vandrevala Foundation',
    '+919999666555',
    FALSE,
    '24x7, All Days',
    TRUE,
    ARRAY['English', 'Hindi'],
    'India',
    'National',
    'suicide_prevention',
    '24/7 confidential mental health counseling via phone call and WhatsApp.',
    'https://www.vandrevalafoundation.com/',
    TRUE,
    TRUE
  )
ON CONFLICT DO NOTHING;

-- Verified Public Mental Health Centers (for initial directory visibility alongside live OSM Overpass discovery)
INSERT INTO public.hospitals (name, type, address, city, state, country, phone, emergency_available, latitude, longitude, website, services, is_verified, is_sample)
VALUES
  (
    'NIMHANS (National Institute of Mental Health and Neurosciences)',
    'mental_health_center',
    'Hosur Road, Near Dairy Circle, Bengaluru, Karnataka 560029',
    'Bengaluru',
    'Karnataka',
    'India',
    '080-26995000',
    TRUE,
    12.9407,
    77.5966,
    'https://nimhans.ac.in',
    ARRAY['Psychiatry', 'Clinical Psychology', 'Emergency Psychiatry', 'Child & Adolescent Care'],
    TRUE,
    FALSE
  ),
  (
    'AIIMS Department of Psychiatry',
    'hospital',
    'Sri Aurobindo Marg, Ansari Nagar, New Delhi 110029',
    'New Delhi',
    'Delhi',
    'India',
    '011-26588500',
    TRUE,
    28.5672,
    77.2100,
    'https://www.aiims.edu',
    ARRAY['Psychiatry', 'De-addiction', 'Outpatient Counseling', 'Emergency Care'],
    TRUE,
    FALSE
  ),
  (
    'CIP (Central Institute of Psychiatry)',
    'mental_health_center',
    'Kanke Road, Ranchi, Jharkhand 834006',
    'Ranchi',
    'Jharkhand',
    'India',
    '0651-2451115',
    TRUE,
    23.4285,
    85.3189,
    'https://cipranchi.nic.in',
    ARRAY['Psychiatry', 'Clinical Psychology', 'Psychiatric Rehabilitation'],
    TRUE,
    FALSE
  )
ON CONFLICT DO NOTHING;

-- Educational Wellness Articles (Evidence-based awareness resources)
INSERT INTO public.wellness_articles (slug, title, category, summary, content, language, sources, read_time_minutes, status, ai_generated, published_at)
VALUES
  (
    'understanding-stress-and-nervous-system',
    'Understanding Stress and Your Nervous System',
    'stress',
    'Learn how acute vs. chronic stress affects your body and evidence-based grounding techniques to restore calm.',
    E'## What Is Stress?\nStress is the body''s natural alarm response when facing demands or uncertainty. In short bursts, stress can sharpen focus; however, prolonged activation can leave you feeling exhausted, tense, or overwhelmed.\n\n## Practical Grounding & Breathing Techniques\n1. **Box Breathing (4-4-4-4):** Inhale gently for 4 seconds, hold for 4 seconds, exhale for 4 seconds, and pause for 4 seconds.\n2. **5-4-3-2-1 Sensory Grounding:** Notice 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste.\n3. **Movement Breaks:** A 10-minute walk helps metabolize stress hormones.\n\n*Educational notice: This article is for general wellness education and is not a substitute for professional medical advice.*',
    'en',
    '[{"title": "WHO Stress Management Guide (Doing What Matters in Times of Stress)", "url": "https://www.who.int/publications/i/item/9789240003927"}]'::JSONB,
    5,
    'published',
    FALSE,
    NOW()
  ),
  (
    'sleep-hygiene-and-emotional-wellbeing',
    'Sleep Hygiene and Emotional Well-being',
    'sleep',
    'How circadian rhythms, evening wind-down habits, and consistent wake times support emotional resilience.',
    E'## Why Sleep Matters for Mental Health\nSleep and mood share a bidirectional relationship. Restorative sleep supports emotional regulation, memory consolidation, and stress resilience.\n\n## Evidence-Based Sleep Habits\n- **Consistent Wake Time:** Wake up at roughly the same time daily, even on weekends.\n- **Screen Wind-Down:** Dim bright blue-light screens 45–60 minutes before bed.\n- **Cool, Quiet Environment:** Keep your bedroom dark, quiet, and comfortable.\n- **Worry Parking:** Write down tomorrow''s to-do list earlier in the evening so your mind does not rehearse it in bed.\n\n*If persistent insomnia or daytime impairment lasts several weeks, consider consulting a qualified healthcare professional.*',
    'en',
    '[{"title": "NIMHANS Sleep & Mental Health Resources", "url": "https://nimhans.ac.in/"}]'::JSONB,
    4,
    'published',
    FALSE,
    NOW()
  ),
  (
    'supporting-a-loved-one-without-judgment',
    'Supporting a Loved One Without Judgment',
    'family_support',
    'A practical family guide for active listening, respecting privacy, and encouraging professional care.',
    E'## How Family & Friends Can Help\nWhen someone you care about is experiencing emotional distress, your steady, non-judgmental presence can make a meaningful difference.\n\n## Helpful Ways to Respond\n- **Listen More Than You Fix:** Phrases like "I am here with you" or "That sounds really heavy" validate feelings without rushing to solve everything.\n- **Respect Privacy & Autonomy:** Never share someone''s personal struggles without their consent.\n- **Encourage Qualified Care:** Gently offer to help look up verified professionals or sit nearby while they call a helpline.\n- **Look After Yourself Too:** Caregivers also deserve rest and support.\n\n*In an acute safety crisis, reach out immediately to emergency services (112) or Tele-MANAS (14416).*',
    'en',
    '[{"title": "WHO Mental Health & Family Support", "url": "https://www.who.int/health-topics/mental-health"}]'::JSONB,
    5,
    'published',
    FALSE,
    NOW()
  ),
  (
    'recognizing-when-to-seek-professional-help',
    'Recognizing When to Seek Professional Support',
    'professional_help',
    'Clear signs that speaking with a psychiatrist, clinical psychologist, or counselor may be helpful.',
    E'## Seeking Support Is a Sign of Care\nJust as we visit a physician for persistent physical symptoms, reaching out to a qualified mental health professional helps when emotional distress persists.\n\n## Common Indicators\n- Persistent sadness, worry, or emptiness lasting two weeks or more\n- Major disruptions in sleep, appetite, or energy\n- Difficulty carrying out work, study, or daily responsibilities\n- Feeling overwhelmed or unsafe\n\nMindCare provides a verified Doctor Directory and a Helpline Directory so you can connect with licensed human professionals.',
    'en',
    '[{"title": "Ministry of Health & Family Welfare — Tele-MANAS", "url": "https://telemanas.mohfw.gov.in/"}]'::JSONB,
    4,
    'published',
    FALSE,
    NOW()
  )
ON CONFLICT (slug) DO NOTHING;
