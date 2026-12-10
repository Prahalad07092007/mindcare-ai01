export interface HelplineItem {
  id: string;
  name: string;
  organization: string;
  phone: string;
  toll_free: boolean;
  availability_hours: string;
  is_24x7: boolean;
  languages: string[];
  country: string;
  region: string;
  category: 'emergency' | 'mental_health' | 'suicide_prevention' | 'youth' | 'women' | 'substance_support';
  description: string;
  source_url: string;
  is_verified: boolean;
}

export const VERIFIED_INDIA_HELPLINES: HelplineItem[] = [
  {
    id: 'tele-manas-14416',
    name: 'Tele-MANAS (National Tele Mental Health Programme)',
    organization: 'Ministry of Health & Family Welfare, Govt. of India (Apex: NIMHANS)',
    phone: '14416',
    toll_free: true,
    availability_hours: '24x7, All Days',
    is_24x7: true,
    languages: ['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', '20 Regional Languages'],
    country: 'India',
    region: 'National',
    category: 'mental_health',
    description:
      'Free 24/7 telemental health counseling, psychological support, and referrals to clinical psychologists and psychiatrists. Alternate toll-free: 1800-891-4416.',
    source_url: 'https://telemanas.mohfw.gov.in/',
    is_verified: true,
  },
  {
    id: 'tele-manas-tollfree',
    name: 'Tele-MANAS Toll-Free Alternate',
    organization: 'Ministry of Health & Family Welfare, Govt. of India',
    phone: '1800-891-4416',
    toll_free: true,
    availability_hours: '24x7, All Days',
    is_24x7: true,
    languages: ['English', 'Hindi', 'Kannada', '20 Regional Languages'],
    country: 'India',
    region: 'National',
    category: 'mental_health',
    description: 'Toll-free alternate access number for Tele-MANAS telemental health services across India.',
    source_url: 'https://telemanas.mohfw.gov.in/',
    is_verified: true,
  },
  {
    id: 'kiran-helpline',
    name: 'KIRAN Mental Health Rehabilitation Helpline',
    organization: 'Ministry of Social Justice & Empowerment, Govt. of India',
    phone: '1800-599-0019',
    toll_free: true,
    availability_hours: '24x7, All Days',
    is_24x7: true,
    languages: [
      'English',
      'Hindi',
      'Kannada',
      'Tamil',
      'Telugu',
      'Malayalam',
      'Marathi',
      'Gujarati',
      'Punjabi',
      'Bengali',
      'Odia',
      'Assamese',
      'Urdu',
    ],
    country: 'India',
    region: 'National',
    category: 'mental_health',
    description:
      'Toll-free 24/7 support for psychological first aid, distress management, early screening, and mental health rehabilitation.',
    source_url: 'https://pib.gov.in/',
    is_verified: true,
  },
  {
    id: 'erss-112',
    name: 'Emergency Response Support System (ERSS)',
    organization: 'Government of India Unified Emergency Service',
    phone: '112',
    toll_free: true,
    availability_hours: '24x7, All Days',
    is_24x7: true,
    languages: ['English', 'Hindi', 'Regional Languages'],
    country: 'India',
    region: 'National',
    category: 'emergency',
    description:
      'Pan-India unified emergency number for immediate ambulance, police, or acute crisis intervention.',
    source_url: 'https://112.gov.in/',
    is_verified: true,
  },
  {
    id: 'nimhans-psychosocial',
    name: 'NIMHANS Psychosocial Support Helpline',
    organization: 'National Institute of Mental Health and Neurosciences (NIMHANS), Bengaluru',
    phone: '080-46110007',
    toll_free: false,
    availability_hours: '24x7 Psychosocial Support',
    is_24x7: true,
    languages: ['English', 'Kannada', 'Hindi'],
    country: 'India',
    region: 'Karnataka / National',
    category: 'mental_health',
    description: 'Psychosocial support and distress guidance operated by NIMHANS Bengaluru.',
    source_url: 'https://nimhans.ac.in/',
    is_verified: true,
  },
  {
    id: 'icall-tiss',
    name: 'iCALL Psychosocial Helpline',
    organization: 'Tata Institute of Social Sciences (TISS), Mumbai',
    phone: '+919152987821',
    toll_free: false,
    availability_hours: 'Monday – Saturday, 8:00 AM – 9:00 PM IST',
    is_24x7: false,
    languages: ['English', 'Hindi', 'Marathi', 'Gujarati', 'Assamese', 'Bengali', 'Punjabi', 'Malayalam'],
    country: 'India',
    region: 'National',
    category: 'mental_health',
    description:
      'Free confidential telephone and email counseling service operated by trained counselors at TISS.',
    source_url: 'https://icallhelpline.org/',
    is_verified: true,
  },
  {
    id: 'vandrevala-foundation',
    name: 'Vandrevala Foundation Helpline',
    organization: 'Vandrevala Foundation',
    phone: '+919999666555',
    toll_free: false,
    availability_hours: '24x7, All Days',
    is_24x7: true,
    languages: ['English', 'Hindi'],
    country: 'India',
    region: 'National',
    category: 'suicide_prevention',
    description: 'Confidential 24/7 mental health and crisis counseling via phone call and WhatsApp.',
    source_url: 'https://www.vandrevalafoundation.com/',
    is_verified: true,
  },
];

