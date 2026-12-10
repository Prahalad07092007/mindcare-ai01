export type AppLanguage = 'en' | 'kn' | 'hi';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  kn: 'ಕನ್ನಡ (Kannada)',
  hi: 'हिन्दी (Hindi)',
};

export interface TranslationBundle {
  brandTagline: string;
  nav: {
    home: string;
    aiCenter: string;
    doctors: string;
    hospitals: string;
    helplines: string;
    wellness: string;
    awareness: string;
    community: string;
    emergency: string;
    login: string;
    register: string;
    dashboard: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaEmergency: string;
    ctaDoctors: string;
    ctaAi: string;
  };
  emergencyBanner: {
    title: string;
    subtitle: string;
    callTeleManas: string;
    callEmergency: string;
  };
  safetyNotice: string;
  developerCredit: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  en: {
    brandTagline: 'Mental Healthcare Awareness & Verified Helpline Directory',
    nav: {
      home: 'Home',
      aiCenter: 'AI Wellness',
      doctors: 'Doctors',
      hospitals: 'Hospitals',
      helplines: 'Helplines',
      wellness: 'Wellness Tools',
      awareness: 'Awareness',
      community: 'Community',
      emergency: 'Emergency 24x7',
      login: 'Sign In',
      register: 'Create Account',
      dashboard: 'Dashboard',
    },
    hero: {
      badge: 'Compassionate, Private & Evidence-Informed Care',
      title: 'Your Safe Companion for Mental Wellness, Verified Care & Immediate Helplines',
      subtitle:
        'Connect with verified mental healthcare professionals, locate nearby hospitals in real time, track daily mood and sleep patterns, and access verified 24/7 crisis helplines without stigma.',
      ctaEmergency: 'Immediate Helpline Support',
      ctaDoctors: 'Find Verified Doctors',
      ctaAi: 'Open AI Wellness Center',
    },
    emergencyBanner: {
      title: 'Need Immediate Human Support?',
      subtitle:
        'Free, confidential 24x7 mental health support in India: Tele-MANAS 14416 / 1800-891-4416 | KIRAN 1800-599-0019 | Emergency 112',
      callTeleManas: 'Call Tele-MANAS 14416',
      callEmergency: 'Emergency 112',
    },
    safetyNotice:
      'MindCare provides educational wellness support and navigation—not medical diagnosis, therapy, or emergency replacement. Always consult a qualified professional for clinical care.',
    developerCredit: 'Developed by Kishor M V',
  },
  kn: {
    brandTagline: 'ಮಾನಸಿಕ ಆರೋಗ್ಯ ಜಾಗೃತಿ ಮತ್ತು ಪರಿಶೀಲಿತ ಸಹಾಯವಾಣಿ ಕೈಪಿಡಿ',
    nav: {
      home: 'ಮುಖಪುಟ',
      aiCenter: 'AI ಸ್ವಾಸ್ಥ್ಯ',
      doctors: 'ವೈದ್ಯರು',
      hospitals: 'ಆಸ್ಪತ್ರೆಗಳು',
      helplines: 'ಸಹಾಯವಾಣಿಗಳು',
      wellness: 'ಸ್ವಾಸ್ಥ್ಯ ಸಾಧನಗಳು',
      awareness: 'ಜಾಗೃತಿ',
      community: 'ಸಮುದಾಯ',
      emergency: 'ತುರ್ತು 24x7',
      login: 'ಲಾಗಿನ್',
      register: 'ಖಾತೆ ತೆರೆಯಿರಿ',
      dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    },
    hero: {
      badge: 'ಸಹಾನುಭೂತಿ, ಗೌಪ್ಯತೆ ಮತ್ತು ವಿಜ್ಞಾನಾಧಾರಿತ ಆರೈಕೆ',
      title: 'ಮಾನಸಿಕ ಸ್ವಾಸ್ಥ್ಯ, ಪರಿಶೀಲಿತ ವೈದ್ಯರು ಮತ್ತು ತುರ್ತು ಸಹಾಯವಾಣಿಗಾಗಿ ನಿಮ್ಮ ಸುರಕ್ಷಿತ ಸಂಗಾತಿ',
      subtitle:
        'ಪರಿಶೀಲಿತ ಮಾನಸಿಕ ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಸಂಪರ್ಕ ಸಾಧಿಸಿ, ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹುಡುಕಿ, ದೈನಂದಿನ ಮನಸ್ಥಿತಿ ಮತ್ತು ನಿದ್ರೆಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ ಹಾಗೂ 24/7 ಸಹಾಯವಾಣಿಗಳನ್ನು ಪಡೆಯಿರಿ.',
      ctaEmergency: 'ತುರ್ತು ಸಹಾಯವಾಣಿ ಪಡೆಯಿರಿ',
      ctaDoctors: 'ಪರಿಶೀಲಿತ ವೈದ್ಯರನ್ನು ಹುಡುಕಿ',
      ctaAi: 'AI ಸ್ವಾಸ್ಥ್ಯ ಕೇಂದ್ರ ತೆರೆಯಿರಿ',
    },
    emergencyBanner: {
      title: 'ತಕ್ಷಣದ ಮಾನವ ಸಹಾಯ ಬೇಕೇ?',
      subtitle:
        'ಭಾರತದಲ್ಲಿ ಉಚಿತ, ಗೌಪ್ಯ 24x7 ಮಾನಸಿಕ ಆರೋಗ್ಯ ಸಹಾಯ: ಟೆಲಿ-ಮನಸ್ (Tele-MANAS) 14416 | ಕಿರಣ್ 1800-599-0019 | ತುರ್ತು 112',
      callTeleManas: 'ಟೆಲಿ-ಮನಸ್ 14416 ಕರೆ ಮಾಡಿ',
      callEmergency: 'ತುರ್ತು 112',
    },
    safetyNotice:
      'MindCare ಶೈಕ್ಷಣಿಕ ಸ್ವಾಸ್ಥ್ಯ ಬೆಂಬಲ ಮತ್ತು ಮಾರ್ಗದರ್ಶನವನ್ನು ನೀಡುತ್ತದೆ—ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯ ಅಥವಾ ಚಿಕಿತ್ಸೆಗೆ ಪರ್ಯಾಯವಲ್ಲ.',
    developerCredit: 'Developed by Kishor M V',
  },
  hi: {
    brandTagline: 'मानसिक स्वास्थ्य जागरूकता और सत्यापित हेल्पलाइन निर्देशिका',
    nav: {
      home: 'होम',
      aiCenter: 'AI वेलनेस',
      doctors: 'डॉक्टर',
      hospitals: 'अस्पताल',
      helplines: 'हेल्पलाइन',
      wellness: 'वेलनेस टूल्स',
      awareness: 'जागरूकता',
      community: 'समुदाय',
      emergency: 'आपातकालीन 24x7',
      login: 'लॉग इन',
      register: 'खाता बनाएं',
      dashboard: 'डैशबोर्ड',
    },
    hero: {
      badge: 'संवेदनशील, निजी और प्रमाण-आधारित सहायता',
      title: 'मानसिक स्वास्थ्य, सत्यापित विशेषज्ञों और 24x7 हेल्पलाइन के लिए आपका सुरक्षित साथी',
      subtitle:
        'सत्यापित मानसिक स्वास्थ्य विशेषज्ञों से जुड़ें, नज़दीकी अस्पताल खोजें, अपने मूड व नींद को ट्रैक करें और बिना किसी झिझक के सत्यापित हेल्पलाइन सहायता प्राप्त करें।',
      ctaEmergency: 'तत्काल हेल्पलाइन सहायता',
      ctaDoctors: 'सत्यापित डॉक्टर खोजें',
      ctaAi: 'AI वेलनेस सेंटर खोलें',
    },
    emergencyBanner: {
      title: 'तुरंत मानवीय सहायता चाहिए?',
      subtitle:
        'भारत में निःशुल्क, गोपनीय 24x7 मानसिक स्वास्थ्य सहायता: टेली-मानस (Tele-MANAS) 14416 | किरण 1800-599-0019 | आपातकालीन 112',
      callTeleManas: 'Tele-MANAS 14416 पर कॉल करें',
      callEmergency: 'आपातकालीन 112',
    },
    safetyNotice:
      'MindCare शैक्षिक कल्याण सहायता और मार्गदर्शन प्रदान करता है—यह चिकित्सा निदान या उपचार का विकल्प नहीं है।',
    developerCredit: 'Developed by Kishor M V',
  },
};
