import React from 'react';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import { ProfileIntro } from '@/components/ProfileIntro';
import { ProgrammeList } from '@/components/ProgrammeList';
import { ApplicationForm } from '@/components/ApplicationForm';

export const App: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  const handleStartApplication = () => {
    const formEl = document.getElementById('application-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      const firstInput = formEl.querySelector<HTMLElement>('input, button, select');
      if (firstInput) {
        setTimeout(() => firstInput.focus({ preventScroll: true }), 450);
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-ivory text-charcoal">
        <div className="editorial-shell">
          <ProfileIntro />
          <ProgrammeList onStartApplication={handleStartApplication} />
          <ApplicationForm />
        </div>
      </main>
    </MotionConfig>
  );
};

export default App;