export interface HospitalSeedItem {
  id: string;
  name: string;
  type: 'hospital' | 'mental_health_center' | 'clinic' | 'emergency_center';
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string | null;
  emergency_available: boolean;
  latitude: number;
  longitude: number;
  website: string | null;
  services: string[];
  is_verified: boolean;
  source: 'verified_registry' | 'openstreetmap' | 'google_places';
}

export const VERIFIED_PUBLIC_CENTERS: HospitalSeedItem[] = [
  {
    id: 'nimhans-blr',
    name: 'NIMHANS (National Institute of Mental Health and Neurosciences)',
    type: 'mental_health_center',
    address: 'Hosur Road, Near Dairy Circle, Bengaluru, Karnataka 560029',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    phone: '080-26995000',
    emergency_available: true,
    latitude: 12.9407,
    longitude: 77.5966,
    website: 'https://nimhans.ac.in',
    services: ['Psychiatry', 'Clinical Psychology', 'Emergency Psychiatry', 'Child & Adolescent Care'],
    is_verified: true,
    source: 'verified_registry',
  },
  {
    id: 'aiims-delhi',
    name: 'AIIMS Department of Psychiatry',
    type: 'hospital',
    address: 'Sri Aurobindo Marg, Ansari Nagar, New Delhi 110029',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    phone: '011-26588500',
    emergency_available: true,
    latitude: 28.5672,
    longitude: 77.2100,
    website: 'https://www.aiims.edu',
    services: ['Psychiatry', 'De-addiction', 'Outpatient Counseling', 'Emergency Care'],
    is_verified: true,
    source: 'verified_registry',
  },
  {
    id: 'cip-ranchi',
    name: 'CIP (Central Institute of Psychiatry)',
    type: 'mental_health_center',
    address: 'Kanke Road, Ranchi, Jharkhand 834006',
    city: 'Ranchi',
    state: 'Jharkhand',
    country: 'India',
    phone: '0651-2451115',
    emergency_available: true,
    latitude: 23.4285,
    longitude: 85.3189,
    website: 'https://cipranchi.nic.in',
    services: ['Psychiatry', 'Clinical Psychology', 'Psychiatric Rehabilitation'],
    is_verified: true,
    source: 'verified_registry',
  },
];

export interface ArticleSeedItem {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  language: 'en' | 'kn' | 'hi';
  sources: { title: string; url: string }[];
  read_time_minutes: number;
}

