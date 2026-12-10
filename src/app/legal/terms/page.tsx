import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold">Terms and Conditions</h1>
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p><strong>1. Educational Purpose:</strong> MindCare provides mental health awareness, helpline directories, self-tracking tools, and AI-assisted wellness education. MindCare does not provide medical diagnosis, emergency intervention, or clinical treatment directly.</p>
        <p><strong>2. Emergency Situations:</strong> In any crisis or life-threatening situation, contact local emergency services (such as 112 in India) or verified 24x7 crisis helplines (such as Tele-MANAS 14416) immediately.</p>
        <p><strong>3. Doctor Directory & Appointments:</strong> Listed doctors must pass administrator credential verification. Appointments are subject to verified provider availability and slot confirmation.</p>
        <p><strong>4. Community Conduct:</strong> Users participating in anonymous community spaces agree to remain respectful, avoid harmful or abusive content, and refrain from offering medical diagnoses to peers.</p>
      </div>
    </div>
  );
}
