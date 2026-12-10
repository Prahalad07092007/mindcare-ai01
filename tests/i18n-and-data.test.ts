import { TRANSLATIONS } from '@/lib/i18n/translations';
import { VERIFIED_INDIA_HELPLINES, EDUCATIONAL_ARTICLES } from '@/lib/data/verified-helplines';

describe('Multilingual Translations & Verified Helplines', () => {
  test('all three languages provide complete bundles and exact developer credit', () => {
    for (const lang of ['en', 'kn', 'hi'] as const) {
      expect(TRANSLATIONS[lang].hero.title.length).toBeGreaterThan(10);
      expect(TRANSLATIONS[lang].nav.emergency.length).toBeGreaterThan(2);
      expect(TRANSLATIONS[lang].developerCredit).toBe('Developed by Kishor M V');
    }
  });

  test('verified India helplines include Tele-MANAS, KIRAN, and ERSS 112', () => {
    const phones = VERIFIED_INDIA_HELPLINES.map((h) => h.phone);
    expect(phones).toContain('14416');
    expect(phones).toContain('1800-891-4416');
    expect(phones).toContain('1800-599-0019');
    expect(phones).toContain('112');
    expect(phones).toContain('080-46110007');
  });

  test('educational articles include non-diagnostic awareness guides with sources', () => {
    expect(EDUCATIONAL_ARTICLES.length).toBeGreaterThanOrEqual(4);
    for (const art of EDUCATIONAL_ARTICLES) {
      expect(art.sources.length).toBeGreaterThan(0);
    }
  });
});