export const EDUCATIONAL_ARTICLES: ArticleSeedItem[] = [
  {
    slug: 'understanding-stress-and-nervous-system',
    title: 'Understanding Stress and Your Nervous System',
    category: 'stress',
    summary:
      'Learn how acute vs. chronic stress affects your body and evidence-based grounding techniques to restore calm.',
    content: `Stress is the body's natural response to perceived demands or uncertainty. While short bursts can sharpen alertness, ongoing chronic stress can leave you feeling tense, fatigued, or overwhelmed.\n\nPractical Evidence-Based Grounding Techniques:\n1. Box Breathing (4-4-4-4): Inhale slowly for 4 seconds, hold for 4 seconds, exhale for 4 seconds, and rest for 4 seconds.\n2. 5-4-3-2-1 Sensory Grounding: Name 5 things you see, 4 things you feel, 3 things you hear, 2 things you smell, and 1 thing you taste.\n3. Gentle Movement: A 10-minute walk or stretching break helps release muscular tension.\n\nEducational Notice: This resource is for general wellness education and is not a personal diagnosis or medical treatment.`,
    language: 'en',
    sources: [
      {
        title: 'WHO — Doing What Matters in Times of Stress',
        url: 'https://www.who.int/publications/i/item/9789240003927',
      },
    ],
    read_time_minutes: 5,
  },
  {
    slug: 'anxiety-awareness-and-grounding',
    title: 'Anxiety Awareness: Recognizing Patterns & Calming Skills',
    category: 'anxiety',
    summary:
      'Understand everyday worry vs. persistent anxiety, physical signs of panic, and gentle grounding strategies.',
    content: `Anxiety involves anticipation of future worry or threat and often shows up physically through a racing heart, shallow breathing, or restlessness.\n\nHelpful Calming Practices:\n- Slow Exhale Breathing: Make your exhale slightly longer than your inhale (e.g., inhale 4s, exhale 6s) to activate your parasympathetic calming response.\n- Reality Checking: Ask "What evidence supports this worry, and what is another balanced way to view this situation?"\n- Limit Caffeine & Screen Overload during high-stress days.\n\nWhen persistent anxiety interferes with sleep, study, or daily life, speaking with a qualified clinical psychologist or psychiatrist can provide tailored care.`,
    language: 'en',
    sources: [
      {
        title: 'WHO Mental Health Fact Sheets',
        url: 'https://www.who.int/health-topics/mental-health',
      },
    ],
    read_time_minutes: 6,
  },
  {
    slug: 'sleep-hygiene-and-emotional-wellbeing',
    title: 'Sleep Hygiene and Emotional Well-being',
    category: 'sleep',
    summary:
      'How circadian rhythms, evening wind-down routines, and consistent wake times support emotional resilience.',
    content: `Sleep and emotional health influence each other closely. Restorative sleep supports mood stability, attention, and stress recovery.\n\nCore Sleep Hygiene Practices:\n- Keep a consistent wake time every day.\n- Dim bright screens 45–60 minutes before sleep.\n- Keep your sleeping space cool, quiet, and dark.\n- Use a "worry parking" notebook earlier in the evening so tomorrow's tasks stay out of bed.\n\nIf sleeplessness lasts more than a few weeks, consult a licensed healthcare professional.`,
    language: 'en',
    sources: [
      {
        title: 'NIMHANS Public Mental Health Information',
        url: 'https://nimhans.ac.in/',
      },
    ],
    read_time_minutes: 4,
  },
  {
    slug: 'depression-awareness-reducing-stigma',
    title: 'Understanding Depression and Reducing Stigma',
    category: 'depression',
    summary:
      'Recognizing persistent low mood, why mental health deserves compassionate care, and steps toward support.',
    content: `Depression is more than a passing difficult day—it can affect energy, sleep, motivation, concentration, and self-worth. It is a common health condition, not a personal weakness.\n\nSupportive Steps:\n- Break daily tasks into very small, manageable steps.\n- Stay connected with a trusted friend, family member, or counselor even when isolating feels easier.\n- Reach out to verified professionals or national helplines such as Tele-MANAS (14416) or KIRAN (1800-599-0019).\n\nIf you or someone you know has thoughts of self-harm, seek immediate human support via 112 or 14416.`,
    language: 'en',
    sources: [
      {
        title: 'WHO Depression Awareness Overview',
        url: 'https://www.who.int/news-room/fact-sheets/detail/depression',
      },
    ],
    read_time_minutes: 5,
  },
  {
    slug: 'supporting-a-loved-one-without-judgment',
    title: 'Supporting a Loved One Without Judgment',
    category: 'family_support',
    summary:
      'A family support guide for compassionate listening, respecting privacy, and encouraging professional care.',
    content: `Family members and close friends play an essential supportive role when someone is navigating emotional distress.\n\nHow to Help Respectfully:\n- Listen without judgment or lecturing: "I'm here with you" goes further than unsolicited advice.\n- Respect privacy and consent: Never share someone's personal struggles without permission.\n- Offer practical support: Help schedule an appointment, accompany them to a clinic, or sit with them while calling a helpline.\n- Care for yourself as a supporter too.`,
    language: 'en',
    sources: [
      {
        title: 'Tele-MANAS Ministry of Health & Family Welfare',
        url: 'https://telemanas.mohfw.gov.in/',
      },
    ],
    read_time_minutes: 5,
  },
];
