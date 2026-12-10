import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p><strong>1. Data Minimization & Ownership:</strong> MindCare collects only the data necessary to deliver appointment booking, mood tracking, journaling, and helpline navigation. You retain ownership of your personal records.</p>
        <p><strong>2. Strict Private Data Protection:</strong> Private journal entries and AI wellness conversations are protected by Supabase Row Level Security (RLS) so that only your authenticated user account can read or modify them. Administrators cannot read your private journals or AI chats.</p>
        <p><strong>3. Doctor Access Controls:</strong> Verified doctors can only access consultation summaries, mood trends, or assessments when you explicitly grant consent and have an active care relationship.</p>
        <p><strong>4. Location Privacy:</strong> Browser geolocation in the Nearby Hospital Finder is used solely on your explicit request to calculate nearby facilities and is not stored unnecessarily.</p>
        <p><strong>5. Export & Deletion:</strong> You can export all personal data in JSON format or permanently delete your account at any time from Privacy and Consent Settings.</p>
      </div>
    </div>
  );
}
