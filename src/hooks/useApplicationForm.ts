import { useCallback, useState } from 'react';
import type { ApplicationFormValues } from '@/types/application';

const DRAFT_KEY = 'anshul_yoga_application_draft_v1';

export const DEFAULT_APPLICATION_VALUES: ApplicationFormValues = {
  fullName: '',
  ageGroup: '',
  countryCode: '+91',
  whatsappLocalNumber: '',
  email: '',
  location: '',

  yogaExperience: '',
  practisedBefore: '',
  exerciseFrequency: '',

  trainingGoals: [],
  trainingGoalsOther: '',
  mainPriority: '',

  selectedProgramme: '',
  privateCoachingStyle: '',
  handstandHoldStatus: '',
  fatLossGoal: '',
  advancedPracticeLevel: '',

  hasHealthCondition: '',
  healthConditionDetails: '',
  weeklyDays: '',
  preferredTime: '',
  startDate: '',

  discoverySource: '',
  discoveryOther: '',
  additionalMessage: '',
  instagramUsername: '',
  privacyConsent: false,
};

function generateSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadDraftValues(): {
  values: ApplicationFormValues;
  step: number;
} {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return { values: DEFAULT_APPLICATION_VALUES, step: 1 };
    }
    const parsed = JSON.parse(raw) as {
      values?: Partial<ApplicationFormValues>;
      step?: number;
    };
    const safeStep =
      typeof parsed.step === 'number' && parsed.step >= 1 && parsed.step <= 6
        ? parsed.step
        : 1;
    return {
      values: {
        ...DEFAULT_APPLICATION_VALUES,
        ...(parsed.values ?? {}),
        privacyConsent: false,
      },
      step: safeStep,
    };
  } catch {
    return { values: DEFAULT_APPLICATION_VALUES, step: 1 };
  }
}

export function clearApplicationDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage unavailability
  }
}

export function useApplicationForm(initialStep = 1) {
  const [step, setStep] = useState<number>(initialStep);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submissionId, setSubmissionId] = useState<string>(() => generateSubmissionId());
  const totalSteps = 6;

  const goNext = useCallback(() => {
    setStep((prev) => {
      if (prev < totalSteps) {
        setDirection(1);
        return prev + 1;
      }
      return prev;
    });
  }, []);

  const goPrev = useCallback(() => {
    setStep((prev) => {
      if (prev > 1) {
        setDirection(-1);
        return prev - 1;
      }
      return prev;
    });
  }, []);

  const saveDraft = useCallback((values: ApplicationFormValues, currentStep: number) => {
    try {
      // Omit consent flag & contact PII if desired; preserve questionnaire answers cleanly
      const { privacyConsent: _omit, ...rest } = values;
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ values: rest, step: currentStep })
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const resetSubmissionId = useCallback(() => {
    setSubmissionId(generateSubmissionId());
  }, []);

  return {
    step,
    totalSteps,
    direction,
    submissionId,
    goNext,
    goPrev,
    saveDraft,
    resetSubmissionId,
  };
}
